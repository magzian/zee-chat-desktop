import { readPrivateMedia } from "./firebaseStorage";
import { httpClient } from "../../api/httpClient";

const triggerDownload = (media: Blob, filename: string) => {
  const objectUrl = URL.createObjectURL(media);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
};

const readAuthorizedChatMedia = async (messageId: number) => {
  const response = await httpClient.post<Blob>("/chat/download-media", { message_id: messageId }, { responseType: "blob" });
  return response.data;
};

export const downloadMedia = async (url: string, filename: string, messageId?: number) => {
  const media = messageId && url.startsWith("gs://")
    ? await readAuthorizedChatMedia(messageId)
    : await readPrivateMedia(url);
  triggerDownload(media, filename);
};

export const mediaFilename = (url: string, fallback: string) => {
  try { return decodeURIComponent(new URL(url).pathname.split("/").at(-1) || fallback); }
  catch { return fallback; }
};
