import { LoaderCircle, MapPin, Paperclip, Send } from "lucide-react";
import { useState } from "react";

type MessageComposerProps = { disabled?: boolean; replyPreview?: string; onCancelReply: () => void; onSend: (text: string) => Promise<void>; onSendAttachment: (file: File) => Promise<void>; onShareLocation: () => void; onTyping: (isTyping: boolean) => void };

const acceptedFiles = "image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.txt";

export const MessageComposer = ({ disabled, replyPreview, onCancelReply, onSend, onSendAttachment, onShareLocation, onTyping }: MessageComposerProps) => {
  const [text, setText] = useState("");
  const [uploadingFileName, setUploadingFileName] = useState<string>();
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const value = text.trim();
    if (!value || disabled) return;
    try {
      await onSend(value);
      setText("");
      onTyping(false);
    } catch {
      // The parent provides a retryable delivery notice. Keep the draft in place.
    }
  };
  const attach = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || disabled) return;
    setUploadingFileName(file.name);
    try {
      await onSendAttachment(file);
    } catch {
      // The parent displays the delivery error; a File cannot safely be retained for retry.
    } finally {
      setUploadingFileName(undefined);
    }
  };
  return <form className="message-composer" onSubmit={submit}>
    {replyPreview ? <div className="reply-preview"><span>Replying to: {replyPreview}</span><button type="button" onClick={onCancelReply}>Cancel</button></div> : null}
    {uploadingFileName ? <div className="attachment-status" aria-live="polite"><LoaderCircle className="spin" size={15} /><span>Sending <strong>{uploadingFileName}</strong></span></div> : null}
    <label className="attachment-button" title="Attach photo, video, audio, or document">
      <Paperclip size={19} aria-hidden="true" />
      <span className="sr-only">Attach a file</span>
      <input type="file" disabled={disabled} accept={acceptedFiles} onChange={(event) => { void attach(event); }} />
    </label>
    <button className="composer-utility-button" type="button" disabled={disabled} title="Share location" aria-label="Share location" onClick={onShareLocation}><MapPin size={18} /></button>
    <label className="sr-only" htmlFor="message-input">Message</label>
    <textarea id="message-input" value={text} disabled={disabled} onChange={(event) => { setText(event.target.value); onTyping(Boolean(event.target.value)); }} onKeyDown={(event) => { if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return; event.preventDefault(); event.currentTarget.form?.requestSubmit(); }} placeholder="Write a message" rows={1} />
    <button className="send-button" type="submit" disabled={disabled || !text.trim()} aria-label="Send message"><Send size={19} /></button>
  </form>;
};
