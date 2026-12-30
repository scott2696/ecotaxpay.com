// Minimal JSON-file store for the MVP. Works locally and on any server with a disk.
// For Vercel/serverless, swap this module for Postgres (Supabase/Neon). The
// function signatures are the only contract the rest of the app depends on.
import { promises as fs, readFileSync } from "node:fs";
import path from "node:path";
import { customAlphabet } from "nanoid";
import type { Quote } from "./calc";
import type { ExtraLicence } from "./licences";
import type { CustomTax } from "./custom";
import type { DocumentsRequest } from "./documents";

export type DocumentsSetting = "off" | "optional" | "required";

/** Arrival information, shown to the guest only after payment. All fields optional. */
export type Guide = {
  address?: string;
  mapsUrl?: string;
  checkInTime?: string;
  checkOutTime?: string;
  directions?: string;
  access?: string; // keys, lockbox codes, door codes
  wifiName?: string;
  wifiPassword?: string;
  houseRules?: string;
  contact?: string;
  other?: string;
  /** Host's own extra sections, each with a heading (e.g. "Parking", "Rubbish and recycling"). */
  notes?: GuideNote[];
};

export type GuideNote = { title: string; body: string };
export type GuideTextField = Exclude<keyof Guide, "notes">;

export type SubscriptionStatus = "none" | "incomplete" | "active" | "trialing" | "past_due" | "unpaid" | "canceled";

export type Host = {
  id: string;
  email: string; // lower-case, unique
  passwordHash: string;
  name: string;
  locale?: string; // host's interface language (used for their notification emails)
  businessName?: string; // shown as "Issued by" on receipts
  taxId?: string;
  guestContact?: string; // phone or email guests can use to reach the host (shown on the payment page)
  guestPolicy?: string; // cancellation & refund policy shown to guests
  /** Automatic confirmation: the host's own Stripe account notifies us when a guest pays their Payment Link. */
  stripeHook?: { id: string; secret?: string /* encrypted */; connectedAt?: string; lastEventAt?: string; lastResult?: string };
  /** Automatic confirmation, one click: the host's Stripe account linked with "Connect with Stripe" (read access to their payments only; money still goes to them). */
  stripeConnect?: { accountId: string; name?: string; connectedAt: string; lastEventAt?: string; lastResult?: string };
  createdAt: string;
  /** Where the sign-up came from: the ?from= of the sign-up link (e.g. "dest-hosts-barcelona", "partner-<code>"). */
  signupFrom?: string;
  subscription: {
    status: SubscriptionStatus;
    stripeCustomerId?: string;
    stripeSubscriptionId?: string;
    currentPeriodEnd?: string; // ISO date: next charge, or end of access after cancelling
    cancelAtPeriodEnd?: boolean;
    demo?: boolean; // simulated (no Stripe key configured)
    /** What this host pays per period, fixed when they subscribed (e.g. €8 every 3 months). Missing months = monthly. */
    price?: { currency: string; amount: number; months?: number };
    /** Set on the per-property manager plan; missing on the host plans. */
    plan?: "manager";
    /** How many properties the plan covers. Missing = unlimited (accounts opened before the limit existed). */
    propertyLimit?: number;
    /** The 30-day free trial has been used (one per account). */
    trialUsed?: boolean;
    /** Stripe has a card or other payment method on file for the subscription. */
    cardOnFile?: boolean;
  };
  /** How guests pay this host directly (shown on the guest's payment page). Never via the platform. */
  paymentMethods?: PaymentMethods;
  /** Pending "forgot password" link: only a hash of the token is stored. */
  passwordReset?: { tokenHash: string; expires: string };
  /** Guest names the host typed for calendar bookings (iCal feeds never include names), by booking key. */
  bookingNames?: Record<string, string>;
  /**
   * Bookings synced from calendars, kept between syncs (by "<propertyId>|<source>|<uid>"), so they
   * stay even if a feed is briefly unreachable or a booking drops out of a platform's calendar.
   */
  savedStays?: Record<string, SavedStay>;
  /** Connected property management system (see lib/pms). The key and access token are stored encrypted. */
  pms?: { id: string; account: string; secret: string; token: string; tokenExpires: string; connectedAt: string };
  /** Payment links sent to guests by themselves, through the connected system (see autoMessages.ts). */
  autoMessages?: { days: number; lang: string; airbnb?: boolean; /** Send autoText instead of our ready-made message. */ own?: boolean };
  /** The host's own wording for automatic messages, kept when they switch back to ours or switch off. */
  autoText?: string;
  /** What happened with each booking's automatic message, by the same key as savedStays. */
  autoSent?: Record<string, AutoSent>;
  /** Bookings the host removed from the list (by the same key): never shown again. */
  hiddenStays?: string[];
  /** Phones logged in to this account that asked for notifications (see push.ts). */
  devices?: Device[];
  /** Notification types the host switched off in the app. */
  pushOff?: PushKind[];
  /** Last day (YYYY-MM-DD) the "guests arriving soon haven't paid" notification went out. */
  outstandingPushOn?: string;
};

