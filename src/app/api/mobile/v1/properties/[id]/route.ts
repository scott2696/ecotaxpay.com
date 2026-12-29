import { deleteOwnProperty } from "@/lib/hostOps";
import { failed, withHost } from "@/lib/mobile";

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return withHost(async ({ host, t }) => {
    const res = await deleteOwnProperty(host, id);
    return res === "ok" ? { ok: true } : res === "hasRooms" ? failed(t("props.hasRooms"), 409) : failed(t("err.unknownApartment"), 404);
  });
}
