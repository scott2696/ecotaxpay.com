// Browser testing only: the same steps with the browser's own tools.
import { ApiError, authHeaders } from "./api";

export function clearFiles() {}

export async function openFile(path: string, name: string, _mimeType: string, _how?: "view" | "share") {
  const res = await fetch(path, { headers: authHeaders(), credentials: "omit" });
  if (!res.ok) throw new ApiError("offline", "offline");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(await res.blob());
  a.download = name;
  a.click();
}

export function pickFile(types: string[]): Promise<{ name: string; part: Blob } | null> {
  return new Promise((done) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = types.join(",");
    input.onchange = () => done(input.files?.[0] ? { name: input.files[0].name, part: input.files[0] } : null);
    input.oncancel = () => done(null);
    input.click();
  });
}
