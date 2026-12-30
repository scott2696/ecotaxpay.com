"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { useT } from "@/i18n/client";
import { apiFetch, errorText } from "@/lib/api";
import { platformName } from "@/lib/platforms";
import { PlatformIcon } from "../BrandIcons";

type SystemId = "hostaway" | "guesty" | "beds24";
/** What each system asks the host to paste. Beds24 gives a single code. */
const SYSTEMS: { id: SystemId; account?: "pms.accountId" | "pms.clientId"; key: "pms.key" | "pms.clientSecret" | "pms.code" }[] = [
  { id: "hostaway", account: "pms.accountId", key: "pms.key" },
  { id: "guesty", account: "pms.clientId", key: "pms.clientSecret" },
  { id: "beds24", key: "pms.code" },
];

type Listing = { id: string; name: string };
type Loaded = { listings: Listing[]; mapping: Record<string, string> };

/** Connect a property management system by key: bookings then arrive with adults and children. */
export default function PmsPanel({ current, properties }: { current?: string; properties: { id: string; name: string }[] }) {
  const t = useT();
  const router = useRouter();
  const [connected, setConnected] = useState(!!current);
  const [systemId, setSystemId] = useState<string | undefined>(current);
  const [account, setAccount] = useState("");
  const [key, setKey] = useState("");
  const [data, setData] = useState<Loaded | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [found, setFound] = useState<number | null>(null);

  useEffect(() => {
    if (!current) return;
    let live = true;
    apiFetch("/api/host/pms")
      .then(async (res) => {
        const d = await res.json();
        if (!res.ok) throw new Error(d.error);
        if (live) setData(d);
      })
      .catch((e) => live && setError(errorText(e, t)));
    return () => {
      live = false;
    };
  }, [current, t]);

  async function send(method: "POST" | "DELETE", body?: unknown) {
    setBusy(true);
    setError(null);
    setFound(null);
    try {
      const res = await apiFetch("/api/host/pms", { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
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

  const system = SYSTEMS.find((s) => s.id === systemId);
  const name = systemId ? platformName(systemId) : "";

  return (
    <section className="panel panel-pad mb-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 max-w-2xl">
          <h2 className="panel-title">{t("pms.title")}</h2>
          <p className="panel-sub">{t("pms.intro")}</p>
        </div>
        {connected && <span className="pill pill-success"><PlatformIcon id={systemId!} size={14} /> {t("pms.connected", { name })}</span>}
      </div>

      {!connected ? (
        <>
          <div role="group" aria-label={t("pms.choose")} className="mt-5 flex flex-wrap gap-2">
            {SYSTEMS.map((s) => (
              <button
                key={s.id}
                id={`system-${s.id}`}
                type="button"
                aria-pressed={s.id === systemId}
                className={`btn btn-secondary scroll-mt-24 ${s.id === systemId ? "ring-2 ring-[var(--accent)]" : ""}`}
                onClick={() => {
                  setSystemId(s.id);
                  setAccount("");
                  setKey("");
                  setError(null);
                }}
              >
                <PlatformIcon id={s.id} size={18} /> {platformName(s.id)}
              </button>
            ))}
          </div>
          {system && (
            <form
              className="mt-5"
              onSubmit={async (e) => {
                e.preventDefault();
                const d = await send("POST", { system: system.id, account: account.trim(), key: key.trim() });
                if (d) {
                  setConnected(true);
                  setKey("");
                  setData(d);
                }
              }}
            >
              <ol className="mb-5 list-decimal space-y-1 ps-5 text-sm text-[var(--muted)]">
                <li>{t(`pms.${system.id}.1`)}</li>
                <li>{t(`pms.${system.id}.2`)}</li>
                <li>{t(`pms.${system.id}.3`)}</li>
              </ol>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {system.account && (
                  <label className="block">
                    <span className="label">{t(system.account)}</span>
                    <input className="input" inputMode={system.id === "hostaway" ? "numeric" : undefined} autoComplete="off" value={account} onChange={(e) => setAccount(e.target.value)} required />
                  </label>
                )}
                <label className="block">
                  <span className="label">{t(system.key)}</span>
                  <input className="input" type="password" autoComplete="off" value={key} onChange={(e) => setKey(e.target.value)} required />
                </label>
              </div>
              <p className="mt-3 flex gap-2 text-xs text-[var(--muted)]">
                <Icon name="info" size={13} className="mt-px shrink-0" /> {t("pms.safe", { name })}
              </p>
              <button disabled={busy} className="btn btn-primary mt-4">{busy ? t("common.wait") : t("pms.connect", { name })}</button>
            </form>
          )}
          <p className="mt-5 text-sm text-[var(--muted)]">{t("pms.other")}</p>
        </>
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
              <p className="mb-3 text-sm font-medium">{t("pms.match", { name })}</p>
              <ul className="space-y-3">
                {properties.map((p) => (
                  <li key={p.id} className="grid grid-cols-1 items-center gap-1.5 sm:grid-cols-2 sm:gap-4">
                    <label htmlFor={`pms-${p.id}`} className="text-sm">{p.name}</label>
                    <select
                      id={`pms-${p.id}`}
                      className="input"
                      value={data.mapping[p.id] ?? ""}
                      onChange={(e) => setData({ ...data, mapping: { ...data.mapping, [p.id]: e.target.value } })}
                    >
                      <option value="">{t("pms.none", { name })}</option>
                      {data.listings.map((l) => (
                        <option key={l.id} value={l.id}>{l.name}</option>
                      ))}
                    </select>
                  </li>
                ))}
              </ul>
              <button disabled={busy} className="btn btn-primary mt-5">{busy ? t("connect.syncing") : t("pms.save")}</button>
            </form>
          )}
          <button
            type="button"
            disabled={busy}
            className="btn btn-quiet btn-sm mt-3"
            onClick={async () => {
              if (await send("DELETE")) {
                setConnected(false);
                setSystemId(undefined);
                setData(null);
                router.refresh();
              }
            }}
          >
            {t("pms.disconnect", { name })}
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
