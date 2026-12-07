/** Main prose, excluding headings, figures, captions, source metadata and code. */
export function articleProse(body: string) {
  return body.replace(/<figure\b[\s\S]*?<\/figure>/gi,' ')
    .replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[^\n]*$/gm,' ')
    .replace(/^#{1,6}\s+.*$/gm,' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g,' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g,'$1')
    .replace(/<[^>]*>/g,' ').replace(/[*_`]/g,'').replace(/\s+/g,' ').trim();
}
export function articleCharacters(body: string) { return Array.from(articleProse(body)).length; }
