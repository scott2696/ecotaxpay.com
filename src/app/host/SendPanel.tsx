"use client";

import { guestMessage } from "@/lib/sendMessage";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import BookingLinkNote from "./BookingLinkNote";
import { useT } from "@/i18n/client";

/** The guest message in each hand-translated language (the host picks the guest's language). */
export type GuestTemplates = Record<string, { label: string; message: string; messageNoAmount?: string; subject: string; quickMessage: string; quickMessageAnon: string; defaultTax: string; /** Sign-off: the host's business or own name. */ host?: string; airbnbMessage?: string }>;

/** Link + ready-to-send message for the guest (copy, WhatsApp, email, QR), in the guest's language. */
export default function SendPanel(props: {
  url: string;
  guestName: string;
  guestEmail?: string;
  guestPhone?: string;
  amount: string;
  taxName: string;
  checkIn: string;
  checkOut: string;
  propertyName: string;
  templates: GuestTemplates;
  /** Quick link: no stay or property, so a shorter message. */
  quick?: boolean;
  /** Booked on Airbnb: a reminder with no link, and how to record the payment. */
  airbnb?: boolean;
  /** Shown after editing an existing link. */
  updated?: boolean;
}) {
  const t = useT();
  const { guestName, guestEmail, guestPhone, amount, taxName, checkIn, checkOut, propertyName, templates } = props;
  const [lang, setLang] = useState(templates[t.locale] ? t.locale : "en");
  const tpl = templates[lang] ?? templates.en;
  // The link opens in the chosen language (?lang=…), and the guest can still switch on the page.
  const url = `${props.url}?lang=${lang}`;
  const first = guestName.trim().split(/\s+/)[0] || "";
  const { subject, message } = guestMessage(tpl, lang, { url, guestName, amount, taxName, checkIn, checkOut, propertyName, quick: props.quick, airbnb: props.airbnb });

  const [qr, setQr] = useState("");
  const [copied, setCopied] = useState<"link" | "msg" | null>(null);
  useEffect(() => {
    QRCode.toDataURL(url, { margin: 1, width: 280 }).then(setQr);
  }, [url]);

  const copy = (text: string, which: "link" | "msg") => {
    navigator.clipboard.writeText(text);
    setCopied(which);
    setTimeout(() => setCopied(null), 1500);
  };

  const phone = (guestPhone ?? "").replace(/[^\d]/g, "");
  const whatsapp = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  const mailto = `mailto:${guestEmail ?? ""}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
  const btn = "inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium hover:bg-[var(--soft)]";

  const language = (
    <label className="mb-4 flex flex-wrap items-center gap-2 text-sm">
      <span className="font-medium">{t("send.guestLanguage")}</span>
      <select className="input h-10 w-auto text-sm" value={lang} onChange={(e) => setLang(e.target.value)}>
        {Object.entries(templates).map(([code, v]) => (
          <option key={code} value={code}>{v.label}</option>
        ))}
      </select>
    </label>
  );

  // Airbnb doesn't allow payment links, in its chat or elsewhere: no link, QR code, WhatsApp or email here.
  if (props.airbnb)
    return (
      <section className="panel panel-pad">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--soft)] text-[var(--accent)]">✓</span>
          <div>
            <h2 className="font-semibold">{t("air.ready", { amount })}</h2>
            <p className="text-sm text-[var(--muted)]">{t("air.readySub")}</p>
          </div>
        </div>
        {language}
        <div className="mb-1.5 text-sm font-medium">{t("air.messageTitle")}</div>
        <p className="mb-2 text-xs text-[var(--muted)]">{t("air.messageHint")}</p>
        <textarea readOnly className="input h-auto min-h-48 py-3 text-sm leading-relaxed" value={message} onFocus={(e) => e.target.select()} dir="auto" aria-label={t("air.messageTitle")} />
        <button type="button" className="btn btn-primary btn-lg mt-3 w-full" onClick={() => copy(message, "msg")}>
          <Icon name={copied === "msg" ? "check" : "copy"} size={16} /> {copied === "msg" ? t("common.copied") : t("send.copyMessage")}
        </button>
        <ol className="mt-5 list-decimal space-y-2 ps-5 text-sm text-[var(--muted)]">
          <li>{t("air.step1")}</li>
          <li>{t("air.step2")}</li>
          <li>{t("air.step3")}</li>
        </ol>
        <p className="note note-warning mt-4">
          <Icon name="alert" size={16} className="mt-0.5 shrink-0" /> <span>{t("air.why")}</span>
        </p>
      </section>
    );

  return (
    <section className="panel panel-pad">
      <div className="mb-4 flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--soft)] text-[var(--accent)]">✓</span>
        <div>
          <h2 className="font-semibold">{props.updated ? t("edit.done") : amount ? t("send.ready", { amount }) : t("send.readyNoAmount")}</h2>
          <p className="text-sm text-[var(--muted)]">{props.updated ? t("edit.doneSub") : props.quick ? t("send.forQuick") : t("send.forProperty", { property: propertyName, name: first || t("send.yourGuest") })}</p>
        </div>
      </div>

      {language}

      {/* The ready-to-send message (with the link inside) comes first: copy, paste, done. */}
      <div>
        <div className="mb-1.5 text-sm font-medium">{t("send.messageTitle")}</div>
        <p className="mb-2 text-xs text-[var(--muted)]">{t("send.messageHint")}</p>
        <textarea readOnly className="input h-auto min-h-56 py-3 text-sm leading-relaxed" value={message} onFocus={(e) => e.target.select()} dir="auto" />
      </div>
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
        <button type="button" className="btn btn-primary btn-lg sm:col-span-3" onClick={() => copy(message, "msg")}>
          <Icon name={copied === "msg" ? "check" : "copy"} size={16} /> {copied === "msg" ? t("common.copied") : t("send.copyMessage")}
        </button>
        <a className={btn} href={whatsapp} target="_blank" rel="noreferrer">WhatsApp</a>
        <a className={btn} href={mailto}>{t("common.email")}</a>
        <button type="button" className={btn} onClick={() => copy(url, "link")}>
          {copied === "link" ? t("common.copied") : t("send.copyLinkOnly")}
        </button>
      </div>
      <input className="input mt-3 font-mono text-xs text-[var(--muted)]" readOnly value={url} onFocus={(e) => e.target.select()} aria-label={t("common.copyLink")} />

      <p className="note note-warning mt-4">
        <Icon name="alert" size={16} className="mt-0.5 shrink-0" /> <span>{t("send.airbnbWarn")}</span>
      </p>
      <BookingLinkNote className="mt-3" />

      {qr && (
        <div className="mt-5 flex items-center gap-4 rounded-lg bg-[var(--bg)] p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt={t("send.qrAlt")} width={120} height={120} className="rounded bg-white" />
          <div className="text-sm text-[var(--muted)]">
            {t("send.qr")}{" "}
            <a href={qr} download="payment-qr.png" className="text-[var(--accent)] underline">{t("common.download")}</a>
          </div>
        </div>
      )}
    </section>
  );
}
