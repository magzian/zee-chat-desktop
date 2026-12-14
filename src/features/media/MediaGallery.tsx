import { Download, FileText, Image, Music2, X } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { httpClient } from "../../api/httpClient";
import { downloadMedia, mediaFilename } from "./mediaDownload";
import { useResolvedMediaUrl } from "./useResolvedMediaUrl";
import { useOverlayKeyboardDismissal } from "../../components/useOverlayKeyboardDismissal";

const galleryItemSchema = z.object({ message_id: z.number(), message_type: z.string(), message_content: z.string(), message_thumbnail: z.string().optional(), createdAt: z.string().optional() });
const galleryResponseSchema = z.object({ status: z.boolean(), data: z.object({ Records: z.array(galleryItemSchema) }).or(z.object({ records: z.array(galleryItemSchema) })).nullable() });
type GalleryItemRecord = z.infer<typeof galleryItemSchema>;
type GalleryFilter = "all" | "visual" | "documents" | "audio";

const matchesFilter = (item: GalleryItemRecord, filter: GalleryFilter) => filter === "all" || filter === "visual" && ["image", "gif", "video"].includes(item.message_type) || filter === "documents" && item.message_type === "doc" || filter === "audio" && ["voice", "audio"].includes(item.message_type);
export const MediaGallery = ({ chatId, onClose }: { chatId: number; onClose: () => void }) => {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [filter, setFilter] = useState<GalleryFilter>("all");
  const [downloadError, setDownloadError] = useState<string>();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  useOverlayKeyboardDismissal(onClose, closeButtonRef);
  const gallery = useQuery({ queryKey: ["chat-media", chatId], queryFn: async () => { const response = await httpClient.post("/chat/chat-media", { chat_id: chatId, message_type: "media", page: 1, pageSize: 60 }); const parsed = galleryResponseSchema.parse(response.data); return parsed.data ? ("Records" in parsed.data ? parsed.data.Records : parsed.data.records) : []; } });
  const toggle = (id: number) => setSelectedIds((ids) => ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]);
  const visibleItems = useMemo(() => (gallery.data ?? []).filter((item) => matchesFilter(item, filter)), [filter, gallery.data]);
  const counts = useMemo(() => ({ all: gallery.data?.length ?? 0, visual: gallery.data?.filter((item) => matchesFilter(item, "visual")).length ?? 0, documents: gallery.data?.filter((item) => matchesFilter(item, "documents")).length ?? 0, audio: gallery.data?.filter((item) => matchesFilter(item, "audio")).length ?? 0 }), [gallery.data]);
  const downloadSelection = async () => {
    const selectedItems = gallery.data?.filter((item) => selectedIds.includes(item.message_id)) ?? [];
    const results = await Promise.allSettled(selectedItems.map((item) => downloadMedia(item.message_content, mediaFilename(item.message_content, `media-${item.message_id}`), item.message_id)));
    setDownloadError(results.some((result) => result.status === "rejected") ? "One or more files could not be downloaded. Please try again." : undefined);
  };
  return <aside className="media-gallery" aria-label="Shared media">
    <header><div><p className="eyebrow">Conversation</p><strong>Shared media</strong></div><button ref={closeButtonRef} aria-label="Close media gallery" onClick={onClose}><X size={19} /></button></header>
    <nav className="media-filter-tabs" aria-label="Media type">{(["all", "visual", "documents", "audio"] as GalleryFilter[]).map((item) => <button key={item} className={filter === item ? "is-active" : ""} onClick={() => { setFilter(item); setSelectedIds([]); }}>{item === "visual" ? "Photos" : item === "documents" ? "Files" : item[0].toUpperCase() + item.slice(1)} <span>{counts[item]}</span></button>)}</nav>
    {selectedIds.length ? <button className="bulk-download" onClick={downloadSelection}><Download size={16} /> Download {selectedIds.length}</button> : null}{downloadError ? <p className="form-error" role="alert">{downloadError}</p> : null}{gallery.isLoading ? <p className="panel-state"><span>Loading shared media…</span></p> : null}{gallery.isError ? <p className="form-error">Media could not be loaded.</p> : null}
    {visibleItems.length && filter !== "documents" && filter !== "audio" ? <div className="media-gallery__grid">{visibleItems.map((item) => <GalleryVisualItem key={item.message_id} item={item} selected={selectedIds.includes(item.message_id)} onToggle={toggle} />)}</div> : null}
    {visibleItems.length && (filter === "documents" || filter === "audio") ? <div className="media-gallery__files">{visibleItems.map((item) => <GalleryFileItem key={item.message_id} item={item} selected={selectedIds.includes(item.message_id)} onToggle={toggle} />)}</div> : null}
    {!gallery.isLoading && !visibleItems.length ? <div className="media-gallery__empty">{filter === "documents" ? <FileText size={26} /> : filter === "audio" ? <Music2 size={26} /> : <Image size={26} />}<strong>{filter === "all" ? "No shared media yet" : `No ${filter === "visual" ? "photos" : filter} yet`}</strong><p>Attachments shared in this conversation will appear here.</p></div> : null}
  </aside>;
};

const GalleryVisualItem = ({ item, selected, onToggle }: { item: GalleryItemRecord; selected: boolean; onToggle: (id: number) => void }) => {
  const media = useResolvedMediaUrl(item.message_thumbnail || item.message_content);
  return <button className={selected ? "is-selected" : ""} onClick={() => onToggle(item.message_id)} aria-pressed={selected}>{item.message_type === "video" ? <span className="media-gallery__video">▶</span> : media.url ? <img src={media.url} alt="" loading="lazy" /> : <span aria-label="Loading media">…</span>}</button>;
};

const GalleryFileItem = ({ item, selected, onToggle }: { item: GalleryItemRecord; selected: boolean; onToggle: (id: number) => void }) => <button className={`media-file-item ${selected ? "is-selected" : ""}`} onClick={() => onToggle(item.message_id)} aria-pressed={selected}>{item.message_type === "doc" ? <FileText size={20} /> : <Music2 size={20} />}<span><strong>{mediaFilename(item.message_content, item.message_type === "doc" ? "Document" : "Audio message")}</strong><small>{item.message_type === "doc" ? "Document" : "Audio"}{item.createdAt ? ` · ${new Date(item.createdAt).toLocaleDateString()}` : ""}</small></span><Download size={17} /></button>;
