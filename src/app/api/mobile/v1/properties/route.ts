import { propertyLimit } from "@/lib/auth";
import { propertyView, withHost } from "@/lib/mobile";
import { inOrder, ownProperties } from "@/lib/rooms";
import { listProperties } from "@/lib/store";

// Saving a property uses the website's own address (POST /api/host/properties).
export async function GET() {
  return withHost(async ({ host, t }) => {
    const all = await listProperties(host.id);
    return { properties: inOrder(all).map((p) => propertyView(p, all, t)), used: ownProperties(all).length, limit: propertyLimit(host) };
  });
}
