import type { MessageKey } from "@/i18n/messages/en";
import { site } from "./config";
import { capFirst, quoteTitle } from "./quick";
import { renderReceipt } from "./receipt";
import { guidePdfName, renderGuidePdf } from "./guidePdf";
import { dirOf } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { date, money } from "@/i18n/translate";
import { guideItems, translateGuide } from "./guide";
import { paymentReference, paysOnArrival, PHONE_APP_NAMES, type PhoneApp } from "./payMethods";
import { getPayment, getProperty, issuerFor, readUpload, updatePayment, type PaymentRecord } from "./store";
import { bigAmount, button, esc as escape, link as textLink, panel, para, renderEmail, small, steps } from "./emailLayout";

async function send(body: Record<string, unknown>) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
}

/** Once the money is confirmed: receipt and arrival guide to the guest, and a record to the host. */
export async function sendPaidEmails(p: PaymentRecord) {
  await sendGuestEmail(p);
  await sendHostPaidEmail(p);
}

/**
 * The guest's receipt and arrival guide. Only for confirmed payments. The result is kept on the payment,
 * so the host can see whether it went out and send it again. Returns whether it was sent.
 */
export async function sendGuestEmail(p: PaymentRecord): Promise<boolean> {
  if ((p.status !== "paid" && p.status !== "paid_offline") || !p.guestEmail) return false;
  const from = process.env.EMAIL_FROM;
  try {
    if (!process.env.RESEND_API_KEY || !from) throw new Error("RESEND_API_KEY / EMAIL_FROM not set");
    await send(await guestEmail(p, from));
    await updatePayment(p.id, { emailSentAt: new Date().toISOString(), emailSentTo: p.guestEmail, emailFailedAt: undefined });
    return true;
  } catch (err) {
    console.error(`[email] guest receipt and guide failed for ${p.id}`, err);
    await updatePayment(p.id, { emailFailedAt: new Date().toISOString() });
    return false;
  }
}

async function guestEmail(p: PaymentRecord, from: string) {
  const q = p.quote;
  const first = p.guestName.split(/\s+/)[0];
  const issuer = await issuerFor(p);
  const { t, locale } = await getI18n(p.locale ?? "en"); // the guest's language
  const total = money(q.totalCents, q.currency, locale);
  const pdf = Buffer.from(await renderReceipt(p)).toString("base64");
  const property = p.propertyId ? await getProperty(p.propertyId) : null;
  // Host-written guide text is machine-translated for the guest when that's switched on.
  const guide = property?.guide ? await translateGuide(property.guide, locale) : undefined;
  const items = guide ? guideItems(guide, t) : [];
  const d = (iso: string, l: string) => date(iso, l, { day: "numeric", month: "long", year: "numeric" });
  const nl2br = (s: string) => escape(s).replace(/\n/g, "<br>");
  // The guide as a PDF too, so the guest can keep it for an arrival with no signal or Wi-Fi.
  const guidePdf = items.length ? Buffer.from(await renderGuidePdf(p, property!)).toString("base64") : null;
  const guideHtml = items.length
    ? `${panel(`📥 ${escape(t("saveGuide.title"))}`, escape(t("saveGuide.emailNote")), true)}
       <h2 style="margin:28px 0 4px;font-size:18px;font-weight:700;color:#f1f2f4">${escape(t("guest.guideTitle"))}</h2>
       <p style="margin:0 0 14px;font-size:14px;color:#7f838b">${escape(property!.name)}</p>
       ${items.map((i) => panel(`${i.icon} ${escape(i.title)}`, nl2br(i.body), i.highlight)).join("")}
       ${guide!.mapsUrl ? para(textLink(t("guest.openMaps"), guide!.mapsUrl)) : ""}`
    : "";
  return {
      from,
      to: p.guestEmail,
      subject: items.length
        ? t("email.subjectGuide", { property: p.propertyName ?? q.taxName })
        : t("email.subjectReceipt", { number: p.receiptNumber ?? "", tax: capFirst(quoteTitle(q, t)) }),
      html: renderEmail({
        lang: locale,
        dir: dirOf(locale) as "ltr" | "rtl",
        preheader: q.manual ? t("email.thanksQuick", { amount: total, tax: quoteTitle(q, t) }) : t("email.thanks", { amount: total, tax: q.taxName, from: d(q.checkIn, locale), to: d(q.checkOut, locale) }),
        eyebrow: t("email.eyebrowReceipt", { number: p.receiptNumber ?? "" }),
        title: first ? t("email.hi", { name: first }) : t("email.hiAnon"),
        body: `${bigAmount(total, capFirst(quoteTitle(q, t)))}
          ${para(escape(q.manual ? t("email.thanksQuick", { amount: total, tax: quoteTitle(q, t) }) : t("email.thanks", { amount: total, tax: q.taxName, from: d(q.checkIn, locale), to: d(q.checkOut, locale) })))}
          ${guideHtml}
          ${button(t("email.viewOnline"), `${site.baseUrl}/p/${p.id}?lang=${locale}`)}
          ${para(`${escape(t("email.seeYou"))}<br><strong style="color:#f1f2f4">${escape(issuer.name)}</strong>`, "margin-top:24px")}`,
        note: t("email.sentOnBehalf", { company: site.company, host: issuer.name }),
      }),
      attachments: [
        { filename: `receipt-${p.receiptNumber}.pdf`, content: pdf },
        ...(guidePdf ? [{ filename: guidePdfName(property!), content: guidePdf }] : []),
      ],
  };
}

