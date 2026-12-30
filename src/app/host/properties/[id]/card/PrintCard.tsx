"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { useT } from "@/i18n/client";

export type CardText = { label: string; tax: string; title: string; steps: string[]; airbnb: string };

/** The card as it prints: always black on white, one page. */
export default function PrintCard({ url, property, host, texts }: { url: string; property: string; host: string; texts: Record<string, CardText> }) {
  const t = useT();
  const [lang, setLang] = useState("en");
  const [qr, setQr] = useState("");
  const c = texts[lang] ?? texts.en;
  useEffect(() => {
    QRCode.toDataURL(url, { margin: 1, width: 720, errorCorrectionLevel: "M" }).then(setQr);
  }, [url]);
  return (
    <>
      <style>{`@media print { @page { size: A5; margin: 0 } html, body { background: #fff !important; color-scheme: light !important } body * { visibility: hidden } #arrival-card, #arrival-card * { visibility: visible } #arrival-card { position: fixed; inset: 0; max-width: none; padding: 14mm 16mm; border: 0; box-shadow: none } }`}</style>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm">
          <span className="font-medium">{t("acard.language")}</span>
          <select className="input h-10 w-auto text-sm" value={lang} onChange={(e) => setLang(e.target.value)}>
            {Object.entries(texts).map(([code, v]) => <option key={code} value={code}>{v.label}</option>)}
          </select>
        </label>
        <button type="button" className="btn btn-primary" disabled={!qr} onClick={() => window.print()}><Icon name="download" size={15} /> {t("acard.print")}</button>
        <a href={`${url}?lang=${lang}`} target="_blank" rel="noreferrer" className="btn btn-secondary"><Icon name="external" size={15} /> {t("acard.try")}</a>
      </div>
      <p className="note note-warning mb-5"><Icon name="alert" size={16} className="mt-0.5 shrink-0" /> <span>{t("acard.warn")}</span></p>
      <div id="arrival-card" lang={lang} className="mx-auto flex max-w-md flex-col items-center rounded-2xl print:rounded-none border border-neutral-300 bg-white px-7 py-8 text-center text-neutral-900">
        <div className="text-sm font-medium text-neutral-600">{property}</div>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight">{c.tax}</h2>
        <p className="mt-1 text-base text-neutral-700">{c.title}</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {qr ? <img src={qr} alt={t("send.qrAlt")} width={240} height={240} className="my-5" /> : <div className="my-5 h-60 w-60" />}
        <ol className="w-full space-y-2 text-start text-sm">
          {c.steps.map((s, i) => (
            <li key={s} className="flex gap-3"><span className="font-semibold tabular-nums">{i + 1}.</span> <span>{s}</span></li>
          ))}
        </ol>
        <p className="mt-5 w-full rounded-lg border border-neutral-300 px-3 py-2 text-start text-sm font-medium">{c.airbnb}</p>
        <div className="mt-4 text-xs text-neutral-600">{host}</div>
      </div>
    </>
  );
}
