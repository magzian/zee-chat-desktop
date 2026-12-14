import { ArrowLeft, CheckCheck, FileText, MapPin, MessageCircle, Paperclip, Send } from "lucide-react";
import { useEffect, useRef } from "react";
import { Avatar } from "../../components/Avatar";

type PreviewMessage = {
  body: string;
  direction: "incoming" | "outgoing";
  kind?: "document" | "location";
  meta: string;
  day: string;
};

const previewMessages: PreviewMessage[] = [
  { direction: "incoming", body: "Hey! I have shared the brief and a few notes for the next design pass.", meta: "09:14", day: "Thursday" },
  { direction: "outgoing", body: "Great, thank you. I’ll read it before our afternoon check-in.", meta: "09:16", day: "Thursday" },
  { direction: "incoming", body: "No rush — the main thing is making the first message and attachment flow feel clear.", meta: "09:18", day: "Thursday" },
  { direction: "outgoing", kind: "location", body: "The Riverside workspace\nNairobi, Kenya", meta: "12:40", day: "Thursday" },
  { direction: "incoming", body: "That works. I’ll be there shortly after lunch.", meta: "12:42", day: "Thursday" },
  { direction: "incoming", kind: "document", body: "Conversation-redesign-brief.pdf\n2.4 MB · PDF", meta: "16:05", day: "Yesterday" },
  { direction: "outgoing", body: "I like the direction. The conversation should feel calm, readable, and quick to use.", meta: "16:11", day: "Yesterday" },
  { direction: "incoming", body: "Agreed. We should also make sure long messages never crowd the timestamp or action menu.", meta: "16:14", day: "Yesterday" },
  { direction: "outgoing", body: "I’ll test that at desktop and phone widths before we ship anything.", meta: "16:18", day: "Yesterday" },
  { direction: "incoming", body: "Perfect. I have added a few longer samples so the scroll behavior is easy to review too.", meta: "16:20", day: "Yesterday" },
  { direction: "outgoing", body: "I’m checking the thread from the latest message now. Older messages should remain available above without jumping the feed back down.", meta: "10:23", day: "Today" },
  { direction: "incoming", body: "That’s exactly the behavior we want when someone opens an existing chat.", meta: "10:24", day: "Today" },
  { direction: "outgoing", kind: "location", body: "Design review\nOnline meeting", meta: "10:26", day: "Today" },
  { direction: "incoming", body: "One detail to test: a longer message should still be easy to scan, wrap naturally, and leave room for the message controls without squeezing the words into narrow columns.", meta: "10:28", day: "Today" },
  { direction: "outgoing", body: "Looks good from the latest message. I’ll keep testing the scrolling and composer behavior next.", meta: "10:31", day: "Today" },
];

const PreviewMessageContent = ({ message }: { message: PreviewMessage }) => {
  if (message.kind === "document") return <div className="preview-document"><FileText size={20} /><span>{message.body.split("\n").map((line) => <span key={line}>{line}</span>)}</span></div>;
  if (message.kind === "location") return <div className="preview-location"><MapPin size={19} /><span>{message.body.split("\n").map((line) => <span key={line}>{line}</span>)}</span></div>;
  return <p>{message.body}</p>;
};

export const DevelopmentConversationPreview = ({ onClose, title = "Maya Johnson" }: { onClose: () => void; title?: string }) => {
  const messageHistoryRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const history = messageHistoryRef.current;
      if (history) history.scrollTop = history.scrollHeight;
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  let previousDay = "";
  return <section className="conversation-panel development-preview" aria-label="Development conversation preview">
    <header className="conversation-header">
      <button className="conversation-back-button preview-back-button" aria-label="Exit preview" onClick={onClose}><ArrowLeft size={20} /></button>
      <Avatar name={title} size="small" />
      <div className="conversation-heading"><strong>{title}</strong><span>Private conversation · preview data</span></div>
      <span className="development-preview__badge">Development preview</span>
      <button className="header-action development-preview__close" aria-label="Exit preview" onClick={onClose}><ArrowLeft size={19} /></button>
    </header>
    <div className="message-history" ref={messageHistoryRef}>
      <div className="message-feed">
        {previewMessages.map((message) => {
          const own = message.direction === "outgoing";
          const showDay = message.day !== previousDay;
          previousDay = message.day;
          return <div key={`${message.day}-${message.meta}-${message.body.slice(0, 8)}`}>{showDay ? <p className="message-date">{message.day}</p> : null}<div className={`message-bubble ${own ? "message-bubble--own" : ""}`}><PreviewMessageContent message={message} /><span>{message.meta}{own ? <CheckCheck size={14} aria-label="Seen" /> : null}</span></div></div>;
        })}
      </div>
    </div>
    <p className="development-preview__notice"><MessageCircle size={16} /> Preview only — messages, uploads, and locations are disabled.</p>
    <div className="message-composer message-composer--preview" aria-label="Disabled message composer preview">
      <span className="attachment-button" aria-hidden="true"><Paperclip size={19} /></span>
      <div className="message-composer__placeholder">Write a message</div>
      <span className="send-button" aria-hidden="true"><Send size={19} /></span>
    </div>
  </section>;
};
