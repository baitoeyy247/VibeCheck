"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import { useRef } from "react";

export function EventCover({ src }: { src: string }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion() === true;
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["0%", "10%"]);
  const opacity = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1, 0.82]);

  return (
    <section
      ref={ref}
      className="relative isolate h-72 overflow-hidden bg-[#1E1B24] sm:h-80 md:h-96 lg:h-[28rem] min-[1440px]:h-[32rem]"
    >
      <motion.div style={{ y, opacity }} className="absolute inset-x-0 -top-[20%] -bottom-[20%]">
        <Image
          src={src}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
      </motion.div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#5B1D48]/25 via-transparent to-transparent"
      />
    </section>
  );
}
