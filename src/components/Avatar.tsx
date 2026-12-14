type AvatarProps = { name: string; source?: string | null; size?: "small" | "medium" };

export const Avatar = ({ name, source, size = "medium" }: AvatarProps) => (
  <div className={`avatar avatar--${size}`} aria-label={name}>
    {source ? <img src={source} alt="" /> : <span>{name.trim().charAt(0).toUpperCase()}</span>}
  </div>
);
