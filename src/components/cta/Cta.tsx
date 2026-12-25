import Link from "next/link";
import Icon from "@/components/Icon";
import { appHref, publicHref } from "@/lib/urls";

/**
 * Conversion blocks for content pages. Visuals were generated with Higgsfield (Soul v2) in the
 * site's black-and-silver palette: public/media/cta/{cta-band,key,card,globe}.jpg.
 */

/** Big premium banner: light-streak background, headline, benefits, primary + secondary action. */
export function CtaBand({
  eyebrow, title, body, chips, primary, secondary, note, id, titleAs = "h2",
}: {
  eyebrow?: string; title: string; body: string; chips?: string[];
  primary: { label: string; href: string }; secondary?: { label: string; href: string };
  note?: string; id?: string; titleAs?: "h2" | "p";
}) {
  const T = titleAs;
  return (
    <section id={id} className="cta-band relative isolate my-12 overflow-hidden rounded-[28px] border border-[var(--line-strong)] bg-[#05070f] p-7 sm:p-10">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/media/cta/cta-band.jpg" alt="" aria-hidden loading="lazy" decoding="async" className="absolute inset-0 -z-20 h-full w-full object-cover object-right opacity-80" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#05070f_0%,rgba(5,7,15,0.92)_45%,rgba(5,7,15,0.35)_100%)]" aria-hidden />
      {eyebrow && <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[var(--muted)]">{eyebrow}</p>}
      <T className="text-silver mt-3 max-w-xl text-[clamp(1.6rem,3.4vw,2.35rem)] font-semibold leading-[1.05] tracking-[-0.035em]">{title}</T>
      <p className="mt-4 max-w-lg leading-relaxed text-[var(--ink)]/80">{body}</p>
      {chips && (
        <ul className="mt-5 flex max-w-xl flex-wrap gap-2">
          {chips.map((c) => (
            <li key={c} className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[13px] backdrop-blur">
              <Icon name="check" size={13} /> {c}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-7 flex flex-wrap items-center gap-3">
        <a href={primary.href} className="btn-silver h-12 justify-center px-6 text-[15px] max-sm:w-full">{primary.label} <Icon name="arrowRight" size={16} /></a>
        {secondary && <Link href={secondary.href} className="btn-ghost h-12 justify-center px-6 text-[15px] max-sm:w-full">{secondary.label}</Link>}
      </div>
      {note && <p className="mt-3 text-xs text-[var(--muted)]">{note}</p>}
    </section>
  );
}

/** Slim contextual nudge inside content (e.g. right after a rates table). */
/** One small call to action under the page title of information pages (the big ones sit at the bottom). */
export function TopCta({ text, label, href }: { text: string; label: string; href: string }) {
  return (
    <aside className="mb-10 flex flex-col items-start gap-2 rounded-2xl border border-[var(--line)] bg-white/[0.025] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:rounded-full sm:py-2 sm:ps-5 sm:pe-2">
      <p className="text-[13px] leading-snug text-[var(--ink)]/80 sm:text-sm">{text}</p>
      <a href={href} className="btn-silver h-8 shrink-0 px-3.5 text-[12.5px] sm:h-9 sm:px-4 sm:text-[13px]">{label} <Icon name="arrowRight" size={13} /></a>
    </aside>
  );
}

export function InlineCta({ title, body, label, href }: { title: string; body: string; label: string; href: string }) {
  return (
    <aside className="lit flex flex-col gap-4 rounded-[22px] p-5 sm:flex-row sm:items-center sm:p-6">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[image:var(--silver)] text-[#0a0a0b]" aria-hidden><Icon name="zap" size={18} /></span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold leading-snug">{title}</p>
        <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">{body}</p>
      </div>
      <a href={href} className="btn-silver h-11 shrink-0 justify-center px-5 text-sm">{label} <Icon name="arrowRight" size={15} /></a>
    </aside>
  );
}

/** Three feature cards with product visuals: rates, payment, arrival guide. */
export function FeatureCards({ heading, items }: {
  heading: string;
  items: { img: "globe" | "card" | "key"; title: string; body: string; label: string; href: string }[];
}) {
  return (
    <section className="my-12">
      <h2 className="text-2xl font-semibold tracking-tight">{heading}</h2>
      <ul className="mt-5 grid gap-4 sm:grid-cols-3">
        {items.map((i) => (
          <li key={i.img}>
            <a href={i.href} className="group lit flex h-full flex-col overflow-hidden rounded-[22px] transition-transform duration-300 hover:-translate-y-0.5">
              <span className="relative block aspect-[4/3] overflow-hidden bg-black">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/media/cta/${i.img}.jpg`} alt="" aria-hidden loading="lazy" decoding="async" className="h-full w-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-[1.04]" />
                <span className="absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgba(10,10,11,0.95))]" aria-hidden />
              </span>
              <span className="flex flex-1 flex-col p-5">
                <span className="font-semibold">{i.title}</span>
                <span className="mt-1.5 flex-1 text-sm leading-relaxed text-[var(--muted)]">{i.body}</span>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium">{i.label} <Icon name="arrowRight" size={14} className="transition-transform group-hover:translate-x-0.5" /></span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export const registerHref = (from: string) => appHref(`/register?from=${encodeURIComponent(from)}`);
export const howHref = () => publicHref("/#how");
export const destinationsHref = () => publicHref("/destinations");
