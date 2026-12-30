import { useEffect } from "react";

// Writes the active page scroller's progress (0..1) to --scroll on <html>.
export default function useScrollVar(resetKey) {
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--scroll", "0");
    const onScroll = (e) => {
      const el = e.target === document ? document.scrollingElement : e.target;
      if (e.target !== document && !el.matches(".cases,.synthesis-view,.login-gate,.app")) return;
      const max = el.scrollHeight - el.clientHeight;
      root.style.setProperty("--scroll", String(max > 0 ? el.scrollTop / max : 0));
    };
    document.addEventListener("scroll", onScroll, true);
    return () => document.removeEventListener("scroll", onScroll, true);
  }, [resetKey]);
}
