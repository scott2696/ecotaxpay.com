"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import Icon from "@/components/Icon";
import BookingLinkNote from "../BookingLinkNote";
import { useT } from "@/i18n/client";
import { apiFetch, errorText } from "@/lib/api";
import { guestMessage, OWN_FIELDS, OWN_MAX, ownTextProblem, withOwnText, type MessageData, type MessageTemplate } from "@/lib/sendMessage";

type Settings = { days: number; lang: string; airbnb?: boolean; own?: boolean };

/** Payment links that send themselves a chosen number of days before arrival (hosts with a connected system). */
export default function AutoMessages({ system, name, current, days, templates, sample, ownText, locale }: { system: string; name: string; current?: Settings; days: number[]; templates: { code: string; label: string; tpl: MessageTemplate }[]; sample: MessageData; ownText?: string; locale: string }) {
  const t = useT();
  const router = useRouter();
  const [on, setOn] = useState(!!current);
  const [before, setBefore] = useState(current?.days ?? 3);
  const [lang, setLang] = useState(current?.lang ?? (templates.some((s) => s.code === locale) ? locale : "en"));
  const [airbnb, setAirbnb] = useState(!!current?.airbnb);
  const [own, setOwn] = useState(!!current?.own);
  // null: the host hasn't written anything, so the box shows our text in the chosen language.
  const [text, setText] = useState<string | null>(ownText ?? null);
  const box = useRef<HTMLTextAreaElement>(null);
  const tpl = (templates.find((s) => s.code === lang) ?? templates[0]).tpl;
  const ours = (tpl.messageNoAmount ?? tpl.message).replace("{host}", tpl.host ?? "");
  const words = text ?? ours;
  const problem = own ? ownTextProblem(words) : null;
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<"saved" | "off" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setDone(null);
    try {
      const res = await apiFetch("/api/host/pms", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ on, days: before, lang, airbnb, own, text: words }) });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      setDone(on ? "saved" : "off");
      router.refresh();
    } catch (err) {
      setError(errorText(err, t));
    } finally {
      setBusy(false);
    }
  }
  const touch = <T,>(set: (v: T) => void) => (v: T) => {
    setDone(null);
    set(v);
  };

  function insert(field: string) {
    const el = box.current;
    const at = el?.selectionStart ?? words.length, end = el?.selectionEnd ?? at;
    touch(setText)(`${words.slice(0, at)}{${field}}${words.slice(end)}`);
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(at + field.length + 2, at + field.length + 2);
    });
  }

  return (
    <section className="panel panel-pad mb-6">
      <h2 className="panel-title">{t("auto.title")}</h2>
      <p className="panel-sub max-w-2xl">{t("auto.intro", { name })}</p>
      <form onSubmit={save} className="mt-5 space-y-4">
        <label className="flex items-center gap-3 text-sm font-medium">
          <input type="checkbox" className="h-5 w-5 shrink-0" checked={on} onChange={(e) => touch(setOn)(e.target.checked)} />
          {t("auto.on")}
        </label>
        {on && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="label">{t("auto.days")}</span>
                <select className="input" value={before} onChange={(e) => touch(setBefore)(Number(e.target.value))}>
                  {days.map((d) => <option key={d} value={d}>{t.plural("auto.before", d)}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="label">{t("auto.lang")}</span>
                <select className="input" value={lang} onChange={(e) => touch(setLang)(e.target.value)}>
                  {templates.map((s) => <option key={s.code} value={s.code}>{s.label}</option>)}
                </select>
              </label>
            </div>
            <div>
              <label className="flex items-center gap-3 text-sm font-medium">
                <input type="checkbox" className="h-5 w-5 shrink-0" checked={airbnb} onChange={(e) => touch(setAirbnb)(e.target.checked)} />
                {t("auto.airbnb")}
              </label>
              <p className="note note-warning mt-2">
                <Icon name="alert" size={16} className="mt-0.5 shrink-0" /> <span>{t("auto.airbnbWarn")}</span>
              </p>
            </div>
            <BookingLinkNote />
            <fieldset>
              <legend className="label">{t("auto.message")}</legend>
              <div className="space-y-2 text-sm">
                {[false, true].map((mine) => (
                  <label key={String(mine)} className="flex items-center gap-3">
                    <input type="radio" name="auto-own" className="h-4 w-4 shrink-0" checked={own === mine} onChange={() => touch(setOwn)(mine)} />
                    {t(mine ? "auto.own" : "auto.ready")}
                  </label>
                ))}
              </div>
            </fieldset>
            {own && (
              <div>
                <label htmlFor="auto-text" className="label">{t("auto.text")}</label>
                <textarea id="auto-text" ref={box} dir="auto" maxLength={OWN_MAX} className="input h-auto min-h-72 py-3 text-sm leading-relaxed" value={words} onChange={(e) => touch(setText)(e.target.value)} aria-describedby="auto-text-help" />
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="text-xs text-[var(--muted)]">{t("auto.insert")}</span>
                  {OWN_FIELDS.map((f) => <button key={f} type="button" className="btn btn-secondary btn-sm" onClick={() => insert(f)}>{t(`auto.field.${f}`)}</button>)}
                </div>
                <p id="auto-text-help" className="mt-2 text-xs text-[var(--muted)]">{t("auto.textHelp")}</p>
                {problem && <p role="alert" className="note note-danger mt-2">{t(problem)}</p>}
                {words !== ours && <button type="button" className="btn btn-quiet btn-sm mt-2" onClick={() => touch(setText)(null)}><Icon name="refresh" size={13} /> {t("auto.reset")}</button>}
              </div>
            )}
            <details open={own} className="panel-inset group p-4 text-sm">
              <summary className="cursor-pointer font-medium">{t("auto.preview")}</summary>
              <p lang={lang} className="mt-3 whitespace-pre-line break-words">{guestMessage(own ? withOwnText(tpl, words) : tpl, lang, sample).message}</p>
              <p className="mt-3 text-xs text-[var(--muted)]">{t(own ? "auto.ownNote" : "auto.note")}</p>
            </details>
            <p className="text-xs text-[var(--muted)]">{t("auto.rules")}</p>
            {system === "beds24" && <p className="text-xs text-[var(--muted)]">{t("auto.beds24")}</p>}
          </>
        )}
        <button disabled={busy || (!on && !current) || (on && !!problem)} className="btn btn-primary">{busy ? t("common.wait") : t("auto.save")}</button>
        {error && <p role="alert" className="note note-danger">{error}</p>}
        {done && <p role="status" className="note note-success">{t(done === "saved" ? "auto.saved" : "auto.off")}</p>}
      </form>
    </section>
  );
}
