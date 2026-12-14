"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import { useRef } from "react";

const ease = [0.22, 1, 0.36, 1] as const;

type Highlight = {
  label: string;
  text: string;
};

export function AboutSection({
  title,
  body,
  image,
  highlights,
}: {
  title: string;
  body: string;
  image: string;
  highlights: Highlight[];
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion() === true;
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.04]);

  const paragraphs = body
    .split("\n\n")
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph.length > 0);

  if (!title && paragraphs.length === 0 && highlights.length === 0 && !image) {
    return null;
  }

  const reveal = {
    initial: reduce ? false : { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: "some" as const },
    transition: { duration: reduce ? 0 : 0.55, ease },
  };

  return (
    <section
      ref={sectionRef}
      className="relative grid min-h-[calc(100svh-3.5rem)] w-full bg-gradient-to-b from-[#FFF4EB] to-[#FDE4CE] md:min-h-[calc(100svh-4rem)]"
    >
      <div className="contents lg:flex lg:min-h-[calc(100svh-4rem)] lg:w-1/2 lg:flex-col lg:justify-center lg:justify-self-start lg:px-8 lg:py-16 min-[1440px]:px-12">
        <motion.div
          className="order-1 px-4 pt-10 sm:px-6 md:pt-12 lg:order-none lg:px-0 lg:pt-0"
          {...reveal}
        >
          {title ? (
            <h2 className="max-w-xl text-[clamp(2.25rem,1.1rem+2.6vw,4.25rem)] leading-[1.08] font-semibold tracking-normal text-balance text-foreground">
              {title}
            </h2>
          ) : null}
          {paragraphs.length > 0 ? (
            <div className="mt-5 max-w-xl space-y-4 text-base leading-relaxed tracking-normal text-foreground/80 md:mt-6 md:text-lg">
              {paragraphs.map((paragraph) => (
                <p key={paragraph} className="text-balance">
                  {paragraph}
                </p>
              ))}
            </div>
          ) : null}
        </motion.div>

        {image ? (
          <div className="relative order-2 min-h-[50svh] overflow-hidden bg-muted lg:absolute lg:inset-y-0 lg:right-0 lg:order-none lg:min-h-0 lg:w-1/2">
            <motion.div className="absolute inset-0" style={reduce ? undefined : { scale }}>
              <Image
                src={image}
                alt=""
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </motion.div>
          </div>
        ) : null}

        {highlights.length > 0 ? (
          <ul className="order-3 px-4 pb-10 sm:px-6 lg:order-none lg:mt-8 lg:px-0 lg:pb-0">
            {highlights.map((item) => (
              <motion.li
                key={`${item.label}-${item.text}`}
                className="py-4 md:py-5"
                {...reveal}
              >
                {item.label ? (
                  <p className="text-sm font-semibold text-primary">{item.label}</p>
                ) : null}
                {item.text ? (
                  <p className="mt-2 max-w-xl text-xl leading-snug font-semibold text-balance text-foreground md:text-2xl min-[1440px]:text-[1.75rem]">
                    {item.text}
                  </p>
                ) : null}
              </motion.li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
