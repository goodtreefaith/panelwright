"use client";

import { useLayoutEffect, useRef, useState } from "react";

/**
 * Scales a preview down (never up) so more of it fits the card stage. Taller
 * components still crop at the bottom, but the top — where the title and the
 * focal number live — is always visible.
 */
export function FitStage({
  children,
  fitHeight = true,
}: {
  children: React.ReactNode;
  /** Also shrink (down to 0.86) to fit the stage height. Off: width only. */
  fitHeight?: boolean;
}) {
  const outer = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    const stage = outer.current?.parentElement;
    if (!el || !stage) return;
    const measure = () => {
      const cs = getComputedStyle(stage);
      const availW = stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const availH = stage.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      const w = el.offsetWidth || 1;
      const h = el.offsetHeight || 1;
      setScale(Math.min(1, availW / w, fitHeight ? Math.max(0.86, availH / h) : 1));
      setSize({ w, h });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    ro.observe(stage);
    return () => ro.disconnect();
  }, [fitHeight]);

  return (
    // The outer box takes the scaled size so the stage never scrolls sideways.
    <div
      ref={outer}
      className="fit"
      style={scale < 1 && size ? { width: size.w * scale, height: size.h * scale } : undefined}
    >
      <div
        ref={ref}
        style={{
          width: "max-content",
          transform: scale < 1 ? `scale(${scale})` : undefined,
          transformOrigin: "top left",
        }}
      >
        {children}
      </div>
    </div>
  );
}
