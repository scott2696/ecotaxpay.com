import { router } from "expo-router";
import { useState } from "react";
import { useI18n } from "~/i18n";
import { api } from "~/lib/api";
import { pickFile } from "~/lib/files";
import { refreshAll } from "~/lib/query";
import { Btn, buzz, Card, Check, Muted, Note, Screen, Txt, useErrorText } from "~/ui";

type Match = { id: string; guest: string; reference: string; amountCents: number; currency: string; line: string; kind: "ok" | "amount" };
type Result = { lines: number; waiting: number; matches: Match[] };
/** The bank's CSV file, read once by the server to find guests' references. Nothing is confirmed until the host ticks and confirms. */
export default function Statement() {
  const { t, money } = useI18n();
  const errorText = useErrorText();
  const [result, setResult] = useState<Result | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [done, setDone] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const run = async (fn: () => Promise<unknown>) => {
    if (busy) return;
    setBusy(true);
    setError("");
    try { await fn(); } catch (e) { buzz("bad"); setError(errorText(e)); }
    setBusy(false);
  };
  const upload = () => run(async () => {
    const f = await pickFile(["text/csv", "text/comma-separated-values", "text/plain", "text/tab-separated-values", "application/vnd.ms-excel"]);
    if (!f) return;
    const form = new FormData();
    form.append("file", f.part, f.name);
    const res = await api<Result>("/api/host/statement", { method: "POST", form });
    setResult(res);
    setPicked(res.matches.filter((x) => x.kind === "ok").map((x) => x.id));
  });
  const confirm = () => run(async () => {
    const res = await api<{ confirmed: number }>("/api/host/statement/confirm", { method: "POST", body: { ids: picked } });
    buzz("good");
    setDone(res.confirmed);
    void refreshAll();
  });
  if (done !== null) return <Screen footer={<Btn full label={t("common.close")} onPress={() => router.back()} />}><Note tone="good">{`${t.plural("statement.confirmedN", done)}. ${t("statement.receiptsSent")}`}</Note></Screen>;
  const ok = result?.matches.filter((x) => x.kind === "ok") ?? [];
  const off = result?.matches.filter((x) => x.kind === "amount") ?? [];
  return (
    <Screen
      footer={
        <>
          {!!error && <Note tone="bad">{error}</Note>}
          {ok.length > 0 && <Btn full icon="check" testID="confirm" label={t.plural("statement.confirmN", picked.length)} disabled={!picked.length} busy={busy} onPress={confirm} />}
          <Btn full kind={ok.length ? "secondary" : "primary"} icon="upload" testID="upload" label={t(result ? "statement.another" : "statement.choose")} busy={busy && !ok.length} disabled={busy} onPress={upload} />
        </>
      }
    >
      <Muted>{t("statement.intro")}</Muted>
      {!result && <Card style={{ gap: 11 }}>{([1, 2, 3] as const).map((n) => <Txt key={n} size="small">{n}. {t(`statement.step${n}`)}</Txt>)}</Card>}
      {result && <Muted>{t("statement.scanned", { lines: String(result.lines), waiting: String(result.waiting) })}</Muted>}
      {result && !ok.length && !off.length && <Note>{t("statement.none")}</Note>}
      {ok.length > 0 && <Txt weight="semi">{t.plural("statement.foundN", ok.length)}</Txt>}
      {ok.map((x) => <Check key={x.id} on={picked.includes(x.id)} label={`${x.guest} · ${money(x.amountCents, x.currency)}`} sub={`${x.reference}\n${x.line}`} onPress={() => setPicked(picked.includes(x.id) ? picked.filter((i) => i !== x.id) : [...picked, x.id])} />)}
      {off.length > 0 && <Txt weight="semi">{t.plural("statement.mismatchN", off.length)}</Txt>}
      {off.map((x) => <Note key={x.id} tone="warn">{`${x.guest} · ${x.reference}\n${t("statement.expected", { amount: money(x.amountCents, x.currency) })}\n${x.line}\n${t("statement.mismatchHint")}`}</Note>)}
      <Note icon="lock">{t("statement.privacy")}</Note>
    </Screen>
  );
}
