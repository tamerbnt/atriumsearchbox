#!/usr/bin/env node
// Deterministic System Usability Scale (SUS, 0-100) calculator (stdlib only, zero network).

function parseArgs(argv) {
  const args = { json: false };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === '--json') args.json = true;
    else if (token === '--scores' && i + 1 < argv.length) args.scores = argv[++i];
    else throw new Error(`Unknown or incomplete flag: ${token}`);
  }
  return args;
}

function classify(score) {
  if (score >= 85) return 'Best Imaginable';
  if (score >= 80) return 'Excellent';
  if (score >= 68) return 'Good (Above Average)';
  if (score >= 51) return 'OK (Needs Improvement)';
  return 'Poor (Critical Friction)';
}

try {
  const args = parseArgs(process.argv.slice(2));
  if (!args.scores) throw new Error('Missing --scores (comma-separated 10 integers from 1 to 5)');

  const items = args.scores.split(',').map((s) => Number(s.trim()));
  if (items.length !== 10) {
    throw new Error(`SUS requires exactly 10 item responses (got ${items.length})`);
  }
  for (let i = 0; i < items.length; i++) {
    const v = items[i];
    if (!Number.isInteger(v) || v < 1 || v > 5) {
      throw new Error(`Item ${i + 1} must be an integer 1-5 (got ${v})`);
    }
  }

  let rawSum = 0;
  for (let i = 0; i < 10; i++) {
    rawSum += i % 2 === 0 ? items[i] - 1 : 5 - items[i];
  }
  const susScore = Number((rawSum * 2.5).toFixed(1));
  const rating = classify(susScore);

  const result = {
    items,
    rawSum,
    susScore,
    benchmarkAverage: 68,
    rating,
  };

  if (args.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(`SUS Score: ${susScore} / 100  (${rating})`);
    console.log(`Benchmark: 68 average | >=80 excellent | <51 critical friction`);
  }
} catch (err) {
  console.error(`ERROR: ${err.message}`);
  console.error('Usage: node scripts/calc-sus.mjs --scores 5,2,4,2,5,1,4,2,5,2 [--json]');
  process.exit(1);
}