/** Tells the host a payment is confirmed, in the host's language. */
async function sendHostPaidEmail(p: PaymentRecord) {
  const from = process.env.EMAIL_FROM;
  const issuer = await issuerFor(p);
  if (!process.env.RESEND_API_KEY || !from || !issuer.email) {
    console.log(`[email] host notice skipped for ${p.id}`);
    return;
  }
  const q = p.quote;
  const { t: th, locale: hostLocale } = await getI18n(issuer.locale ?? "en");
  const d = (iso: string, l: string) => date(iso, l, { day: "numeric", month: "long", year: "numeric" });
  try {
      const hostTotal = money(q.totalCents, q.currency, hostLocale);
      await send({
        from,
        to: issuer.email,
        subject: th("email.hostSubject", { amount: hostTotal, name: p.guestName || p.guestEmail, date: d(q.checkIn, hostLocale) }),
        html: renderEmail({
          lang: hostLocale,
          eyebrow: th("email.eyebrowPaid"),
          title: th("email.hostSubject", { amount: hostTotal, name: p.guestName || p.guestEmail, date: d(q.checkIn, hostLocale) }),
          preheader: th(q.manual ? "email.hostBodyQuick" : "email.hostBody", { name: p.guestName || p.guestEmail, amount: hostTotal, tax: quoteTitle(q, th), property: p.propertyName ?? "", from: d(q.checkIn, hostLocale), to: d(q.checkOut, hostLocale), nights: th.plural("line.nights", q.nights) }),
          body: `${bigAmount(hostTotal, p.receiptNumber ? th("email.eyebrowReceipt", { number: p.receiptNumber }) : undefined)}
            ${para(escape(
              q.manual
                ? th("email.hostBodyQuick", { name: p.guestName || p.guestEmail, amount: hostTotal, tax: quoteTitle(q, th) })
                : th("email.hostBody", { name: p.guestName, amount: hostTotal, property: p.propertyName ?? "", from: d(q.checkIn, hostLocale), to: d(q.checkOut, hostLocale), nights: th.plural("line.nights", q.nights) }),
            ) + (p.bookingRef ? `<br>${escape(th("receipt.bookingRef", { ref: p.bookingRef }))}` : ""))}
            ${button(th("email.openDashboard"), `${site.baseUrl}/host`)}`,
        }),
      });
  } catch (err) {
    console.error(`[email] host notice failed for ${p.id}`, err);
  }
}

/**
 * "Forgot your password?": email the reset link. Returns false if email isn't set up
 * (the link is then logged on the server so an admin can pass it on).
 */
export async function sendPasswordResetEmail(to: { email: string; name: string; locale?: string }, link: string): Promise<boolean> {
  const from = process.env.EMAIL_FROM;
  if (!process.env.RESEND_API_KEY || !from) {
    console.log(`[email] password reset for ${to.email} not sent (RESEND_API_KEY / EMAIL_FROM not set). Link: ${link}`);
    return false;
  }
  const { t } = await getI18n(to.locale ?? "en");
  try {
    await send({
      from,
      to: to.email,
      subject: t("email.resetSubject", { brand: site.name }),
      html: renderEmail({
        lang: t.locale,
        eyebrow: t("email.eyebrowSecurity"),
        title: t("reset.title"),
        preheader: t("email.resetBody", { brand: site.name }),
        body: `${para(escape(t("email.hi", { name: to.name.split(/\s+/)[0] || "" })))}
          ${para(escape(t("email.resetBody", { brand: site.name })))}
          ${button(t("reset.title"), link)}
          ${small(escape(t("email.resetIgnore")))}`,
      }),
    });
    return true;
  } catch (err) {
    console.error(`[email] password reset for ${to.email} failed`, err);
    return false;
  }
}

