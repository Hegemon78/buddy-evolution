/**
 * ASCII speech bubble formatter for buddy reactions.
 * Wraps text in a box-drawing character frame for stderr output.
 */

const MAX_WIDTH = 36;

/** Wrap text into lines at word boundaries */
function wrapText(text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (current && current.length + 1 + word.length > maxWidth) {
      lines.push(current);
      current = word;
    } else {
      current = current ? `${current} ${word}` : word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Format text as an ASCII speech bubble.
 *
 * ```
 * ┌──────────────────────┐
 * │ I suppose that's...  │
 * │ adequate.            │
 * └──────────┬───────────┘
 *            │
 * ```
 */
export function formatSpeechBubble(text: string, _name: string): string {
  if (!text) return '';

  const lines = wrapText(text, MAX_WIDTH);
  const maxLen = Math.max(...lines.map(l => l.length));
  const innerWidth = maxLen + 2; // 1 space padding each side

  const top = `┌${'─'.repeat(innerWidth)}┐`;
  const body = lines.map(l => `│ ${l.padEnd(maxLen)} │`);

  const halfLeft = Math.floor(innerWidth / 2);
  const halfRight = innerWidth - halfLeft - 1;
  const bottom = `└${'─'.repeat(halfLeft)}┬${'─'.repeat(halfRight)}┘`;
  const stem = `${' '.repeat(halfLeft + 1)}│`;

  return [top, ...body, bottom, stem].join('\n');
}
