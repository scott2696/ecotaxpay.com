// Receipts, guest documents and exports: downloaded with the host's login, then opened with the phone's
// own viewer or share sheet. The copies are deleted the next time the app starts and on logging out.
import * as DocumentPicker from "expo-document-picker";
import { Directory, File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { API_URL, ApiError, authHeaders } from "./api";

const folder = () => new Directory(Paths.cache, "files");
export function clearFiles() {
  try {
    const dir = folder();
    if (dir.exists) dir.delete();
  } catch {}
}

const safe = (name: string) => name.replace(/[\\/:*?"<>|\s%#]+/g, "-").slice(-80) || "file";

export async function openFile(path: string, name: string, mimeType: string, how: "view" | "share" = "view") {
  const dir = folder();
  if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
  let file: File;
  try {
    file = await File.downloadFileAsync(`${API_URL}${path}`, new File(dir, safe(name)), { headers: authHeaders(), idempotent: true });
  } catch {
    throw new ApiError("offline", "offline");
  }
  if (how === "view" && (await File.canPreview(file, { mimeType }).catch(() => false))) return void (await File.preview(file, { mimeType }));
  await Sharing.shareAsync(file.uri, { mimeType });
}

/** Choose a file on the phone to send (bank statement, property list). null = cancelled. */
export async function pickFile(types: string[]): Promise<{ name: string; part: Blob } | null> {
  const res = await DocumentPicker.getDocumentAsync({ type: types, copyToCacheDirectory: true });
  const asset = res.assets?.[0];
  if (res.canceled || !asset) return null;
  // Expo's File can be sent in a form like a browser's.
  return { name: asset.name, part: new File(asset.uri) as unknown as Blob };
}
