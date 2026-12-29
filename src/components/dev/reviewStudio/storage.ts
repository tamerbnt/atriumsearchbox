import type { DataMode, ReviewDecision, ReviewStatus, ViewAxis } from './types';
import { VERB_REGISTRY } from './verbRegistry';

const KEY_DECISIONS = 'atrium_review_studio_decisions_v1';
const KEY_DIAGNOSTIC = 'atrium_review_studio_diagnostic_v1';
const KEY_PREFS = 'atrium_review_studio_prefs_v1';

export interface StudioPrefs {
  viewAxis: ViewAxis;
  dataMode: DataMode;
}

export function loadReviewDecisions(): Record<string, ReviewDecision> {
  try {
    const raw = localStorage.getItem(KEY_DECISIONS);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveReviewDecisions(decisions: Record<string, ReviewDecision>): void {
  try {
    localStorage.setItem(KEY_DECISIONS, JSON.stringify(decisions));
  } catch {
    // Ignore storage quota issues in dev preview
  }
}

export function loadDiagnosticScores(): Record<string, number> {
  try {
    const raw = localStorage.getItem(KEY_DIAGNOSTIC);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveDiagnosticScores(scores: Record<string, number>): void {
  try {
    localStorage.setItem(KEY_DIAGNOSTIC, JSON.stringify(scores));
  } catch {
    // Ignore storage quota issues
  }
}

export function loadStudioPrefs(): StudioPrefs {
  try {
    const raw = localStorage.getItem(KEY_PREFS);
    if (!raw) return { viewAxis: 'category', dataMode: 'demo' };
    const parsed = JSON.parse(raw);
    return {
      viewAxis: parsed?.viewAxis === 'verb' ? 'verb' : 'category',
      dataMode:
        parsed?.dataMode === 'live' || parsed?.dataMode === 'hybrid'
          ? parsed.dataMode
          : 'demo',
    };
  } catch {
    return { viewAxis: 'category', dataMode: 'demo' };
  }
}

export function saveStudioPrefs(prefs: StudioPrefs): void {
  try {
    localStorage.setItem(KEY_PREFS, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

export function buildReviewExportMarkdown(
  decisions: Record<string, ReviewDecision>,
  diagnosticScores: Record<string, number>
): string {
  const counts: Record<ReviewStatus, number> = {
    approved: 0,
    needs_tweak: 0,
    pending: 0,
  };

  for (const verb of VERB_REGISTRY) {
    const status = decisions[verb.id]?.status || 'pending';
    counts[status] += 1;
  }

  const lines: string[] = [
    '# Atrium Restructuring Review Notes',
    '',
    `Generated: ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`,
    `Approved: ${counts.approved} / ${VERB_REGISTRY.length} · Needs Tweak: ${counts.needs_tweak} · Pending: ${counts.pending}`,
    '',
    '## Verb Decisions',
    '',
    '| # | Family | Verb | Batch | Wave | Status | Note |',
    '|---:| :--- | :--- | :---: | :---: | :--- | :--- |',
  ];

  for (const verb of VERB_REGISTRY) {
    const d = decisions[verb.id];
    const status = d?.status || 'pending';
    const note = (d?.note || '').replace(/\|/g, '/').replace(/\n/g, ' ').trim() || '—';
    lines.push(
      `| ${verb.order} | ${verb.family} | ${verb.name.en} (${verb.name.fr}) | ${verb.batch} | ${verb.wave} | ${status} | ${note} |`
    );
  }

  const scoredKeys = Object.keys(diagnosticScores);
  if (scoredKeys.length > 0) {
    lines.push('', '## Diagnostic Scores Snapshot', '');
    lines.push(`Questions scored: ${scoredKeys.length} / 144`, '');
    for (const verb of VERB_REGISTRY) {
      const vals = verb.questions
        .map((q) => diagnosticScores[`${verb.id}:${q.qNo}`])
        .filter((v): v is number => typeof v === 'number');
      if (vals.length > 0) {
        const avg = (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1);
        lines.push(`- **${verb.name.en}**: ${avg}/4 (${vals.length}/${verb.questions.length} answered)`);
      }
    }
  }

  return lines.join('\n');
}
