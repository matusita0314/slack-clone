export function initials(name: string): string {
  return name
    .split(/\s+/)
    .map(p => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string
  ));
}

/**
 * Format a message body to HTML.
 * - When typed=true the input is user-typed plain text: escape it.
 * - When typed=false the input is a dummy seed that may already contain HTML entities
 *   (e.g. \u{1F44B} chars rendered raw): keep them as-is.
 * Inline `code` is converted to <code> tags, and newlines become <br>.
 */
export function formatBody(text: string, typed: boolean | undefined): string {
  let out = typed ? escapeHtml(text) : text;
  out = out.replace(/`([^`\n]+)`/g, (_m, code: string) => `<code>${escapeHtml(code)}</code>`);
  out = out.replace(/\n/g, '<br>');
  return out;
}