/** "sending" is saved before the message goes out, so a crash can never send it twice. */
export type AutoSent = { state: "sending" | "sent" | "failed" | "price"; at: string; paymentId?: string; tries?: number };

export type PushKind = "reported" | "paid" | "outstanding" | "account";
export type Device = { token: string; platform: "ios" | "android"; addedAt: string };

/**
 * Everything a guest's bank needs for a transfer: SEPA (EUR in Europe) only needs holder + IBAN, but
 * international (SWIFT) transfers also need the BIC, the bank's name and address, and the account
 * holder's town and country. UK / US accounts without an IBAN use sort code / routing number instead.
 */
export type BankDetails = {
  holder: string;
  holderAddress?: string; // town and country of the account holder (SWIFT)
  accountType?: "iban" | "uk" | "us"; // missing = "iban" (older records)
  iban?: string;
  sortCode?: string; // UK, "12-34-56"
  accountNumber?: string; // UK (8 digits) / US (4–17 digits)
  routingNumber?: string; // US ABA, 9 digits
  bic?: string;
  bankName?: string;
  bankAddress?: string; // town and country of the bank
};

export type CardBrandId = "visa" | "mastercard" | "amex" | "maestro" | "applepay" | "googlepay";

/** Who is staying, as the booking platform counts them (Airbnb: adults are 13+, infants under 2). */
export type Party = { adults: number; children: number; infants: number };

export type SavedStay = {
  propertyId: string;
  source: string;
  uid: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  reservationCode?: string;
  phoneLast4?: string;
  channel?: string;
  guestName?: string;
  party?: Party;
  noChat?: boolean;
  lastSeen: string; // last sync that still listed it
  missing?: boolean; // no longer in the platform's calendar (maybe cancelled)
};

export type PaymentMethods = {
  /** Card payment link from the host's own provider (SumUp, Square, Viva, myPOS, Stripe Payment Link, …). */
  card?: { url: string; provider?: string; brands: CardBrandId[] };
  /** Card machine at check-in. */
  cardOnArrival?: { brands: CardBrandId[] };
  bank?: BankDetails;
  // Phone-number payment apps (international format, digits only).
  bizum?: string; // Spain
  mbway?: string; // Portugal
  satispay?: string; // Italy
  twint?: string; // Switzerland
  wero?: string; // EU (phone or email)
  revolut?: string; // Revtag without "@"
  paypal?: string; // PayPal.Me username
  wise?: string; // https://wise.com/pay/... link
  link?: { label?: string; url: string }; // any other payment link (SumUp, own Stripe link, …)
  cash?: boolean; // pay in cash on arrival
  note?: string; // extra instructions from the host
};

export type PayMethodId =
  | "card" | "bank" | "revolut" | "paypal" | "wise" | "bizum" | "mbway" | "satispay" | "twint" | "wero" | "link" | "cardOnArrival" | "cash";

export type Property = {
  id: string;
  hostId?: string;
  /** A room inside this property (see rooms.ts): not counted by the plan; location, rate and licence follow the property. */
  roomOf?: string;
  name: string;
  regionId: string;
  accommodationTypeId: string;
  documents: DocumentsSetting;
  documentsNote?: string; // legacy free text (before documentsRequest)
  documentsRequest?: DocumentsRequest;
  guide: Guide;
  /** iCal export links, used to list upcoming guests. */
  /** iCal export links by platform id (see platforms.ts): { airbnb: "https://…", vrbo: "https://…", … }. */
  calendars?: Record<string, string | undefined>;
  /** The listing in the host's property management system whose bookings belong to this property. */
  pmsListingId?: string;
  /** Host-defined tax when regionId === "custom" (destination not in the built-in list). */
  customTax?: CustomTax;
  /** Licence / registration number (Malta: MTA licence number, needed for each stay on the eco contribution return). */
  licenceNumber?: string;
  /** More numbers for the same apartment, e.g. Spain: regional licence + Registro Único; Italy: CIN + CIR. */
  extraLicences?: ExtraLicence[];
  createdAt: string;
  updatedAt: string;
};

