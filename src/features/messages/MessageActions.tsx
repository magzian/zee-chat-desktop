import { CheckSquare, Copy, CornerUpLeft, Forward, MoreHorizontal, Pin, Star, Trash2 } from "lucide-react";
import { useState } from "react";
import type { Message } from "./messageContracts";

type MessageActionsProps = { message: Message; isOwn: boolean; onReply: () => void; onForward: () => void; onSelect: () => void; onToggleStar: () => void; onTogglePin: () => void; onDeleteForMe: () => void; onDeleteForEveryone: () => void };

export const MessageActions = ({ message, isOwn, onReply, onForward, onSelect, onToggleStar, onTogglePin, onDeleteForMe, onDeleteForEveryone }: MessageActionsProps) => {
  const [open, setOpen] = useState(false);
  const copy = async () => { await navigator.clipboard.writeText(message.message_content); setOpen(false); };
  return <div className="message-actions"><button className="message-actions__trigger" aria-label="Message actions" onClick={() => setOpen(!open)}><MoreHorizontal size={16} /></button>{open ? <div className="message-actions__menu" role="menu"><button onClick={() => { onSelect(); setOpen(false); }}><CheckSquare size={15} /> Select</button><button onClick={() => { onReply(); setOpen(false); }}><CornerUpLeft size={15} /> Reply</button><button onClick={copy}><Copy size={15} /> Copy</button><button onClick={() => { onForward(); setOpen(false); }}><Forward size={15} /> Forward</button><button onClick={() => { onToggleStar(); setOpen(false); }}><Star size={15} fill={message.starred ? "currentColor" : "none"} /> {message.starred ? "Remove from saved" : "Save message"}</button><button onClick={() => { onTogglePin(); setOpen(false); }}><Pin size={15} fill={message.pinned ? "currentColor" : "none"} /> {message.pinned ? "Unpin message" : "Pin message"}</button><button onClick={() => { onDeleteForMe(); setOpen(false); }}><Trash2 size={15} /> Delete for me</button>{isOwn ? <button className="danger" onClick={() => { onDeleteForEveryone(); setOpen(false); }}><Trash2 size={15} /> Delete for everyone</button> : null}</div> : null}</div>;
};
