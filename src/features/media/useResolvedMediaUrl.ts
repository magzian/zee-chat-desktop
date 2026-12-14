import { useEffect, useState } from "react";
import { resolvePrivateMediaUrl } from "./firebaseStorage";

export const useResolvedMediaUrl = (source?: string) => {
  const [url, setUrl] = useState<string>();
  const [error, setError] = useState<Error>();

  useEffect(() => {
    let active = true;
    setUrl(undefined);
    setError(undefined);
    if (!source) return () => { active = false; };
    void resolvePrivateMediaUrl(source)
      .then((resolved) => { if (active) setUrl(resolved); })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason : new Error("Media could not be loaded.")); });
    return () => { active = false; };
  }, [source]);

  return { url, error };
};
