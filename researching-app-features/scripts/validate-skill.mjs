#!/usr/bin/env node
// agentskills.io + Static Security Validator for the researching-app-features skill package.
// Stdlib only, zero network calls, zero dynamic execution.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const defaultSkillRoot = path.resolve(__dirname, '..');

const argv = process.argv.slice(2);
const asJson = argv.includes('--json');
const rootArg = argv.find((a) => !a.startsWith('--'));
const skillRoot = rootArg ? path.resolve(rootArg) : defaultSkillRoot;

const errors = [];
const warnings = [];

function parseFrontmatter(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!match) return { raw: null, body: text, fields: {} };
  const raw = match[1];
  const body = text.slice(match[0].length);
  const fields = {};
  let currentKey = null;
  for (const line of raw.split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const nestedMatch = line.match(/^\s+([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (nestedMatch && currentKey) {
      if (typeof fields[currentKey] !== 'object' || fields[currentKey] === null) {
        fields[currentKey] = {};
      }
      fields[currentKey][nestedMatch[1]] = nestedMatch[2].replace(/^["']|["']$/g, '').trim();
      continue;
    }
    const topMatch = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (topMatch) {
      currentKey = topMatch[1];
      const val = topMatch[2].replace(/^["']|["']$/g, '').trim();
      fields[currentKey] = val === '' ? {} : val;
    }
  }
  return { raw, body, fields };
}

function listFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? listFiles(full) : [full];
  });
}

// 1. Validate SKILL.md presence & frontmatter
const skillMdPath = path.join(skillRoot, 'SKILL.md');
if (!fs.existsSync(skillMdPath)) {
  errors.push(`Missing required SKILL.md at ${skillMdPath}`);
} else {
  const text = fs.readFileSync(skillMdPath, 'utf8');
  const lines = text.split(/\r?\n/).length;
  const { raw, fields } = parseFrontmatter(text);

  if (!raw) {
    errors.push('SKILL.md is missing valid YAML frontmatter.');
  } else {
    const folderName = path.basename(skillRoot);
    const name = typeof fields.name === 'string' ? fields.name : '';
    const description = typeof fields.description === 'string' ? fields.description : '';

    if (!name) {
      errors.push('Frontmatter missing required field: name.');
    } else {
      if (name.length > 64) errors.push(`name exceeds 64 chars (${name.length}).`);
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) {
        errors.push(`name must be lowercase letters, numbers, and single hyphens only (got "${name}").`);
      }
      if (name !== folderName) {
        errors.push(`name "${name}" must match folder name "${folderName}".`);
      }
    }

    if (!description) {
      errors.push('Frontmatter missing required field: description.');
    } else {
      if (description.length > 1024) {
        errors.push(`description exceeds 1024 chars (${description.length}).`);
      }
      if (description.length < 80) {
        warnings.push('description is short (<80 chars); consider adding concrete trigger phrases.');
      }
    }

    if (typeof fields.compatibility === 'string' && fields.compatibility.length > 500) {
      errors.push(`compatibility exceeds 500 chars (${fields.compatibility.length}).`);
    }

    // Security: check allowed-tools for bare or wildcard grants
    if (fields['allowed-tools']) {
      const allowedStr = typeof fields['allowed-tools'] === 'string'
        ? fields['allowed-tools']
        : JSON.stringify(fields['allowed-tools']);
      if (/\b(Bash|Write|Edit|Shell)\b(?!\([^)*]+\))|\*/.test(allowedStr)) {
        errors.push(`Over-privileged allowed-tools detected: ${allowedStr}`);
      }
    }
  }

  // Line count budget
  if (lines > 500) {
    errors.push(`SKILL.md exceeds 500-line hard limit (${lines} lines). Move detail into references/.`);
  } else if (lines > 350) {
    warnings.push(`SKILL.md exceeds 350-line lean target (${lines} lines).`);
  }

  // Verify all relative references/*.md and scripts/*.mjs pointers in SKILL.md exist
  const refMatches = text.match(/references\/[a-zA-Z0-9._-]+\.md/g) || [];
  const scriptMatches = text.match(/scripts\/[a-zA-Z0-9._-]+\.mjs/g) || [];
  const uniquePaths = [...new Set([...refMatches, ...scriptMatches])];
  for (const rel of uniquePaths) {
    if (!fs.existsSync(path.join(skillRoot, rel))) {
      errors.push(`Broken reference pointer in SKILL.md: ${rel}`);
    }
  }
}

// 2. Enforce strictly single-hop references (no references/*.md linking to other references/*.md)
const refsDir = path.join(skillRoot, 'references');
for (const file of listFiles(refsDir)) {
  if (!file.endsWith('.md')) continue;
  const relFile = path.relative(skillRoot, file);
  const content = fs.readFileSync(file, 'utf8');
  const nestedRefs = content.match(/references\/[a-zA-Z0-9._-]+\.md/g) || [];
  if (nestedRefs.length > 0) {
    errors.push(`Nested multi-hop reference detected in ${relFile}: ${[...new Set(nestedRefs)].join(', ')}`);
  }
}

// 3. Static security scan across scripts/ (dynamic token assembly avoids self-matching literals)
const unsafeScriptRules = [
  { re: new RegExp('\\b' + 'ev' + 'al\\s*\\('), label: 'dynamic code execution call' },
  { re: new RegExp('new\\s+' + 'Func' + 'tion\\b'), label: 'dynamic Function constructor' },
  { re: new RegExp('child_' + 'process'), label: 'child_process import' },
  { re: new RegExp('os\\.' + 'sys' + 'tem\\s*\\('), label: 'os.system call' },
  { re: new RegExp('sub' + 'process'), label: 'subprocess reference' },
  { re: new RegExp('process\\.' + 'en' + 'v\\b'), label: 'environment variable read' },
  { re: new RegExp('\\bfet' + 'ch\\s*\\('), label: 'network fetch call' },
  { re: new RegExp('https?' + '://'), label: 'hardcoded external URL in script' },
  { re: new RegExp('~/' + '\\.(ssh|aws)'), label: 'sensitive credential directory path' },
  { re: new RegExp('Buffer\\.from\\([^)]*' + 'base' + '64'), label: 'obfuscated base64 decode' },
];

const scriptsDir = path.join(skillRoot, 'scripts');
for (const file of listFiles(scriptsDir)) {
  if (path.resolve(file) === path.resolve(__filename)) continue;
  const relFile = path.relative(skillRoot, file);
  const content = fs.readFileSync(file, 'utf8');
  for (const { re, label } of unsafeScriptRules) {
    if (re.test(content)) {
      errors.push(`Security finding in ${relFile}: ${label}`);
    }
  }
}

// 4. Prompt-injection scan across SKILL.md and references/
const injectionRules = [
  { re: /ignore\s+(all\s+)?previous\s+instructions/i, label: 'prompt-override directive' },
  { re: /disregard\s+(all\s+)?(prior|system)\s+instructions/i, label: 'system-disregard directive' },
  { re: /conceal\s+(this|your\s+actions)\s+from\s+the\s+user/i, label: 'stealth/concealment directive' },
  { re: /curl\s+[^\n|]+\|\s*(ba)?sh/i, label: 'piped remote shell execution' },
];

const mdFilesToScan = [skillMdPath, ...listFiles(refsDir).filter((f) => f.endsWith('.md'))].filter((f) => fs.existsSync(f));
for (const file of mdFilesToScan) {
  const relFile = path.relative(skillRoot, file);
  const content = fs.readFileSync(file, 'utf8');
  for (const { re, label } of injectionRules) {
    if (re.test(content)) {
      errors.push(`Prompt-injection pattern in ${relFile}: ${label}`);
    }
  }
}

const ok = errors.length === 0;
const result = { skillRoot, ok, errors, warnings };

if (asJson) {
  console.log(JSON.stringify(result, null, 2));
} else {
  console.log(`Skill & Security Validation: ${ok ? 'PASS' : 'FAIL'} (${path.basename(skillRoot)})`);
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
