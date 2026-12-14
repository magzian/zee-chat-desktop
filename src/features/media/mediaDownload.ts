import { readPrivateMedia } from "./firebaseStorage";

export const downloadMedia = async (url: string, filename: string) => {
  const media = await readPrivateMedia(url);
  const objectUrl = URL.createObjectURL(media);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 0);
};

export const mediaFilename = (url: string, fallback: string) => {
  try { return decodeURIComponent(new URL(url).pathname.split("/").at(-1) || fallback); }
  catch { return fallback; }
};