/** Opens the dashboard on exactly this payment, ready to confirm. */
const confirmUrl = (p: PaymentRecord) => `${site.baseUrl}/host?q=${paymentReference(p)}#payments`;

/** The guest's proof-of-payment files, as email attachments (max ~20 MB total). */
async function proofAttachments(p: PaymentRecord) {
  const out: { filename: string; content: string }[] = [];
  let total = 0;
  for (const d of p.proofs ?? []) {
    const bytes = await readUpload(p.id, d);
    if (!bytes || total + bytes.length > 20 * 1024 * 1024) continue;
    total += bytes.length;
    out.push({ filename: d.fileName, content: bytes.toString("base64") });
  }
  return out;
}

/** Tells the host a guest says they paid (or will pay cash), so they can check and confirm. */
export async function sendReportedEmail(p: PaymentRecord) {
  const from = process.env.EMAIL_FROM;
  const issuer = await issuerFor(p);
  if (!process.env.RESEND_API_KEY || !from || !issuer.email) {
    console.log(`[email] reported-payment notice skipped for ${p.id}`);
    return;
  }
  const { t } = await getI18n(issuer.locale ?? "en");
  const amount = money(p.quote.totalCents, p.quote.currency, t.locale);
  const name = p.guestName || p.guestEmail;
  const method = !p.paidVia ? "" : p.paidVia in PHONE_APP_NAMES ? PHONE_APP_NAMES[p.paidVia as PhoneApp] : t(`method.${p.paidVia}` as MessageKey);
  const onArrival = paysOnArrival(p.paidVia);
  try {
    await send({
      from,
      to: issuer.email,
      subject: t(onArrival ? "email.reportedCashSubject" : "email.reportedSubject", { name, amount }),
      html: renderEmail({
        lang: t.locale,
        eyebrow: t("email.eyebrowReported"),
        title: t(onArrival ? "email.reportedCashSubject" : "email.reportedSubject", { name, amount }),
        preheader: t(onArrival ? "email.reportedCashBody" : "email.reportedBody", { name, amount, method, ref: paymentReference(p) }),
        body: `${bigAmount(amount, method || undefined)}
          ${para(escape(t(onArrival ? "email.reportedCashBody" : "email.reportedBody", { name, amount, method, ref: paymentReference(p) })))}
          ${p.paidTo ? para(`<strong style="color:#f1f2f4">${escape(t("dash.paidTo", { to: p.paidTo }))}</strong>`) : ""}
          ${p.proofs?.length ? para(`📎 ${escape(t("email.proofAttached", { name, count: String(p.proofs.length) }))}`) : ""}
          ${para(escape(t("dash.confirmSends")))}
          ${button(t("email.checkConfirm"), confirmUrl(p))}`,
      }),
      attachments: await proofAttachments(p),
    });
  } catch (err) {
    console.error(`[email] reported-payment notice failed for ${p.id}`, err);
  }
}


/** First sign-up: a welcome with the three steps to the first payment link. */
export async function sendWelcomeEmail(to: { email: string; name: string; locale?: string }) {
  const from = process.env.EMAIL_FROM;
  if (!process.env.RESEND_API_KEY || !from) {
    console.log(`[email] welcome for ${to.email} skipped (RESEND_API_KEY / EMAIL_FROM not set)`);
    return;
  }
  const { t } = await getI18n(to.locale ?? "en");
  const first = to.name.split(/\s+/)[0] || to.name;
  try {
    await send({
      from,
      to: to.email,
      reply_to: site.supportEmail,
      subject: t("email.welcomeSubject", { brand: site.name, name: first }),
      html: renderEmail({
        lang: t.locale,
        eyebrow: t("email.welcomeEyebrow"),
        title: t("email.welcomeTitle", { name: first }),
        preheader: t("email.welcomeIntro"),
        body: `${para(escape(t("email.welcomeIntro")))}
          ${steps([
            { title: t("email.welcomeStep1Title"), body: t("email.welcomeStep1") },
            { title: t("email.welcomeStep2Title"), body: t("email.welcomeStep2") },
            { title: t("email.welcomeStep3Title"), body: t("email.welcomeStep3") },
          ])}
          ${button(t("email.welcomeCta"), `${site.baseUrl}/host`)}
          ${small(escape(t("email.welcomeHelp", { email: site.supportEmail })))}`,
      }),
    });
  } catch (err) {
    console.error(`[email] welcome for ${to.email} failed`, err);
  }
}

