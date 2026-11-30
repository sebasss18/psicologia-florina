"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue } from "framer-motion";

const ease = [0.22, 1, 0.36, 1] as const;
const interactive =
  "a, button, [role='button'], input, textarea, select, label, [data-cursor]";
const textual = "input, textarea, [contenteditable='true']";

export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [typing, setTyping] = useState(false);
  const [pressed, setPressed] = useState(false);

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEnabled(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setEnabled(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);
      const target = e.target as Element | null;
      setHovering(!!target?.closest(interactive));
      setTyping(!!target?.closest(textual));
    };
    const down = () => setPressed(true);
    const up = () => setPressed(false);
    const leave = () => setVisible(false);
    const enter = () => setVisible(true);

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    document.documentElement.addEventListener("mouseleave", leave);
    document.documentElement.addEventListener("mouseenter", enter);

    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      document.documentElement.removeEventListener("mouseleave", leave);
      document.documentElement.removeEventListener("mouseenter", enter);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  const grow = hovering && !typing;
  const scale = pressed ? 0.75 : grow ? 1.8 : 1;
  const opacity = visible ? (grow ? 0.6 : 1) : 0;

  return (
    <>
      <style>{`html, html * { cursor: none !important; }`}</style>

      <motion.div
        aria-hidden
        style={{ x, y }}
        className="pointer-events-none fixed left-0 top-0 z-[9999]"
      >
        <motion.div
          animate={{
            opacity,
            scaleX: typing ? 0.3 : scale,
            scaleY: typing ? 2.2 : scale,
          }}
          transition={{ duration: 0.25, ease }}
          className="-ml-1.5 -mt-1.5 h-3 w-3 rounded-full bg-accent"
        />
      </motion.div>
    </>
  );
}
