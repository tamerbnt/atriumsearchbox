#!/usr/bin/env node
// Deterministic RICE + Risk Penalty + Verdict scorer (stdlib only, zero network).

function parseArgs(argv) {
  const args = { json: false, door: 'type2', kano: 'performance', hasEvidence: true, ethicsViolation: false, risk: 0 };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === '--json') args.json = true;
    else if (token === '--no-evidence') args.hasEvidence = false;
    else if (token === '--has-evidence') args.hasEvidence = true;
    else if (token === '--ethics-violation') args.ethicsViolation = true;
    else if (token.startsWith('--') && i + 1 < argv.length) {
      const key = token.slice(2);
      args[key] = argv[++i];
    } else {
      throw new Error(`Unknown or incomplete flag: ${token}`);
    }
  }
  return args;
}

function num(value, name, { min = 0, max = Infinity, allowZero = false } = {}) {
  const parsed = Number(value);
  if (value === undefined || !Number.isFinite(parsed)) {
    throw new Error(`Missing or invalid numeric flag --${name}`);
  }
  if (allowZero ? parsed < min : parsed <= min) {
    throw new Error(`--${name} must be ${allowZero ? '>=' : '>'} ${min} (got ${parsed})`);
  }
  if (parsed > max) {
    throw new Error(`--${name} must be <= ${max} (got ${parsed})`);
  }
  return parsed;
}

try {
  const args = parseArgs(process.argv.slice(2));
  const reach = num(args.reach, 'reach', { min: 0, allowZero: true });
  const impact = num(args.impact, 'impact', { min: 0, max: 3 });
  const confidence = num(args.confidence, 'confidence', { min: 0, max: 100, allowZero: true });
  const effort = num(args.effort, 'effort', { min: 0 });
  const risk = num(args.risk, 'risk', { min: 0, allowZero: true });
  const door = String(args.door).toLowerCase();
  const kano = String(args.kano).toLowerCase();

  if (!['type1', 'type2'].includes(door)) {
    throw new Error(`--door must be type1 or type2 (got ${door})`);
  }
  const validKano = ['must-be', 'performance', 'delighter', 'indifferent', 'reverse'];
  if (!validKano.includes(kano)) {
    throw new Error(`--kano must be one of: ${validKano.join(', ')}`);
  }

  const baseRice = (reach * impact * (confidence / 100)) / effort;
  const adjustedScore = Number((baseRice - risk).toFixed(2));
  const caps = [];

  let verdict = 'DEFER';
  if (args.ethicsViolation || kano === 'reverse') {
    verdict = 'CUT';
    caps.push(args.ethicsViolation ? 'Forced CUT: ethics/dark-pattern violation' : 'Forced CUT: Kano Reverse feature');
  } else if (kano === 'indifferent') {
    verdict = 'CUT';
    caps.push('Forced CUT: Kano Indifferent (users do not value this)');
  } else if (confidence < 60) {
    verdict = 'TEST FIRST';
    caps.push(`Capped at TEST FIRST: confidence ${confidence}% is below 60% floor`);
  } else if (door === 'type1' && !args.hasEvidence) {
    verdict = 'TEST FIRST';
    caps.push('Capped at TEST FIRST: Type 1 (One-Way Door) lacks [Observed]/[Benchmarked] evidence');
  } else if (adjustedScore >= 250 || (kano === 'must-be' && adjustedScore >= 50)) {
    verdict = 'SHIP';
  } else if (adjustedScore >= 100) {
    verdict = door === 'type1' ? 'TEST FIRST' : 'SHIP';
    if (door === 'type1') caps.push('Type 1 moderate score: validate before full build');
  } else {
    verdict = 'DEFER';
  }

  const result = {
    inputs: { reach, impact, confidence, effort, risk, door, kano, hasEvidence: args.hasEvidence, ethicsViolation: args.ethicsViolation },
    baseRice: Number(baseRice.toFixed(2)),
    adjustedScore,
    verdict,
    capsApplied: caps,
  };

  if (args.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(`RICE Score: ${result.baseRice} (adjusted after -${risk} risk: ${result.adjustedScore})`);
    console.log(`Verdict:    ${verdict}`);
    if (caps.length > 0) {
      console.log(`Rules:      ${caps.join('; ')}`);
    }
  }
} catch (err) {
  console.error(`ERROR: ${err.message}`);
  console.error('Usage: node scripts/score-rice.mjs --reach 5000 --impact 2 --confidence 70 --effort 2 [--risk 0.5] [--door type1|type2] [--kano must-be|performance|delighter|indifferent|reverse] [--no-evidence] [--ethics-violation] [--json]');
  process.exit(1);
}
