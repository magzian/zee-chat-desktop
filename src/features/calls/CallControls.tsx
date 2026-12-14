import { Phone, Video } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { startCall } from "./callApi";

export const CallControls = ({ chatId }: { chatId: number }) => {
  const call = useMutation({ mutationFn: (type: "audio" | "video") => startCall(chatId, type) });
  return <div className="call-controls"><button title="Start audio call" aria-label="Start audio call" disabled={call.isPending} onClick={() => call.mutate("audio")}><Phone size={18} /></button><button title="Start video call" aria-label="Start video call" disabled={call.isPending} onClick={() => call.mutate("video")}><Video size={18} /></button>{call.isSuccess ? <span className="call-warning">Ringing sent. Media connection needs backend WebRTC signalling.</span> : null}{call.isError ? <span className="call-warning">Call could not be started.</span> : null}</div>;
};
