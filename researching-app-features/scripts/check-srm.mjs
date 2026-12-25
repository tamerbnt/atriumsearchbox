#!/usr/bin/env node
// Deterministic Sample Ratio Mismatch (SRM) Chi-Square integrity checker (stdlib only, zero network).

function parseArgs(argv) {
  const args = { json: false, alpha: 0.01 };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === '--json') args.json = true;
    else if (token === '--expected' && i + 1 < argv.length) args.expected = argv[++i];
    else if (token === '--observed' && i + 1 < argv.length) args.observed = argv[++i];
    else if (token === '--alpha' && i + 1 < argv.length) args.alpha = Number(argv[++i]);
    else throw new Error(`Unknown or incomplete flag: ${token}`);
  }
  return args;
}

// Lanczos approximation for log-gamma(z)
function logGamma(z) {
  const coeffs = [
    676.5203681218851, -1259.1392167224028, 771.32342877765313,
    -176.61502916214059, 12.507343278686905, -0.13857109526572012,
    9.9843695780195716e-6, 1.5056327351493116e-7,
  ];
  if (z < 0.5) {
    return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
  }
  let x = 0.99999999999980993;
  const t = z - 1;
  for (let i = 0; i < coeffs.length; i++) {
    x += coeffs[i] / (t + i + 1);
  }
  const w = t + coeffs.length - 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (t + 0.5) * Math.log(w) - w + Math.log(x);
}

// Regularized lower incomplete gamma P(a, x) via series expansion
function lowerGammaP(a, x) {
  let sum = 1 / a;
  let term = sum;
  for (let n = 1; n <= 200; n++) {
    term *= x / (a + n);
    sum += term;
    if (Math.abs(term) < 1e-12 * Math.abs(sum)) break;
  }
  return Math.exp(-x + a * Math.log(x) - logGamma(a)) * sum;
}

// Regularized upper incomplete gamma Q(a, x) via continued fraction (Lentz)
function upperGammaQ(a, x) {
  if (x <= 0) return 1;
  if (x < a + 1) return Math.max(0, 1 - lowerGammaP(a, x));
  const fpMin = 1e-30;
  let b = x + 1 - a;
  let c = 1 / fpMin;
  let d = 1 / Math.max(Math.abs(b), fpMin);
  let h = d;
  for (let i = 1; i <= 200; i++) {
    const an = -i * (i - a);
    b += 2;
    d = an * d + b;
    if (Math.abs(d) < fpMin) d = fpMin;
    c = b + an / c;
    if (Math.abs(c) < fpMin) c = fpMin;
    d = 1 / d;
    const delta = d * c;
    h *= delta;
    if (Math.abs(delta - 1) < 1e-12) break;
  }
  return Math.max(0, Math.min(1, Math.exp(-x + a * Math.log(x) - logGamma(a)) * h));
}

function chiSquarePValue(chi2, df) {
  if (chi2 <= 0) return 1;
  return upperGammaQ(df / 2, chi2 / 2);
}

try {
  const args = parseArgs(process.argv.slice(2));
  if (!args.expected || !args.observed) {
    throw new Error('Both --expected and --observed are required (comma-separated)');
  }
  if (!Number.isFinite(args.alpha) || args.alpha <= 0 || args.alpha >= 1) {
    throw new Error('--alpha must be strictly between 0 and 1');
  }

  const expectedWeights = args.expected.split(',').map((s) => Number(s.trim()));
  const observedCounts = args.observed.split(',').map((s) => Number(s.trim()));

  if (expectedWeights.length < 2 || expectedWeights.length !== observedCounts.length) {
    throw new Error('Expected and observed lists must have the same length (>= 2 variants)');
  }
  if (expectedWeights.some((w) => !Number.isFinite(w) || w <= 0)) {
    throw new Error('Expected ratios must be positive numbers');
  }
  if (observedCounts.some((c) => !Number.isFinite(c) || c < 0)) {
    throw new Error('Observed counts must be non-negative numbers');
  }

  const totalWeight = expectedWeights.reduce((a, b) => a + b, 0);
  const totalObserved = observedCounts.reduce((a, b) => a + b, 0);
  if (totalObserved <= 0) throw new Error('Total observed count must be > 0');

  let chi2 = 0;
  const breakdown = observedCounts.map((obs, idx) => {
    const exp = (expectedWeights[idx] / totalWeight) * totalObserved;
    chi2 += ((obs - exp) ** 2) / exp;
    return {
      variant: idx + 1,
      expectedCount: Number(exp.toFixed(2)),
      observedCount: obs,
      observedSharePct: Number(((obs / totalObserved) * 100).toFixed(2)),
      expectedSharePct: Number(((expectedWeights[idx] / totalWeight) * 100).toFixed(2)),
    };
  });

  const df = expectedWeights.length - 1;
  const pValue = chiSquarePValue(chi2, df);
  const srmDetected = pValue < args.alpha;

  const result = {
    totalObserved,
    df,
    alpha: args.alpha,
    chiSquare: Number(chi2.toFixed(4)),
    pValue: Number(pValue.toExponential(4)),
    status: srmDetected ? 'SRM DETECTED — INVALID TEST' : 'PASS',
    srmDetected,
    breakdown,
  };

  if (args.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(`Status:     ${result.status}`);
    console.log(`Chi-Square: ${result.chiSquare} (df=${df}, p=${result.pValue}, alpha=${args.alpha})`);
    if (srmDetected) {
      console.log('Action:     Stop interpreting experiment lift. Audit crashes, redirect drops, bot filters, and tracking events.');
    }
  }
  if (srmDetected) process.exit(2);
} catch (err) {
  console.error(`ERROR: ${err.message}`);
  console.error('Usage: node scripts/check-srm.mjs --expected 50,50 --observed 5210,4790 [--alpha 0.01] [--json]');
  process.exit(1);
}
