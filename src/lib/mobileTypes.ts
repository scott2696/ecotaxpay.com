// The contract between the server and the phone app: types only, so the app can import them without
// pulling in any server code. src/lib/mobile.ts builds these.
import type { Quote } from "./calc";
import type { CustomTax } from "./custom";
import type { DocumentsRequest } from "./documents";
import type { ExtraLicence } from "./licences";
import type { PaymentGroup } from "./paymentFilter";
import type { DocumentsSetting, Guide, PaymentStatus, PayMethodId, PushKind, SubscriptionStatus } from "./store";

export type FileView = { id: string; fileName: string; mimeType: string; size: number };

export type PaymentView = {
  id: string; group: PaymentGroup; status: PaymentStatus; createdAt: string;
  guestName: string; guestEmail: string; guestPhone?: string; bookingRef?: string;
  propertyId?: string; propertyName?: string;
  quote: Quote; guestsToConfirm?: boolean; nightlyPriceCents?: number;
  reference: string; paidVia?: PayMethodId; paidTo?: string; reportedPaidAt?: string; paidAt?: string;
  receiptNumber?: string; refundedAt?: string; refundReason?: string; creditNoteNumber?: string;
  emailSentAt?: string; emailSentTo?: string; emailFailedAt?: string;
  amountMismatch?: { paidMinor: number; currency: string };
  proofs: FileView[]; documents: FileView[];
};
export type PaymentDetail = PaymentView & { hasGuide: boolean; remindText: string; remindSubject: string; resendText: string };

export type PropertyView = {
  id: string; name: string; roomOf?: string; regionId: string; accommodationTypeId: string; customTax?: CustomTax;
  documents: DocumentsSetting; documentsRequest?: DocumentsRequest; guide: Guide; guideCount: number;
  licenceNumber?: string; extraLicences?: ExtraLicence[]; calendars: Record<string, string>;
  /** The tax, worked out on the server, so a rate change reaches every phone without an app update. */
  info: null | {
    flag: string; place: string; country: string; own: boolean; accLabel: string; taxName: string;
    basis: "person_night" | "unit_night" | "percent"; currency: string; minTaxableAge?: number; rate: string; cap: string | null;
    /** A change already scheduled for this type (e.g. Malta, 1 January 2027). */
    next?: { from: string; rate: string; cap: string | null };
  };
};

export type StayView = {
  key: string; bookingKey: string; name?: string; propertyId: string; propertyName: string; source: string;
  checkIn: string; checkOut: string; nights: number; reservationCode?: string; phoneLast4?: string; missing?: boolean; link?: PaymentView;
};

export type HostView = {
  id: string; email: string; name: string; businessName?: string; taxId?: string; guestContact?: string; guestPolicy?: string;
  pushOff: PushKind[];
  plan: {
    active: boolean; admin: boolean; status: SubscriptionStatus; manager: boolean; price?: string; months: number;
    periodEnd?: string; cancelling: boolean; cardOnFile: boolean; limit: number | null;
  };
};
