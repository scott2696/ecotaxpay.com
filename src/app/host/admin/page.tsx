import { notFound } from "next/navigation";
import PageHeader, { PageBody } from "@/components/PageHeader";
import { isAdmin, requireHost } from "@/lib/auth";
import { planText } from "@/lib/ownerAlerts";
import { listHosts, type Host } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Subscribers", robots: { index: false, follow: false } };

// Where each account stands, as Stripe last reported it (webhooks keep it up to date).
type Group = "paying" | "trial" | "failed" | "unfinished" | "ended" | "demo";
const GROUPS: { id: Group; label: string; pill: string; help: string }[] = [
  { id: "paying", label: "Paying", pill: "pill-success", help: "Charged at least once, card working" },
  { id: "trial", label: "Free trial", pill: "pill-info", help: "Card verified by Stripe, first charge when the trial ends" },
  { id: "failed", label: "Payment failed", pill: "pill-danger", help: "Card declined; dashboard locked, Stripe is retrying" },
  { id: "unfinished", label: "Didn't finish", pill: "pill-warning", help: "Signed up but never completed the card step: no access" },
  { id: "ended", label: "Ended", pill: "pill-neutral", help: "Cancelled, or payment never recovered: no access" },
  { id: "demo", label: "Test / demo", pill: "pill-neutral", help: "Simulated (no real Stripe subscription)" },
];

function groupOf(h: Host): Group {
  const s = h.subscription;
  if (s.demo) return "demo";
  if (s.status === "active") return "paying";
  if (s.status === "trialing") return "trial";
  if (s.status === "past_due") return "failed";
  if (s.status === "canceled" || s.status === "unpaid") return "ended";
  return "unfinished"; // none / incomplete
}

const day = (iso?: string) => (iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "–");

/** Owner only (ADMIN_EMAILS): every host account and whether they actually pay. */
export default async function Subscribers() {
  const me = await requireHost();
  if (!isAdmin(me)) notFound();
  const hosts = (await listHosts()).filter((h) => !isAdmin(h));
  const count = (g: Group) => hosts.filter((h) => groupOf(h) === g).length;

  return (
    <PageBody>
      <PageHeader
        title="Subscribers"
        description="Only hosts whose card Stripe has accepted can use the dashboard. A trial starts only after Stripe has checked the card with the bank; a declined charge locks the dashboard until they pay."
      />

      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {GROUPS.map((g) => (
          <div key={g.id} className="panel p-4" title={g.help}>
            <p className="text-sm text-[var(--muted)]">{g.label}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{count(g.id)}</p>
            <p className="mt-1 text-xs leading-snug text-[var(--muted)]">{g.help}</p>
          </div>
        ))}
      </div>

      <div className="panel overflow-x-auto">
        <table className="table-pro min-w-[960px]">
          <thead>
            <tr>
              {["Host", "Signed up", "Came from", "Status", "Plan", "Card", "Next charge / trial ends", "Stripe"].map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {hosts.length === 0 && (
              <tr>
                <td colSpan={8} className="py-8 text-center text-[var(--muted)]">No sign-ups yet.</td>
              </tr>
            )}
            {hosts.map((h) => {
              const g = GROUPS.find((x) => x.id === groupOf(h))!;
              const s = h.subscription;
              return (
                <tr key={h.id}>
                  <td>
                    <div className="font-medium">{h.businessName || h.name}</div>
                    <div className="text-xs text-[var(--muted)]">{h.email}</div>
                  </td>
                  <td className="whitespace-nowrap">{day(h.createdAt)}</td>
                  <td className="text-xs">{h.signupFrom ?? "direct"}</td>
                  <td>
                    <span className={`pill ${g.pill}`}>{g.label}</span>
                    {s.cancelAtPeriodEnd && <div className="mt-1 text-xs text-[var(--muted)]">Cancelling at period end</div>}
                  </td>
                  <td className="whitespace-nowrap text-xs">{planText(h) || "–"}</td>
                  <td>{s.cardOnFile ? "✓" : "–"}</td>
                  <td className="whitespace-nowrap">{g.id === "paying" || g.id === "trial" || g.id === "failed" ? day(s.currentPeriodEnd) : "–"}</td>
                  <td>
                    {s.stripeCustomerId && !s.demo ? (
                      <a href={`https://dashboard.stripe.com/customers/${s.stripeCustomerId}`} target="_blank" rel="noreferrer" className="whitespace-nowrap text-[var(--accent)] underline">
                        Open ↗
                      </a>
                    ) : (
                      "–"
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </PageBody>
  );
}
