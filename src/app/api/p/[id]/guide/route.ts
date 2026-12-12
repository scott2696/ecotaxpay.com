import { guideItems } from "@/lib/guide";
import { guidePdfName, renderGuidePdf } from "@/lib/guidePdf";
import { getPayment, getProperty } from "@/lib/store";
import { getI18n, getLocale } from "@/i18n/server";

// The arrival guide as a PDF to keep offline. Only after payment, like the guide on the guest page.
// Payment IDs are 16 random chars (~80 bits) and act as the access token.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await getPayment(id);
  const paid = p && (p.status === "paid" || p.status === "paid_offline");
  const property = paid && p.propertyId ? await getProperty(p.propertyId) : null;
  const { t } = await getI18n();
  if (!p || !property || (!guideItems(property.guide, t).length && !property.guide.mapsUrl)) return new Response("Arrival guide not found", { status: 404 });
  const pdf = await renderGuidePdf(p, property, await getLocale());
  return new Response(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${guidePdfName(property)}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