export type GuestDocument = { id: string; fileName: string; storedAs: string; mimeType: string; size: number; uploadedAt: string };

export type PaymentStatus = "pending" | "paid" | "paid_offline" | "refunded";

export type PaymentRecord = {
  id: string;
  hostId?: string;
  locale?: string; // guest's language (receipt + emails)
  createdAt: string;
  status: PaymentStatus;
  /** Removed by the host: hidden from the dashboard, totals and exports. An unpaid link stops working; a receipt keeps working. */
  removedAt?: string;
  guestName: string;
  guestEmail: string;
  guestPhone?: string; // digits, international format (for WhatsApp)
  bookingRef?: string;
  /** Booked on Airbnb, which doesn't allow payment links: the host collects on arrival and marks it received. No link is shown to send. */
  platform?: "airbnb";
  /** The guest made this themselves by scanning the apartment's QR card (see lib/arrivalCard.ts). */
  fromCard?: boolean;
  propertyId?: string;
  propertyName?: string;
  /** Set when the property is deleted, so past stays still export with its licence number and rate. */
  deletedProperty?: Pick<Property, "licenceNumber" | "extraLicences" | "accommodationTypeId">;
  documents?: GuestDocument[];
  /** The guest's proof of payment (bank-transfer confirmation, screenshot or PDF), for the host to match. */
  proofs?: GuestDocument[];
  documentsPurgedAt?: string; // ID documents deleted automatically after the retention period
  amountMismatch?: { paidMinor: number; currency: string }; // guest paid a different amount on Stripe
  quote: Quote; // snapshot of the calculation used (replaced only if the host edits the unpaid link)
  /** The host corrected the link before it was paid. */
  editedAt?: string;
  stripeSessionId?: string;
  stripePaymentIntentId?: string;
  paidAt?: string;
  /** How the guest paid the host directly (set when the guest reports it, or the host confirms). */
  paidVia?: PayMethodId;
  /** The host didn't know the party size (e.g. a calendar booking): the guest enters it, and the tax is recalculated. */
  guestsToConfirm?: boolean;
  /** Who is staying according to the booking: a starting point for the guest, who confirms it. */
  bookedParty?: Party;
  /** When the guest entered the number of guests. */
  guestsConfirmedAt?: string;
  /** Nightly price (for percentage-based taxes), kept so the tax can be recalculated. */
  nightlyPriceCents?: number;
  /** The guest said they paid; waiting for the host to confirm the money arrived. */
  reportedPaidAt?: string;
  receiptNumber?: string;
  refundedAt?: string; // the host refunded / cancelled a paid payment
  refundReason?: string;
  creditNoteNumber?: string; // CN-YYYY-NNNNNN, cancels the receipt
  /** Where the guest said the money went (e.g. "Revolut @jane"), as it was when they reported it. */
  paidTo?: string;
  /** Last time the receipt (and arrival guide) was emailed to the guest, and to which address. */
  emailSentAt?: string;
  emailSentTo?: string;
  /** The last email to the guest didn't go out (cleared when one does). */
  emailFailedAt?: string;
  /** Times the host sent the receipt and guide again. */
  resends?: number;
  whatsappSentAt?: string;
};

export type ContactMessage = { id: string; createdAt: string; name: string; email: string; topic: string; message: string; locale: string };

type DB = { payments: PaymentRecord[]; properties?: Property[]; hosts?: Host[]; contactMessages?: ContactMessage[]; receiptCounter: Record<string, number> };

const FILE = path.join(process.cwd(), "data", "db.json");
const newId = customAlphabet("23456789abcdefghjkmnpqrstuvwxyz", 16);

let queue: Promise<unknown> = Promise.resolve();
/** Serialize all writes so concurrent requests can't clobber each other. */
function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn);
  queue = run.catch(() => undefined);
  return run;
}

// Synchronous read on purpose: React's dev tools record the results of async I/O
// in Server Components and would embed the raw file (every guest!) in dev pages.
async function load(): Promise<DB> {
  try {
    return JSON.parse(readFileSync(FILE, "utf8"));
  } catch {
    return { payments: [], receiptCounter: {} };
  }
}

