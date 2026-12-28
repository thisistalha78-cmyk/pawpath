import { COMMANDS_PART_1 } from './commandsPart1';
import { COMMANDS_PART_2 } from './commandsPart2';
import type { CommandDraft } from '../types';

export const COMMAND_DRAFTS: CommandDraft[] = [...COMMANDS_PART_1, ...COMMANDS_PART_2];

export function buildCurriculumMarkdown(): string {
  const lines: string[] = [
    '# AI Pet Trainer — 20-Command Draft Curriculum',
    '',
    '**STATUS: DRAFT — PENDING REVIEW BY A CERTIFIED PROFESSIONAL TRAINER (CPDT-KA / IAABC / KPA-CTP)**',
    '',
    '- Training philosophy: Strictly reward-based, force-free only. Never punishment, yelling, force, or aversive tools.',
    '- Schedule per command: 10 days, 15 minutes/day as 3 × 5 minute sessions.',
    '- Progression rule: Days 1–3 introduce Steps 1, 2, 3. Day 4 covers the Full Command. Days 5–10 provide progressive practice.',
    '- Unlock rule: Next command unlocks after Day 4 once 8 of 10 successful video tries are reached. If not reached by Day 10, continue with the easier practice fallback.',
    '- Safety notice: If a dog has bitten someone, acts aggressively, or shows pain/distress, stop immediately and consult a certified professional trainer or veterinarian.',
    '- Monetization draft: Command 1 (Name) is free; Commands 2–20 are paid.',
    '',
    '---',
    '',
  ];

  for (const cmd of COMMAND_DRAFTS) {
    lines.push(`## ${cmd.id}. ${cmd.name} (${cmd.tier} · ${cmd.category})`);
    lines.push(`- **Review Status:** ${cmd.reviewStatus}`);
    lines.push(`- **Goal:** ${cmd.goal}`);
    lines.push(`- **Prerequisites:** ${cmd.prerequisites}`);
    lines.push(`- **Equipment:** ${cmd.equipment}`);
    lines.push(`- **Pass Criteria:** ${cmd.passCriteria}`);
    lines.push(`- **Common Mistake:** ${cmd.commonMistake}`);
    lines.push(`- **Easier Practice Fallback (after Day 10):** ${cmd.easierPracticeFallback}`);
    if (cmd.safetyNote) {
      lines.push(`- **Safety Note:** ${cmd.safetyNote}`);
    }
    lines.push('');
    lines.push('| Day | Phase | Title | Sessions | Summary | Coaching Tip |');
    lines.push('| --- | --- | --- | --- | --- | --- |');
    for (const d of cmd.days) {
      lines.push(`| ${d.day} | ${d.phase} | ${d.title} | ${d.sessions} | ${d.summary} | ${d.tip} |`);
    }
    lines.push('');
    lines.push('---');
    lines.push('');
  }

  return lines.join('\n');
}
