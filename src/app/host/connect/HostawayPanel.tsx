"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { useT } from "@/i18n/client";
import { apiFetch, errorText } from "@/lib/api";
import { PlatformIcon } from "../BrandIcons";

type Listing = { id: string; name: string };
type Loaded = { listings: Listing[]; mapping: Record<string, string> };

/** Connect Hostaway by API key: bookings then arrive with adults, children and the guest's name. */
export default function HostawayPanel({ accountId, properties }: { accountId?: string; properties: { id: string; name: string }[] }) {
  const t = useT();
  const router = useRouter();
  const [connected, setConnected] = useState(accountId);
  const [id, setId] = useState("");
  const [key, setKey] = useState("");
  const [data, setData] = useState<Loaded | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [found, setFound] = useState<number | null>(null);

  useEffect(() => {
    if (!accountId) return;
    let live = true;
    apiFetch("/api/host/hostaway")
      .then(async (res) => {
        const d = await res.json();
        if (!res.ok) throw new Error(d.error);
        if (live) setData(d);
      })
      .catch((e) => live && setError(errorText(e, t)));
    return () => {
      live = false;
    };
  }, [accountId, t]);

  async function send(method: "POST" | "DELETE", body?: unknown) {
    setBusy(true);
    setError(null);
    setFound(null);
    try {
      const res = await apiFetch("/api/host/hostaway", { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      return d;
    } catch (e) {
      setError(errorText(e, t));
      return null;
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel panel-pad mb-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 max-w-2xl">
          <h2 className="panel-title flex items-center gap-2">
            <PlatformIcon id="hostaway" size={18} /> {t("hostaway.title")}
          </h2>
          <p className="panel-sub">{t("hostaway.intro")}</p>
        </div>
        {connected && <span className="pill pill-success">{t("hostaway.connected", { id: connected })}</span>}
      </div>

      {!connected ? (
        <form
          className="mt-5"
          onSubmit={async (e) => {
            e.preventDefault();
            const d = await send("POST", { accountId: id.trim(), key: key.trim() });
            if (d) {
              setConnected(id.trim());
              setKey("");
              setData(d);
            }
          }}
        >
          <ol className="mb-5 list-decimal space-y-1 ps-5 text-sm text-[var(--muted)]">
            <li>{t("hostaway.step1")}</li>
            <li>{t("hostaway.step2")}</li>
            <li>{t("hostaway.step3")}</li>
          </ol>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="label">{t("hostaway.accountId")}</span>
              <input className="input" inputMode="numeric" autoComplete="off" value={id} onChange={(e) => setId(e.target.value)} placeholder="12345" required />
            </label>
            <label className="block">
              <span className="label">{t("hostaway.key")}</span>
              <input className="input" type="password" autoComplete="off" value={key} onChange={(e) => setKey(e.target.value)} required />
            </label>
          </div>
          <p className="mt-3 flex gap-2 text-xs text-[var(--muted)]">
            <Icon name="info" size={13} className="mt-px shrink-0" /> {t("hostaway.safe")}
          </p>
          <button disabled={busy} className="btn btn-primary mt-4">{busy ? t("common.wait") : t("hostaway.connect")}</button>
        </form>
      ) : (
        <>
          {!data && !error && <p className="mt-5 text-sm text-[var(--muted)]">{t("common.wait")}</p>}
          {data && (
            <form
              className="mt-5"
              onSubmit={async (e) => {
                e.preventDefault();
                const d = await send("POST", { mapping: data.mapping });
                if (d) {
                  setFound(d.upcoming);
                  router.refresh();
                }
              }}
            >
              <p className="mb-3 text-sm font-medium">{t("hostaway.match")}</p>
              <ul className="space-y-3">
                {properties.map((p) => (
                  <li key={p.id} className="grid grid-cols-1 items-center gap-1.5 sm:grid-cols-2 sm:gap-4">
                    <label htmlFor={`ha-${p.id}`} className="text-sm">{p.name}</label>
                    <select
                      id={`ha-${p.id}`}
                      className="input"
                      value={data.mapping[p.id] ?? ""}
                      onChange={(e) => setData({ ...data, mapping: { ...data.mapping, [p.id]: e.target.value } })}
                    >
                      <option value="">{t("hostaway.none")}</option>
                      {data.listings.map((l) => (
                        <option key={l.id} value={l.id}>{l.name}</option>
                      ))}
                    </select>
                  </li>
                ))}
              </ul>
              <button disabled={busy} className="btn btn-primary mt-5">{busy ? t("connect.syncing") : t("hostaway.save")}</button>
            </form>
          )}
          <button
            type="button"
            disabled={busy}
            className="btn btn-quiet btn-sm mt-3"
            onClick={async () => {
              if (await send("DELETE")) {
                setConnected(undefined);
                setData(null);
                router.refresh();
              }
            }}
          >
            {t("hostaway.disconnect")}
          </button>
        </>
      )}
      {error && <p role="alert" className="note note-danger mt-4">{error}</p>}
      {found !== null && (
        <p role="status" className="note note-success mt-4">
          {t.plural("connect.found", found)} <Link href="/host" className="underline">{t("connect.seeUpcoming")}</Link>
        </p>
      )}
    </section>
  );
}
