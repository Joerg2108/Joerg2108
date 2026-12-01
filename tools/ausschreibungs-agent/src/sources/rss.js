import { holeText } from '../lib/http.js';
import { norm } from '../lib/text.js';

const tag = (block, name) => {
  const m = new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, 'i').exec(block);
  return m ? norm(m[1].replace(/<!\[CDATA\[|\]\]>/g, '')) : '';
};

export function parseFeed(xml, quelle) {
  const blocks = xml.match(/<(item|entry)[\s>][\s\S]*?<\/\1>/gi) || [];
  return blocks.map((b) => {
    const href = /<link[^>]*href=["']([^"']+)["']/i.exec(b)?.[1];
    return {
      quelle: quelle.name,
      titel: tag(b, 'title'),
      url: href || tag(b, 'link') || tag(b, 'guid'),
      beschreibung: tag(b, 'description') || tag(b, 'summary') || tag(b, 'content'),
      datum: tag(b, 'pubDate') || tag(b, 'updated') || tag(b, 'published'),
    };
  }).filter((i) => i.titel);
}

export async function holeRss(quelle) {
  const out = [];
  for (const url of quelle.urls || []) out.push(...parseFeed(await holeText(url), quelle));
  return out;
}
