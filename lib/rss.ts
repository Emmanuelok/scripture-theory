/* Reads a news feed (RSS or Atom). Tags inside the text are taken out; the page escapes what is left. */

export type NewsItem = {
  id: string;
  title: string;
  link: string;
  source: string;
  publishedAt: string | null;
  description: string | null;
};

function decodeEntities(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, n) => String.fromCharCode(parseInt(n, 16)));
}

function stripCdata(s: string): string {
  const m = s.match(/^<!\[CDATA\[([\s\S]*?)\]\]>$/);
  return m ? m[1] : s;
}

function stripTags(s: string): string {
  return s.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}

function clean(s: string): string {
  return decodeEntities(stripTags(stripCdata(s))).trim();
}

function pick(block: string, tag: string): string | null {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i");
  const m = block.match(re);
  return m ? clean(m[1]) : null;
}

export function parseRss(xml: string, defaultSource = "News"): NewsItem[] {
  const items: NewsItem[] = [];
  const blockRe = /<item[\s>][\s\S]*?<\/item>|<entry[\s>][\s\S]*?<\/entry>/gi;
  let m: RegExpExecArray | null;
  while ((m = blockRe.exec(xml))) {
    const block = m[0];
    const title = pick(block, "title");
    let link = pick(block, "link");
    if (!link) {
      const hrefMatch = block.match(/<link[^>]*href=["']([^"']+)["']/i);
      if (hrefMatch) link = hrefMatch[1];
    }
    const pubDate = pick(block, "pubDate") ?? pick(block, "updated") ?? pick(block, "published");
    const description = pick(block, "description") ?? pick(block, "summary") ?? pick(block, "content");
    const source = pick(block, "source") ?? defaultSource;
    if (title && link) {
      items.push({
        id: link,
        title,
        link,
        source,
        publishedAt: pubDate,
        description: description ? description.slice(0, 400) : null,
      });
    }
  }
  return items;
}
