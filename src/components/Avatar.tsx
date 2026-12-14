import { UserRound } from "lucide-react";
import { useEffect, useState } from "react";

type AvatarProps = { name: string; source?: string | null; size?: "small" | "medium" };

export const Avatar = ({ name, source, size = "medium" }: AvatarProps) => {
  const [imageFailed, setImageFailed] = useState(false);
  const imageSource = source?.trim();

  useEffect(() => { setImageFailed(false); }, [imageSource]);

  return <div className={`avatar avatar--${size}`} aria-label={name}>
    {imageSource && !imageFailed ? <img src={imageSource} alt="" onError={() => setImageFailed(true)} /> : <UserRound className="avatar__fallback" aria-hidden="true" />}
  </div>;
};
