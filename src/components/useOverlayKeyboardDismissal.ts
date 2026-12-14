import { useEffect } from "react";
import type { RefObject } from "react";

export const useOverlayKeyboardDismissal = (onDismiss: () => void, initialFocus?: RefObject<HTMLElement | null>) => {
  useEffect(() => {
    const focusFrame = requestAnimationFrame(() => initialFocus?.current?.focus());
    const dismissOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      onDismiss();
    };
    window.addEventListener("keydown", dismissOnEscape);
    return () => {
      cancelAnimationFrame(focusFrame);
      window.removeEventListener("keydown", dismissOnEscape);
    };
  }, [initialFocus, onDismiss]);
};
