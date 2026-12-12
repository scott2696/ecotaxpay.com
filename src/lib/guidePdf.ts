import fontkit from "@pdf-lib/fontkit";
import { readFileSync } from "node:fs";
import path from "node:path";
import { PDFDocument, PDFName, PDFString, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { getI18n } from "@/i18n/server";
import { date } from "@/i18n/translate";
import { site } from "./config";
import { guideItems, translateGuide } from "./guide";
import { issuerFor, type PaymentRecord, type Property } from "./store";

// Same fonts as the receipt: Noto Sans covers Latin (incl. Maltese), Greek and Cyrillic.
const FONT_DIR = path.join(process.cwd(), "assets", "fonts");
const PDF_SCRIPTS = /^(en|es|it|fr|de|mt|pt|nl|ca|da|sv|no|nb|fi|et|lv|lt|pl|cs|sk|sl|hr|bs|sr|hu|ro|sq|tr|el|ru|uk|bg|vi|id|ms|af|ga|cy)(-|$)/;

/** File name for the guest's download / email attachment, e.g. "arrival-guide-sea-view-flat.pdf". */
export const guidePdfName = (property: Property) =>
  `arrival-guide-${property.name.normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-").toLowerCase().slice(0, 40) || "stay"}.pdf`;

/**
 * The arrival guide as an A4 PDF the guest can keep on their phone, for when they arrive with no
 * signal or Wi-Fi. Same content as the guest page (host text translated when that's switched on).
 */
export async function renderGuidePdf(p: PaymentRecord, property: Property, requestedLocale?: string): Promise<Uint8Array> {
  const wanted = p.locale ?? requestedLocale ?? "en";
  const { t, locale } = await getI18n(PDF_SCRIPTS.test(wanted) ? wanted : "en");
  const guide = await translateGuide(property.guide, locale);
  const items = guideItems(guide, t);
  const issuer = await issuerFor(p);
  const q = p.quote;
  const d = (iso: string) => date(iso, locale, { weekday: "short", day: "numeric", month: "long", year: "numeric" });

  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  doc.setTitle(`${t("guest.guideTitle")}: ${property.name}`);
  const regular = readFileSync(path.join(FONT_DIR, "NotoSans-Regular.ttf"));
  const font = await doc.embedFont(regular, { subset: true });
  const bold = await doc.embedFont(readFileSync(path.join(FONT_DIR, "NotoSans-Bold.ttf")), { subset: true });
  // Characters the font can't draw (emoji, scripts outside Noto Sans) would print as empty boxes: leave them out.
  const glyphs = fontkit.create(regular) as unknown as { hasGlyphForCodePoint(cp: number): boolean };
  const clean = (s: string) => [...s].filter((ch) => ch === "\n" || glyphs.hasGlyphForCodePoint(ch.codePointAt(0)!)).join("").replace(/[ \t]+/g, " ");

  const ink = rgb(0.1, 0.12, 0.15);
  const muted = rgb(0.42, 0.45, 0.5);
  const accent = rgb(0.06, 0.42, 0.33);
  const soft = rgb(0.94, 0.96, 0.95);
  const L = 50, W = 495, TOP = 790, BOTTOM = 70;
  let page: PDFPage = doc.addPage([595, 842]);
  let y = TOP;

  /** Lines of `s` that fit `width`, keeping the host's line breaks and splitting over-long words (links). */
  const wrap = (s: string, size: number, width: number, f: PDFFont = font) => {
    const out: string[] = [];
    for (const para of clean(s).split("\n")) {
      let cur = "";
      for (let word of para.split(" ")) {
        while (f.widthOfTextAtSize(word, size) > width) {
          let n = word.length;
          while (n > 1 && f.widthOfTextAtSize(word.slice(0, n), size) > width) n--;
          if (cur) out.push(cur);
          out.push(word.slice(0, n));
          cur = "";
          word = word.slice(n);
        }
        const next = cur ? `${cur} ${word}` : word;
        if (cur && f.widthOfTextAtSize(next, size) > width) {
          out.push(cur);
          cur = word;
        } else cur = next;
      }
      out.push(cur);
    }
    return out;
  };
  const newPage = () => {
    page = doc.addPage([595, 842]);
    y = TOP;
  };
  const ensure = (h: number) => {
    if (y - h < BOTTOM) newPage();
  };
  const line = (s: string, size: number, f: PDFFont = font, color = ink, x = L) => {
    page.drawText(s, { x, y, size, font: f, color });
  };
  const link = (label: string, url: string, size: number) => {
    const w = font.widthOfTextAtSize(label, size);
    line(label, size, font, accent);
    page.drawLine({ start: { x: L, y: y - 2 }, end: { x: L + w, y: y - 2 }, thickness: 0.5, color: accent });
    const annot = doc.context.register(
      doc.context.obj({ Type: "Annot", Subtype: "Link", Rect: [L, y - 3, L + w, y + size], Border: [0, 0, 0], A: { Type: "Action", S: "URI", URI: PDFString.of(url) } }),
    );
    page.node.set(PDFName.of("Annots"), doc.context.obj([...(page.node.Annots()?.asArray() ?? []), annot]));
  };

  // Header
  line(clean(issuer.name), 11, bold, accent);
  y -= 30;
  line(clean(t("guest.guideTitle")), 22, bold);
  y -= 22;
  for (const l of wrap(property.name, 13, W)) {
    line(l, 13, font, muted);
    y -= 17;
  }
  y -= 4;
  if (!q.manual && q.checkIn) {
    line(clean(`${d(q.checkIn)} – ${d(q.checkOut)}`), 10.5);
    y -= 15;
  }
  if (p.guestName) {
    line(clean(p.guestName), 10.5, font, muted);
    y -= 15;
  }
  y -= 8;
  page.drawLine({ start: { x: L, y }, end: { x: L + W, y }, thickness: 0.6, color: rgb(0.85, 0.86, 0.88) });
  y -= 26;

  // Sections
  for (const i of items) {
    const pad = i.highlight ? 12 : 0;
    const body = wrap(i.body, 10.5, W - pad * 2);
    const h = 16 + body.length * 15 + pad * 2;
    ensure(Math.min(h, 120)); // keep a heading with the start of its text
    if (i.highlight && y - h >= BOTTOM) {
      page.drawRectangle({ x: L, y: y - h + 14, width: W, height: h, color: soft });
      y -= pad;
    }
    line(clean(i.title), 11.5, bold, ink, L + pad);
    y -= 17;
    for (const l of body) {
      ensure(15);
      line(l, 10.5, font, ink, L + pad);
      y -= 15;
    }
    y -= 14 + pad;
  }
  if (guide.mapsUrl) {
    ensure(20);
    link(clean(t("guest.openMaps")), guide.mapsUrl, 11);
    y -= 24;
  }

  // Footer on every page: where the up-to-date guide lives.
  const online = `${site.baseUrl}/p/${p.id}`;
  const pages = doc.getPages();
  pages.forEach((pg, n) => {
    page = pg;
    y = 46;
    for (const l of wrap(t("guidePdf.footer", { url: online }), 8, W)) {
      line(l, 8, font, muted);
      y -= 11;
    }
    if (pages.length > 1) pg.drawText(`${n + 1} / ${pages.length}`, { x: L + W - font.widthOfTextAtSize(`${n + 1} / ${pages.length}`, 8), y: 24, size: 8, font, color: muted });
  });
  return doc.save();
}
