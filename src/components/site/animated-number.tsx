"use client";

import { useEffect, useRef } from "react";
import { useInView, useMotionValue, useSpring } from "framer-motion";
import { formatRupiah } from "@/lib/format";

/** Angka rupiah yang menghitung naik saat pertama terlihat. */
export function AnimatedRupiah({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const motionValue = useMotionValue(0);
  const spring = useSpring(motionValue, { damping: 45, stiffness: 90 });
  const inView = useInView(ref, { once: true, margin: "-40px" });

  useEffect(() => {
    if (inView) motionValue.set(Number(value || 0));
  }, [inView, value, motionValue]);

  useEffect(
    () =>
      spring.on("change", (v) => {
        if (ref.current) ref.current.textContent = formatRupiah(v);
      }),
    [spring],
  );

  return <span ref={ref} className="tabular-nums">{formatRupiah(0)}</span>;
}

/** Angka bulat sederhana yang menghitung naik. */
export function AnimatedCount({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const motionValue = useMotionValue(0);
  const spring = useSpring(motionValue, { damping: 45, stiffness: 90 });
  const inView = useInView(ref, { once: true, margin: "-40px" });

  useEffect(() => {
    if (inView) motionValue.set(Number(value || 0));
  }, [inView, value, motionValue]);

  useEffect(
    () =>
      spring.on("change", (v) => {
        if (ref.current)
          ref.current.textContent = new Intl.NumberFormat("id-ID").format(
            Math.round(v),
          );
      }),
    [spring],
  );

  return <span ref={ref} className="tabular-nums">0</span>;
}
