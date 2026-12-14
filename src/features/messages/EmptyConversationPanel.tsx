import { MessageCircle, Plus, UsersRound } from "lucide-react";

type EmptyConversationPanelProps = {
  canPreview: boolean;
  userName: string;
  onBrowseContacts: () => void;
  onCreateGroup: () => void;
  onOpenPreview: () => void;
};

export const EmptyConversationPanel = ({ canPreview, userName, onBrowseContacts, onCreateGroup, onOpenPreview }: EmptyConversationPanelProps) => (
  <section className="conversation-empty" aria-labelledby="empty-conversation-title">
    <div className="conversation-empty__mark"><MessageCircle size={36} /></div>
    <p className="eyebrow">Your messages</p>
    <h2 id="empty-conversation-title">Start a conversation</h2>
    <p>Choose a chat from the list, or create a new conversation to get started.</p>
    <div className="conversation-empty__actions">
      <button className="primary-button" onClick={onBrowseContacts}><Plus size={17} /> New chat</button>
      <button className="secondary-button" onClick={onCreateGroup}><UsersRound size={17} /> New group</button>
    </div>
    {canPreview ? <button className="preview-button" onClick={onOpenPreview}>Preview conversation layout <span>Development only</span></button> : null}
    <div className="user-summary"><span>{userName}</span><span>Ready to chat</span></div>
  </section>
);