async function save(db: DB) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  const tmp = `${FILE}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2));
  await fs.rename(tmp, FILE);
}

export async function createPayment(
  data: Pick<PaymentRecord, "hostId" | "guestName" | "guestEmail" | "guestPhone" | "bookingRef" | "propertyId" | "propertyName" | "quote" | "guestsToConfirm" | "bookedParty" | "nightlyPriceCents" | "platform" | "fromCard">,
): Promise<PaymentRecord> {
  return withLock(async () => {
    const db = await load();
    const rec: PaymentRecord = { id: newId(), createdAt: new Date().toISOString(), status: "pending", ...data };
    db.payments.push(rec);
    await save(db);
    return rec;
  });
}

export async function getPayment(id: string): Promise<PaymentRecord | null> {
  const db = await load();
  return db.payments.find((p) => p.id === id) ?? null;
}

/** A host's payment links (all of them when hostId is omitted: internal use only). */
/** An unpaid link the host removed: the guest can no longer use it. */
export const linkCancelled = (p: PaymentRecord) => !!p.removedAt && p.status === "pending";

export async function listPayments(hostId?: string): Promise<PaymentRecord[]> {
  const db = await load();
  return db.payments.filter((p) => (!hostId || p.hostId === hostId) && !p.removedAt).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function updatePayment(id: string, patch: Partial<PaymentRecord>): Promise<PaymentRecord | null> {
  return withLock(async () => {
    const db = await load();
    const rec = db.payments.find((p) => p.id === id);
    if (!rec) return null;
    Object.assign(rec, patch);
    await save(db);
    return rec;
  });
}

/**
 * Idempotently mark a payment as paid and assign a gapless receipt number.
 * Returns { record, justPaid } — justPaid is true only the first time.
 */
export async function markPaid(
  id: string,
  extra: Partial<PaymentRecord> & { status?: "paid" | "paid_offline" } = {},
): Promise<{ record: PaymentRecord; justPaid: boolean } | null> {
  return withLock(async () => {
    const db = await load();
    const rec = db.payments.find((p) => p.id === id);
    if (!rec) return null;
    if (rec.status === "paid" || rec.status === "paid_offline") return { record: rec, justPaid: false };
    // Gapless numbering per host and year (each host has their own receipt sequence).
    const year = new Date().getUTCFullYear().toString();
    const key = rec.hostId ? `${rec.hostId}:${year}` : year;
    const next = (db.receiptCounter[key] ?? 0) + 1;
    db.receiptCounter[key] = next;
    Object.assign(rec, {
      status: "paid",
      paidAt: new Date().toISOString(),
      receiptNumber: `${year}-${String(next).padStart(6, "0")}`,
      ...extra,
    });
    await save(db);
    return { record: rec, justPaid: true };
  });
}

/**
 * Refund / cancel a paid payment: status "refunded", with a credit note numbered in its own gapless
 * sequence per host and year (CN-2026-000001). The original receipt stays valid as a record.
 */
export async function refundPayment(id: string, reason: string): Promise<PaymentRecord | null> {
  return withLock(async () => {
    const db = await load();
    const rec = db.payments.find((p) => p.id === id);
    if (!rec || (rec.status !== "paid" && rec.status !== "paid_offline")) return null;
    const year = new Date().getUTCFullYear().toString();
    const key = `${rec.hostId ?? "_"}:CN:${year}`;
    const next = (db.receiptCounter[key] ?? 0) + 1;
    db.receiptCounter[key] = next;
    Object.assign(rec, { status: "refunded", refundedAt: new Date().toISOString(), refundReason: reason || undefined, creditNoteNumber: `CN-${year}-${String(next).padStart(6, "0")}` });
    await save(db);
    return rec;
  });
}

// ---------- Properties ----------

export async function listProperties(hostId?: string): Promise<Property[]> {
  const db = await load();
  return (db.properties ?? []).filter((p) => !hostId || p.hostId === hostId).sort((a, b) => a.name.localeCompare(b.name));
}

export async function getProperty(id: string): Promise<Property | null> {
  const db = await load();
  return db.properties?.find((p) => p.id === id) ?? null;
}

/** Delete an apartment (its past payment links and receipts keep the apartment's name). */
export async function deleteProperty(id: string, hostId: string): Promise<boolean> {
  return withLock(async () => {
    const db = await load();
    const before = db.properties?.length ?? 0;
    const gone = db.properties?.find((p) => p.id === id && p.hostId === hostId);
    if (gone) {
      const { licenceNumber, extraLicences, accommodationTypeId } = gone;
      for (const p of db.payments) if (p.propertyId === id) p.deletedProperty = { licenceNumber, extraLicences, accommodationTypeId };
    }
    db.properties = (db.properties ?? []).filter((p) => !(p.id === id && p.hostId === hostId));
    if (db.properties.length === before) return false;
    await save(db);
    return true;
  });
}

/** Rooms always have their property's location, tax rate and licence numbers. */
function syncRooms(all: Property[], changed: Property) {
  const parent = changed.roomOf ? all.find((p) => p.id === changed.roomOf && p.hostId === changed.hostId) : changed;
  if (!parent) return;
  const { regionId, accommodationTypeId, customTax, licenceNumber, extraLicences } = parent;
  const rooms = changed.roomOf ? [changed] : all.filter((p) => p.roomOf === changed.id && p.hostId === changed.hostId);
  for (const room of rooms) Object.assign(room, { regionId, accommodationTypeId, customTax, licenceNumber, extraLicences });
}

export async function saveProperty(
  data: Omit<Property, "id" | "createdAt" | "updatedAt"> & { id?: string },
): Promise<Property> {
  return withLock(async () => {
    const db = await load();
    db.properties ??= [];
    const now = new Date().toISOString();
    const existing = data.id ? db.properties.find((p) => p.id === data.id) : undefined;
    if (existing) {
      Object.assign(existing, data, { updatedAt: now });
      syncRooms(db.properties, existing);
      await save(db);
      return existing;
    }
    const rec: Property = { ...data, id: newId(), createdAt: now, updatedAt: now };
    db.properties.push(rec);
    syncRooms(db.properties, rec);
    await save(db);
    return rec;
  });
}

/**
 * Add several properties in one go. `decide` sees what the host has at that moment, with nothing else
 * able to save in between, and returns what to add.
 */
export async function addProperties(hostId: string, decide: (mine: Property[], newId: () => string) => Property[]): Promise<void> {
  await withLock(async () => {
    const db = await load();
    db.properties ??= [];
    const added = decide(db.properties.filter((p) => p.hostId === hostId), newId);
    if (!added.length) return;
    db.properties.push(...added);
    await save(db);
  });
}

// ---------- Guest documents (ID / passports) ----------
// Files live in data/uploads/<paymentId>/ — never in /public. Only the host can download them.

export const UPLOAD_DIR = path.join(process.cwd(), "data", "uploads");

type FileList_ = "documents" | "proofs";

export async function addDocument(paymentId: string, doc: GuestDocument, bytes: Buffer, maxDocs: number, list: FileList_ = "documents") {
  return withLock(async () => {
    const db = await load();
    const rec = db.payments.find((p) => p.id === paymentId);
    if (!rec) return null;
    const files = (rec[list] ??= []);
    if (files.length >= maxDocs) throw new Error("LIMIT");
    const dir = path.join(UPLOAD_DIR, paymentId);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, doc.storedAs), bytes);
    files.push(doc);
    await save(db);
    return files;
  });
}

export async function removeDocument(paymentId: string, docId: string, list: FileList_ = "documents") {
  return withLock(async () => {
    const db = await load();
    const rec = db.payments.find((p) => p.id === paymentId);
    const doc = rec?.[list]?.find((d) => d.id === docId);
    if (!rec || !doc) return null;
    rec[list] = rec[list]!.filter((d) => d.id !== docId);
    await fs.rm(path.join(UPLOAD_DIR, paymentId, doc.storedAs), { force: true });
    await save(db);
    return rec[list];
  });
}

/** Read an uploaded file (ID document or payment proof) of a payment. */
export async function readUpload(paymentId: string, doc: GuestDocument): Promise<Buffer | null> {
  return fs.readFile(path.join(UPLOAD_DIR, paymentId, doc.storedAs)).catch(() => null);
}

export const newDocId = () => newId();

/** Days after check-out that guest ID documents are kept before automatic deletion (data minimisation). */
export const DOCUMENT_RETENTION_DAYS = Math.max(1, Number(process.env.DOCUMENT_RETENTION_DAYS) || 30);

/**
 * Delete guest ID documents older than the retention period (counted from check-out; quick links from
 * the day they were created). Returns how many files were deleted.
 */
export async function purgeExpiredDocuments(now = new Date()): Promise<number> {
  const cutoff = new Date(now.getTime() - DOCUMENT_RETENTION_DAYS * 86400000).toISOString().slice(0, 10);
  return withLock(async () => {
    const db = await load();
    let deleted = 0;
    for (const rec of db.payments) {
      if (!rec.documents?.length && !rec.proofs?.length) continue;
      const end = (rec.quote.manual ? rec.createdAt : rec.quote.checkOut || rec.createdAt).slice(0, 10);
      if (end >= cutoff) continue;
      await fs.rm(path.join(UPLOAD_DIR, rec.id), { recursive: true, force: true });
      deleted += (rec.documents?.length ?? 0) + (rec.proofs?.length ?? 0);
      rec.documents = [];
      rec.proofs = [];
      rec.documentsPurgedAt = now.toISOString();
    }
    if (deleted) await save(db);
    return deleted;
  });
}

// ---------- Hosts (accounts) ----------

export async function getHost(id: string): Promise<Host | null> {
  const db = await load();
  return db.hosts?.find((h) => h.id === id) ?? null;
}

export async function getHostByEmail(email: string): Promise<Host | null> {
  const db = await load();
  return db.hosts?.find((h) => h.email === email.trim().toLowerCase()) ?? null;
}

/** Paying subscribers right now (for the owner's alerts). */
export async function countSubscribers(): Promise<number> {
  const db = await load();
  return (db.hosts ?? []).filter((h) => !h.subscription.demo && ["active", "trialing"].includes(h.subscription.status)).length;
}

/** Every host account, newest first (owner's subscriber list). */
export async function listHosts(): Promise<Host[]> {
  const db = await load();
  return [...(db.hosts ?? [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getHostBy(match: (h: Host) => boolean): Promise<Host | null> {
  const db = await load();
  return db.hosts?.find(match) ?? null;
}

/**
 * Create an account. The very first account also takes ownership of anything created
 * before accounts existed (apartments, payment links, receipt numbering).
 */
export async function createHost(data: Pick<Host, "email" | "passwordHash" | "name" | "locale" | "signupFrom">): Promise<Host | "exists"> {
  return withLock(async () => {
    const db = await load();
    db.hosts ??= [];
    const email = data.email.trim().toLowerCase();
    if (db.hosts.some((h) => h.email === email)) return "exists";
    const host: Host = { ...data, email, id: newId(), createdAt: new Date().toISOString(), subscription: { status: "none" } };
    if (db.hosts.length === 0) {
      for (const p of db.properties ?? []) p.hostId ??= host.id;
      for (const p of db.payments) p.hostId ??= host.id;
      for (const [k, v] of Object.entries(db.receiptCounter)) if (/^\d{4}$/.test(k)) db.receiptCounter[`${host.id}:${k}`] = v;
    }
    db.hosts.push(host);
    await save(db);
    return host;
  });
}

export async function updateHost(id: string, patch: Partial<Omit<Host, "subscription">> & { subscription?: Partial<Host["subscription"]> }) {
  return withLock(async () => {
    const db = await load();
    const host = db.hosts?.find((h) => h.id === id);
    if (!host) return null;
    const { subscription, ...rest } = patch;
    Object.assign(host, rest);
    if (subscription) host.subscription = { ...host.subscription, ...subscription };
    await save(db);
    return host;
  });
}

/** Who issues a payment's receipt: the host's business name (or name), falling back to the env defaults. */
export async function issuerFor(p: Pick<PaymentRecord, "hostId">): Promise<{ name: string; taxId?: string; email?: string; locale?: string }> {
  const host = p.hostId ? await getHost(p.hostId) : null;
  return {
    name: host?.businessName || host?.name || process.env.HOST_LEGAL_NAME || "Your host",
    taxId: host?.taxId || process.env.HOST_TAX_ID || undefined,
    email: host?.email || process.env.HOST_NOTIFY_EMAIL || undefined,
    locale: host?.locale,
  };
}

// ---------- Contact form ----------

export async function saveContactMessage(m: Omit<ContactMessage, "id" | "createdAt">): Promise<ContactMessage> {
  return withLock(async () => {
    const db = await load();
    db.contactMessages ??= [];
    const rec: ContactMessage = { ...m, id: newId(), createdAt: new Date().toISOString() };
    db.contactMessages.push(rec);
    await save(db);
    return rec;
  });
}
