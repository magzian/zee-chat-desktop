import { Download, FileText, MapPin, Volume2 } from "lucide-react";
import { useState } from "react";
import type { Message } from "../messages/messageContracts";
import { downloadMedia, mediaFilename } from "./mediaDownload";
import { useResolvedMediaUrl } from "./useResolvedMediaUrl";

type MediaMessageProps = { message: Message };

const LocationMessage = ({ value }: { value: string }) => {
  const [latitude, longitude] = value.split(",").map((part) => part.trim());
  const mapsUrl = latitude && longitude ? `https://www.google.com/maps?q=${encodeURIComponent(`${latitude},${longitude}`)}` : undefined;
  return <a className="location-message" href={mapsUrl} target="_blank" rel="noreferrer"><MapPin size={20} /><span><strong>Shared location</strong><small>{value}</small></span></a>;
};

export const MediaMessage = ({ message }: MediaMessageProps) => {
  const [imageFailed, setImageFailed] = useState(false);
  const [downloadError, setDownloadError] = useState<string>();
  const media = useResolvedMediaUrl(message.message_content);
  const thumbnail = useResolvedMediaUrl(message.message_thumbnail);
  const download = async () => {
    try {
      await downloadMedia(message.message_content, mediaFilename(message.message_content, `zee-chat-${message.message_id}`), message.message_id);
      setDownloadError(undefined);
    } catch {
      setDownloadError("Download failed. Please try again.");
    }
  };
  const downloadErrorMessage = downloadError ? <p className="media-download-error" role="alert">{downloadError}</p> : null;
  if (message.message_type === "image" || message.message_type === "gif") return imageFailed || media.error ? <><p className="media-fallback">Image unavailable. <button onClick={download}>Download</button></p>{downloadErrorMessage}</> : media.url ? <><figure className="image-message"><img src={media.url} alt="Shared image" loading="lazy" onError={() => setImageFailed(true)} /><button aria-label="Download image" onClick={download}><Download size={16} /></button></figure>{downloadErrorMessage}</> : <p className="media-fallback">Loading image…</p>;
  if (message.message_type === "video") return media.url ? <><div className="video-message"><video controls preload="metadata" poster={thumbnail.url}><source src={media.url} /></video><button onClick={download}><Download size={16} /> Download video</button></div>{downloadErrorMessage}</> : <p className="media-fallback">Loading video…</p>;
  if (message.message_type === "voice") return media.url ? <><div className="audio-message"><Volume2 size={18} /><audio controls preload="metadata"><source src={media.url} /></audio><button aria-label="Download voice message" onClick={download}><Download size={16} /></button></div>{downloadErrorMessage}</> : <p className="media-fallback">Loading voice message…</p>;
  if (message.message_type === "doc") return <><button className="document-message" onClick={download}><FileText size={24} /><span><strong>Document</strong><small>{media.url ? mediaFilename(message.message_content, "Download document") : "Preparing download…"}</small></span><Download size={17} /></button>{downloadErrorMessage}</>;
  if (message.message_type === "location") return <LocationMessage value={message.message_content} />;
  return <p>Unsupported {message.message_type} message</p>;
};