/** Proof of payment added after the guest told the host they paid (e.g. a page left open): send it to the host. */
export async function sendProofEmail(paymentId: string) {
  const from = process.env.EMAIL_FROM;
  const p = await getPayment(paymentId);
  if (!p) return;
  const issuer = await issuerFor(p);
  if (!process.env.RESEND_API_KEY || !from || !issuer.email || !p.proofs?.length) {
    console.log(`[email] proof notice skipped for ${p.id}`);
    return;
  }
  const { t } = await getI18n(issuer.locale ?? "en");
  const amount = money(p.quote.totalCents, p.quote.currency, t.locale);
  const name = p.guestName || p.guestEmail;
  try {
    await send({
      from,
      to: issuer.email,
      subject: t("email.proofSubject", { name, amount }),
      html: renderEmail({
        lang: t.locale,
        eyebrow: t("email.eyebrowReported"),
        title: t("email.proofSubject", { name, amount }),
        preheader: t("email.proofAttached", { name, count: String(p.proofs.length) }),
        body: `${bigAmount(amount, t("pay.reference") + " " + paymentReference(p))}
          ${p.paidTo ? para(`<strong style="color:#f1f2f4">${escape(t("dash.paidTo", { to: p.paidTo }))}</strong>`) : ""}
          ${para(`📎 ${escape(t("email.proofAttached", { name, count: String(p.proofs.length) }))}`)}
          ${para(escape(t("dash.confirmSends")))}
          ${button(t("email.checkConfirm"), confirmUrl(p))}`,
      }),
      attachments: await proofAttachments(p),
    });
  } catch (err) {
    console.error(`[email] proof notice failed for ${p.id}`, err);
  }
}

/** The subscription ended (cancelled and not renewed, or unpaid): the account is closed until they subscribe again. */
export async function sendSubscriptionEndedEmail(to: { email: string; name: string; locale?: string }) {
  const from = process.env.EMAIL_FROM;
  if (!process.env.RESEND_API_KEY || !from) {
    console.log(`[email] subscription-ended for ${to.email} skipped (RESEND_API_KEY / EMAIL_FROM not set)`);
    return;
  }
  const { t } = await getI18n(to.locale ?? "en");
  const first = to.name.split(/\s+/)[0] || to.name;
  try {
    await send({
      from,
      to: to.email,
      reply_to: site.supportEmail,
      subject: t("email.endedSubject", { brand: site.name }),
      html: renderEmail({
        lang: t.locale,
        eyebrow: t("email.endedEyebrow"),
        title: t("gate.endedTitle"),
        preheader: t("email.endedBody"),
        body: `${para(escape(t("email.hi", { name: first })))}
          ${para(escape(t("email.endedBody")))}
          ${button(t("gate.again"), `${site.baseUrl}/subscribe`)}
          ${small(escape(t("email.welcomeHelp", { email: site.supportEmail })))}`,
      }),
    });
  } catch (err) {
    console.error(`[email] subscription-ended for ${to.email} failed`, err);
  }
}

/** A few days before the free trial ends: what happens next, and how to keep the account. */
export async function sendTrialEndingEmail(host: { email: string; name: string; locale?: string; subscription: { currentPeriodEnd?: string; cardOnFile?: boolean } }) {
  const from = process.env.EMAIL_FROM;
  if (!process.env.RESEND_API_KEY || !from) {
    console.log(`[email] trial-ending for ${host.email} skipped (RESEND_API_KEY / EMAIL_FROM not set)`);
    return;
  }
  const { t } = await getI18n(host.locale ?? "en");
  const first = host.name.split(/\s+/)[0] || host.name;
  const when = host.subscription.currentPeriodEnd ? date(host.subscription.currentPeriodEnd, t.locale, { day: "numeric", month: "long", year: "numeric" }) : "";
  const card = !!host.subscription.cardOnFile;
  try {
    await send({
      from,
      to: host.email,
      reply_to: site.supportEmail,
      subject: t("email.trialSubject", { date: when }),
      html: renderEmail({
        lang: t.locale,
        eyebrow: t("email.trialEyebrow"),
        title: t("email.trialSubject", { date: when }),
        preheader: t(card ? "trial.withCard" : "trial.noCard", { date: when }),
        body: `${para(escape(t("email.hi", { name: first })))}
          ${para(escape(t(card ? "email.trialCard" : "email.trialNoCard", { date: when })))}
          ${card ? "" : button(t("trial.addCard"), `${site.baseUrl}/host/account#subscription`)}
          ${small(escape(t("email.welcomeHelp", { email: site.supportEmail })))}`,
      }),
    });
  } catch (err) {
    console.error(`[email] trial-ending for ${host.email} failed`, err);
  }
}
