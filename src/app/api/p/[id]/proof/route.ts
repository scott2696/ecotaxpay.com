import { NextResponse } from "next/server";
import path from "node:path";
import { getI18n } from "@/i18n/server";
import { sendProofEmail } from "@/lib/email";
import { addDocument, getPayment, linkCancelled, newDocId, removeDocument } from "@/lib/store";

// Guest attaches proof of payment (bank-transfer confirmation, app screenshot or PDF) so the host
// can match the money quickly. Allowed until the host confirms the payment.
const MAX_BYTES = 10 * 1024 * 1024;
const MAX_FILES = 3;
const TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/heic": ".heic",
  "image/heif": ".heif",
  "application/pdf": ".pdf",
};

const list = (docs: { id: string; fileName: string; size: number }[] = []) => docs.map(({ id, fileName, size }) => ({ id, fileName, size }));

async function open(id: string) {
  const p = await getPayment(id);
  return p && p.status === "pending" && !linkCancelled(p) ? p : null;
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { t } = await getI18n();
  const { id } = await params;
  const p = await open(id);
  if (!p) return NextResponse.json({ error: t("err.docsLocked") }, { status: 400 });
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: t("err.noFile") }, { status: 400 });
  const ext = TYPES[file.type];
  if (!ext) return NextResponse.json({ error: t("err.fileType") }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: t("err.fileSize") }, { status: 400 });
  const docId = newDocId();
  try {
    const proofs = await addDocument(
      id,
      {
        id: docId,
        fileName: path.basename(file.name).slice(0, 120) || `payment-receipt${ext}`,
        storedAs: `proof-${docId}${ext}`,
        mimeType: file.type,
        size: file.size,
        uploadedAt: new Date().toISOString(),
      },
      Buffer.from(await file.arrayBuffer()),
      MAX_FILES,
      "proofs",
    );
    // Already told the host they paid? Send the host the receipt now (otherwise it goes with that email).
    if (p.reportedPaidAt) void sendProofEmail(id);
    return NextResponse.json({ proofs: list(proofs ?? []) });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error && e.message === "LIMIT" ? t("err.fileLimit", { max: MAX_FILES }) : t("docs.uploadFailed") }, { status: 400 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { t } = await getI18n();
  const { id } = await params;
  const p = await open(id);
  if (!p) return NextResponse.json({ error: t("err.docsLocked") }, { status: 400 });
  // Once the host has been told, the receipt stays (the guest can go back and pay again to change it).
  if (p.reportedPaidAt) return NextResponse.json({ error: t("err.docsLocked") }, { status: 400 });
  const proofs = await removeDocument(id, new URL(req.url).searchParams.get("doc") ?? "", "proofs");
  return NextResponse.json({ proofs: list(proofs ?? p.proofs) });
}
