"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ChevronDown } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";

const ease = [0.22, 1, 0.36, 1] as const;

const aboutLeadOriginal =
  "เพราะทุกจังหวะของดนตรีสดมีเสน่ห์เฉพาะตัว VibeCheck จึงคัดสรรเวทีคอนเสิร์ตชมฟรีมาเชื่อมโยงศิลปินและผู้ฟังให้ใกล้กันยิ่งขึ้น";

function AboutLeadLines({ text }: { text: string }) {
  if (text !== aboutLeadOriginal) return text;

  return (
    <>
      <span className="sm:hidden">
        <span className="max-sm:whitespace-nowrap">เพราะทุกจังหวะของดนตรีสดมีเสน่ห์เฉพาะตัวในแบบมัน</span>
        <br />
        <span className="max-sm:whitespace-nowrap">VibeCheck จึงคัดสรรเวทีคอนเสิร์ตชมฟรีมีคุณภาพ</span>
        <br />
        <span className="max-sm:whitespace-nowrap">มาเชื่อมโยงศิลปินและผู้ฟังให้ใกล้ชิดกันมากยิ่งขึ้น</span>
      </span>
      <span className="hidden sm:inline">{text}</span>
    </>
  );
}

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
                <p
                  key={paragraph}
                  className={
                    paragraph === aboutLeadOriginal
                      ? "text-balance max-sm:text-justify"
                      : "text-balance"
                  }
                >
                  <AboutLeadLines text={paragraph} />
                </p>
              ))}
            </div>
          ) : null}
        </motion.div>

        {image ? (
          <div className="group relative order-2 min-h-[50svh] overflow-hidden bg-muted lg:absolute lg:inset-y-0 lg:right-0 lg:order-none lg:min-h-0 lg:w-1/2">
            <motion.div className="absolute inset-0" style={reduce ? undefined : { scale }}>
              <Image
                src={image}
                alt=""
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
            </motion.div>
          </div>
        ) : null}

        {highlights.length > 0 ? (
          <ul className="order-3 px-4 pb-10 sm:px-6 lg:order-none lg:mt-8 lg:px-0 lg:pb-0">
            {highlights.map((item, index) => (
              <HighlightItem
                key={`${item.label}-${item.text}`}
                item={item}
                index={index}
                reveal={reveal}
              />
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}

function HighlightItem({
  item,
  index,
  reveal,
}: {
  item: Highlight;
  index: number;
  reveal: {
    initial: boolean | { opacity: number; y: number };
    whileInView: { opacity: number; y: number };
    viewport: { once: boolean; amount: "some" };
    transition: { duration: number; ease: readonly [number, number, number, number] };
  };
}) {
  const [open, setOpen] = useState(index === 0);
  const panelId = `about-highlight-${index}`;

  return (
    <motion.li className="border-b border-[#5B1D48]/15 py-4 last:border-b-0 md:py-5" {...reveal}>
      <button
        type="button"
        className="flex w-full items-center justify-between gap-4 text-left"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((current) => !current)}
      >
        <span className="text-lg font-semibold text-primary md:text-xl">{item.label}</span>
        <ChevronDown
          aria-hidden
          className={`size-5 shrink-0 text-primary transition-transform duration-300 motion-reduce:transition-none ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      {item.text ? (
        <div
          id={panelId}
          role="region"
          aria-hidden={!open}
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
            open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="overflow-hidden">
            <p className="max-w-xl pt-2 text-xl leading-snug font-normal text-balance text-foreground md:text-2xl min-[1440px]:text-[1.75rem]">
              {item.text}
            </p>
          </div>
        </div>
      ) : null}
    </motion.li>
  );
}
