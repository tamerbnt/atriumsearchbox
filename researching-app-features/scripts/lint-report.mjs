#!/usr/bin/env node
// Deterministic report linter verifying decision-first header, 7 stages, confidence tags,
// primary+guardrail metrics, 8-state matrix, test kit, and zero placeholder stubs (stdlib only).

import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const asJson = argv.includes('--json');
const targetArg = argv.find((a) => !a.startsWith('--'));

if (!targetArg) {
  console.error('Usage: node scripts/lint-report.mjs <path/to/report.md> [--json]');
  process.exit(1);
}

const fullPath = path.resolve(targetArg);
if (!fs.existsSync(fullPath)) {
  console.error(`ERROR: Report file not found: ${fullPath}`);
  process.exit(1);
}

const content = fs.readFileSync(fullPath, 'utf8');
const errors = [];
const warnings = [];

// 1. Verdict header near top (first 15 lines)
const topLines = content.split(/\r?\n/).slice(0, 15).join('\n');
if (!/\*\*Verdict:\*\*\s*`?(SHIP|TEST FIRST|DEFER|CUT)`?/i.test(topLines)) {
  errors.push('Missing Decision-First **Verdict:** header (`SHIP` | `TEST FIRST` | `DEFER` | `CUT`) in top 15 lines.');
}

// 2. Door Type & DRI
if (!/\*\*Door Type:\*\*\s*`?Type\s*[12]/i.test(topLines)) {
  errors.push('Missing **Door Type:** (`Type 1` or `Type 2`) in top 15 lines.');
}
if (!/\*\*DRI Role:\*\*/i.test(topLines)) {
  warnings.push('Missing explicit **DRI Role:** owner line in executive header.');
}

// 3. All 7 stages present
for (let s = 1; s <= 7; s++) {
  const re = new RegExp(`^##\\s+Stage\\s+${s}\\b`, 'im');
  if (!re.test(content)) {
    errors.push(`Missing heading for Stage ${s} (expected "## Stage ${s} — ...").`);
  }
}

// 4. Evidence confidence tags
const tags = content.match(/\[(Observed|Benchmarked|Inferred|Hypothesis)\]/g) || [];
if (tags.length === 0) {
  errors.push('Zero evidence confidence tags found ([Observed], [Benchmarked], [Inferred], [Hypothesis]).');
}
const hasHypothesis = /\[Hypothesis\]/.test(content);

// 5. Primary + Guardrail metrics pair
if (!/Primary Metric/i.test(content)) {
  errors.push('Missing Primary Metric definition in Stage 3.');
}
if (!/Guardrail Metric/i.test(content)) {
  errors.push('Missing Guardrail Metric pair in Stage 3.');
}

// 6. 3-tier options (Minimal / Recommended / Bold)
for (const tier of ['Minimal', 'Recommended', 'Bold']) {
  if (!new RegExp(`\\*\\*${tier}\\*\\*`, 'i').test(content)) {
    errors.push(`Missing "${tier}" concept tier in Stage 4.`);
  }
}

// 7. Validation Test Kit required whenever [Hypothesis] exists
if (hasHypothesis) {
  if (!/XYZ Hypothesis/i.test(content)) {
    errors.push('Report contains [Hypothesis] claims but lacks an **XYZ Hypothesis** in Stage 5.');
  }
  if (!/Pass\s*\/\s*Fail/i.test(content)) {
    errors.push('Report contains [Hypothesis] claims but lacks explicit **Pass / Fail Threshold** in Stage 5.');
  }
}

// 8. 8-state matrix check
const requiredStates = ['Loading', 'Empty', 'Onboarding', 'Offline', 'Error', 'Permission', 'Destructive', 'Undo'];
const missingStates = requiredStates.filter((st) => !new RegExp(st, 'i').test(content));
if (missingStates.length > 0) {
  errors.push(`State Matrix missing: ${missingStates.join(', ')}.`);
}

// 9. Instant Kill-Switch trigger check
if (!/Kill[- ]Switch/i.test(content)) {
  errors.push('Missing Instant Kill-Switch trigger definition in Stage 6.');
}

// 10. Placeholder / stub bans
const placeholders = [
  { re: /\bTBD\b/i, label: 'TBD placeholder' },
  { re: /\bTODO\b/i, label: 'TODO placeholder' },
  { re: /lorem ipsum/i, label: 'Lorem ipsum stub' },
  { re: /\bTBD copy\b/i, label: 'TBD copy placeholder' },
  { re: /\[insert\b/i, label: '[insert ...] placeholder' },
];
for (const { re, label } of placeholders) {
  if (re.test(content)) {
    errors.push(`Forbidden placeholder detected: ${label}.`);
  }
}

// 11. Unlabeled draft quote check inside PR/FAQ section
if (/PR\/FAQ/i.test(content) && /Customer Quote/i.test(content) && !/\[Draft\s*[—-]\s*Not Real User Quote\]/i.test(content)) {
  errors.push('PR/FAQ Customer Quote must be explicitly labeled [Draft — Not Real User Quote].');
}

const ok = errors.length === 0;
const result = { file: targetArg, ok, tagCount: tags.length, errors, warnings };

if (asJson) {
  console.log(JSON.stringify(result, null, 2));
} else {
  console.log(`Report Lint: ${ok ? 'PASS' : 'FAIL'} (${targetArg})`);
  console.log(`Evidence tags found: ${tags.length}`);
  if (errors.length > 0) {
    console.log('Errors:');
    errors.forEach((e) => console.log(`  - ${e}`));
  }
  if (warnings.length > 0) {
    console.log('Warnings:');
    warnings.forEach((w) => console.log(`  - ${w}`));
  }
}

process.exit(ok ? 0 : 1);
