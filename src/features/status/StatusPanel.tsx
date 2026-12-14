import { ChevronLeft, ChevronRight, CirclePlus, Clock3, Image as ImageIcon, LoaderCircle, Play, X } from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { Avatar } from "../../components/Avatar";
import { useOverlayKeyboardDismissal } from "../../components/useOverlayKeyboardDismissal";
import { getStories, type Story, type StoryOwner, viewStory } from "./statusApi";

type ViewedStory = { owner: StoryOwner; storyId: number };

const ownerName = (owner: StoryOwner) => owner.full_name || owner.user_name || "Story";

const storyTime = (story: Story) => new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date(story.createdAt));

const StoryCard = ({ owner, story, onOpen }: { owner: StoryOwner; story: Story; onOpen: (storyId: number) => void }) => {
  const storyCount = owner.stories?.length ?? 1;
  const media = story.story_type === "video" ? <video src={story.media} muted preload="metadata" /> : <img src={story.media} alt="" loading="lazy" />;
  return <button className="story-card" onClick={() => onOpen(story.story_id)}>{media}<span className="story-card__owner"><Avatar name={ownerName(owner)} source={owner.profile_pic} size="small" /><span><strong>{ownerName(owner)}</strong><small>{storyTime(story)}</small></span></span>{story.story_type === "video" ? <Play className="story-card__play" size={18} /> : null}{storyCount > 1 ? <span className="story-card__count">{storyCount}</span> : null}</button>;
};

const StatusViewer = ({ owner, initialStoryId, onClose }: { owner: StoryOwner; initialStoryId: number; onClose: () => void }) => {
  const stories = owner.stories ?? [];
  const initialIndex = Math.max(0, stories.findIndex((story) => story.story_id === initialStoryId));
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const activeStory = stories[activeIndex];
  const view = useMutation({ mutationFn: (storyId: number) => viewStory(storyId) });
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  useOverlayKeyboardDismissal(onClose, closeButtonRef);
  const move = (nextIndex: number) => {
    const nextStory = stories[nextIndex];
    if (!nextStory) return;
    setActiveIndex(nextIndex);
    view.mutate(nextStory.story_id);
  };
  if (!activeStory) return null;
  return <section className="status-viewer" role="dialog" aria-label={`${ownerName(owner)} status`} aria-modal="true"><div className="status-viewer__backdrop" onClick={onClose} /><div className="status-viewer__content"><header><div><Avatar name={ownerName(owner)} source={owner.profile_pic} size="small" /><span><strong>{ownerName(owner)}</strong><small><Clock3 size={12} /> {storyTime(activeStory)}</small></span></div><button ref={closeButtonRef} aria-label="Close status viewer" onClick={onClose}><X size={19} /></button></header><div className="status-viewer__progress">{stories.map((story, index) => <span className={index <= activeIndex ? "is-active" : ""} key={story.story_id} />)}</div><div className="status-viewer__media">{activeStory.story_type === "video" ? <video src={activeStory.media} controls autoPlay /> : <img src={activeStory.media} alt={activeStory.caption || `${ownerName(owner)} status`} />}{activeStory.caption ? <p>{activeStory.caption}</p> : null}</div>{stories.length > 1 ? <nav aria-label="Status navigation"><button disabled={activeIndex === 0} onClick={() => move(activeIndex - 1)} aria-label="Previous status"><ChevronLeft size={20} /></button><span>{activeIndex + 1} of {stories.length}</span><button disabled={activeIndex === stories.length - 1} onClick={() => move(activeIndex + 1)} aria-label="Next status"><ChevronRight size={20} /></button></nav> : null}</div></section>;
};

export const StatusPanel = () => {
  const stories = useQuery({ queryKey: ["stories"], queryFn: getStories });
  const [viewedStory, setViewedStory] = useState<ViewedStory>();
  const openStory = (owner: StoryOwner, storyId: number) => setViewedStory({ owner, storyId });
  const cards = (owners: StoryOwner[]) => owners.flatMap((owner) => owner.stories?.slice(0, 1).map((story) => <StoryCard key={story.story_id} owner={owner} story={story} onOpen={(storyId) => openStory(owner, storyId)} />) ?? []);
  const recentCards = cards(stories.data?.recent_stories ?? []);
  const viewedCards = cards(stories.data?.viewed_stories ?? []);
  const myOwner: StoryOwner = { user_id: 0, full_name: "You", stories: stories.data?.my_stories ?? [] };

  return <section className="workspace-panel status-panel">
    <header><CirclePlus size={22} /><div><p className="eyebrow">Moments</p><h2>Status</h2><p>See short updates from your contacts before they disappear.</p></div></header>
    {stories.isLoading ? <p className="panel-state"><LoaderCircle className="spin" size={18} /> Loading statuses</p> : null}{stories.isError ? <p className="panel-state panel-state--error">Statuses could not be loaded.</p> : null}
    {!stories.isLoading && !stories.isError ? <div className="status-content"><section><div className="status-section-heading"><div><h3>Your status</h3><p>Your updates are visible to contacts for 24 hours.</p></div></div>{stories.data?.my_stories.length ? <div className="story-grid">{stories.data.my_stories.map((story) => <StoryCard key={story.story_id} owner={myOwner} story={story} onOpen={(storyId) => openStory(myOwner, storyId)} />)}</div> : <div className="status-create-card"><CirclePlus size={25} /><span><strong>Share an update</strong><small>Status upload will be available when the backend media route is ready.</small></span></div>}</section>
      <section><div className="status-section-heading"><div><h3>Recent</h3><p>{recentCards.length ? `${recentCards.length} new updates` : "Updates from your contacts"}</p></div></div>{recentCards.length ? <div className="story-grid">{recentCards}</div> : <div className="status-empty"><ImageIcon size={24} /><strong>No new updates</strong><p>New statuses from your contacts will appear here.</p></div>}</section>
      <section><div className="status-section-heading"><div><h3>Viewed</h3><p>Updates you have already watched.</p></div></div>{viewedCards.length ? <div className="story-grid story-grid--viewed">{viewedCards}</div> : <p className="panel-note">Updates you view will appear here.</p>}</section></div> : null}
    {viewedStory ? <StatusViewer owner={viewedStory.owner} initialStoryId={viewedStory.storyId} onClose={() => setViewedStory(undefined)} /> : null}
  </section>;
};
