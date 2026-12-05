// Minimal .xlsx reader for the dealer import: unzips the workbook with
// node:zlib and reads cell values (shared strings, inline strings, numbers).
// No formulas, styles or dates — the import only needs text. Avoids a new
// dependency for a one-off script (docs/kontrakt-locations.md).
import { inflateRawSync } from 'node:zlib';

export interface Sheet {
  name: string;
  /** Rows in file order; each row maps column letters (A, B, …) to trimmed text. */
  rows: Array<Record<string, string>>;
}

function unzip(buf: Buffer): Map<string, Buffer> {
  // End of central directory: last occurrence of its signature.
  let eocd = -1;
  for (let i = buf.length - 22; i >= 0; i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error('not a zip file (no end of central directory)');
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const files = new Map<string, Buffer>();
  for (let n = 0; n < count; n++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('corrupt zip central directory');
    const method = buf.readUInt16LE(p + 10);
    const size = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const commentLen = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nameLen);
    const dataStart = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const raw = buf.subarray(dataStart, dataStart + size);
    if (method === 8) files.set(name, inflateRawSync(raw));
    else if (method === 0) files.set(name, Buffer.from(raw));
    else throw new Error(`unsupported zip compression ${method} for ${name}`);
    p += 46 + nameLen + extraLen + commentLen;
  }
  return files;
}

const decode = (s: string) =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, d: string) => String.fromCodePoint(Number(d)))
    .replace(/&amp;/g, '&');

/** Text of every <t> inside a fragment (rich text runs joined). */
const textOf = (xml: string) =>
  decode((xml.match(/<t(?:\s[^>]*)?>[\s\S]*?<\/t>/g) ?? []).map((t) => t.replace(/<[^>]+>/g, '')).join(''));

export function readXlsx(buf: Buffer): Sheet[] {
  const files = unzip(buf);
  const read = (name: string) => files.get(name)?.toString('utf8');

  const shared = (read('xl/sharedStrings.xml')?.match(/<si>[\s\S]*?<\/si>/g) ?? []).map(textOf);

  const rels = new Map<string, string>();
  for (const m of (read('xl/_rels/workbook.xml.rels') ?? '').matchAll(/<Relationship\s[^>]*>/g)) {
    const id = m[0].match(/Id="([^"]+)"/)?.[1];
    const target = m[0].match(/Target="([^"]+)"/)?.[1];
    if (id && target) rels.set(id, target.replace(/^\/?(xl\/)?/, 'xl/'));
  }

  const workbook = read('xl/workbook.xml') ?? '';
  return [...workbook.matchAll(/<sheet\s[^>]*>/g)].map((m) => {
    const name = decode(m[0].match(/name="([^"]+)"/)?.[1] ?? '');
    const rid = m[0].match(/r:id="([^"]+)"/)?.[1] ?? '';
    const xml = read(rels.get(rid) ?? '') ?? '';
    const rows = (xml.match(/<row[\s>][\s\S]*?<\/row>/g) ?? []).map((row) => {
      const cells: Record<string, string> = {};
      for (const c of row.match(/<c\s[^>]*?(?:\/>|>[\s\S]*?<\/c>)/g) ?? []) {
        const col = c.match(/\br="([A-Z]+)\d+"/)?.[1];
        if (!col) continue;
        const type = c.match(/\bt="([^"]+)"/)?.[1];
        const v = c.match(/<v>([\s\S]*?)<\/v>/)?.[1];
        let value: string | undefined;
        if (type === 's' && v !== undefined) value = shared[Number(v)];
        else if (type === 'inlineStr') value = textOf(c);
        else if (v !== undefined) value = decode(v);
        const clean = value?.replace(/\s+/g, ' ').trim();
        if (clean) cells[col] = clean;
      }
      return cells;
    });
    return { name, rows };
  });
}
