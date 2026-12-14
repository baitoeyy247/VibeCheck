import Image from "next/image";
import { Reveal } from "@/components/motion/Reveal";
import { Link } from "@/i18n/navigation";

const buttonClass =
  "inline-flex min-h-12 items-center justify-center rounded-full border border-white bg-white px-6 text-sm font-semibold text-plum transition-[background-color,color,border-color] duration-300 hover:border-plum hover:bg-plum hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export function CtaBanner({
  title,
  body,
  explore,
  contact,
  image,
  contactHref,
}: {
  title: string;
  body: string;
  explore: string;
  contact: string;
  image: string;
  contactHref: string;
}) {
  if (!title && !body) return null;

  return (
    <section className="relative isolate flex min-h-[calc(100svh-3.5rem)] w-full flex-col items-center justify-center overflow-hidden bg-[#1E1B24] px-4 py-10 md:min-h-[calc(100svh-4rem)] md:px-6 md:py-12 lg:px-8">
      {image ? (
        <Image src={image} alt="" fill sizes="100vw" className="object-cover" />
      ) : null}
      <div aria-hidden className="absolute inset-0 bg-[#1E1B24]/45" />

      <Reveal className="relative z-10 w-full max-w-3xl min-[1440px]:max-w-4xl">
        <div className="rounded-3xl bg-coral px-5 py-8 text-center sm:px-8 sm:py-10 md:px-12 md:py-14">
          {title ? (
            <h2 className="mx-auto w-fit max-w-full rounded-2xl bg-peach px-5 py-3 text-[clamp(1.35rem,0.8rem+1.8vw,2.25rem)] leading-snug font-bold tracking-tight text-balance text-foreground md:px-8 md:py-4">
              {title}
            </h2>
          ) : null}
          {body ? (
            <p className="mx-auto mt-5 max-w-xl text-sm leading-6 text-foreground md:mt-6 md:text-base md:leading-7">
              {body}
            </p>
          ) : null}
          {explore || contact ? (
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:mt-8 sm:flex-row">
              {explore ? (
                <Link href="/events" className={buttonClass}>
                  {explore}
                </Link>
              ) : null}
              {contact ? (
                <a href={contactHref} className={buttonClass}>
                  {contact}
                </a>
              ) : null}
            </div>
          ) : null}
        </div>
      </Reveal>
    </section>
  );
}
