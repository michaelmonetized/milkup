import MarkdownIt from "markdown-it";

const EXTRAS_RE = /<\/?(?:div|address|section|article|span)>/gi;
const HEADING_RE = /<h(\d*)>([\s\S]*?)<\/h\d*>/gi;
const PARAGRAPH_RE = /<p>([\s\S]*?)<\/p>/gi;
const PRE_RE = /<pre>([\s\S]*?)<\/pre>/gi;
const UL_RE = /<ul>([\s\S]*?)<\/ul>/gi;
const OL_RE = /<ol>([\s\S]*?)<\/ol>/gi;
const LI_RE = /<li>([\s\S]*?)<\/li>/gi;
const BOLD_RE = /<(?:b|strong)>([\s\S]*?)<\/\w*>/gi;
const ITALIC_RE = /<(?:i|em)>([\s\S]*?)<\/\w*>/gi;
const BLOCKQUOTE_RE = /<blockquote>([\s\S]*?)<\/blockquote>/gi;

let mdInstance: MarkdownIt | null = null;

function getMarkdownIt(): MarkdownIt {
  if (!mdInstance) {
    mdInstance = new MarkdownIt();
  }
  return mdInstance;
}

/**
 * Linear O(N) HTML-to-Markdown converter replacing the O(N^2) html-to-markdown
 * package (which called `doc.replace(match[0], ...)` inside a regex.exec loop).
 */
export function htmlToMarkdown(html: string): string {
  if (!html || !html.includes("<")) return html;

  let out = html.replace(EXTRAS_RE, "");

  out = out.replace(HEADING_RE, (full, level: string, body: string) =>
    level ? "#".repeat(Number(level)) + body : full
  );

  out = out.replace(PARAGRAPH_RE, (full, body: string) =>
    body ? body.trim() : full
  );

  out = out.replace(PRE_RE, (full, body: string) =>
    body ? "`" + body.trim() + "`" : full
  );

  out = out.replace(UL_RE, (full, inner: string) =>
    inner
      ? inner.replace(LI_RE, (liFull, liBody: string) =>
          liBody ? `* ${liBody.trim()}` : liFull
        )
      : full
  );

  out = out.replace(OL_RE, (full, inner: string) => {
    if (!inner) return full;
    let idx = 0;
    return inner.replace(LI_RE, (liFull, liBody: string) =>
      liBody ? `${++idx}. ${liBody.trim()}` : liFull
    );
  });

  out = out.replace(BOLD_RE, (full, body: string) =>
    body ? `** ${body.trim()} **` : full
  );

  out = out.replace(ITALIC_RE, (full, body: string) =>
    body ? `* ${body.trim()} *` : full
  );

  out = out.replace(BLOCKQUOTE_RE, (full, body: string) =>
    body ? `> ${body.trim()}` : full
  );

  return out;
}

export function markdownToHtml(markdown: string): string {
  return getMarkdownIt().render(markdown);
}
