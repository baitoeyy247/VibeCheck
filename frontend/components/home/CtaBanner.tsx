import Image from "next/image";
import { Reveal } from "@/components/motion/Reveal";
import { Shell } from "@/components/Shell";
import { Link } from "@/i18n/navigation";

function CtaBody({ body }: { body: string }) {
  const phrase = "ทุกงานไม่มีค่าบัตร";
  const at = body.indexOf(phrase);
  if (at <= 0) return body;

  return (
    <>
      {body.slice(0, at)}
      <br className="sm:hidden" />
      <span className="max-sm:whitespace-nowrap">{body.slice(at)}</span>
    </>
  );
}

const buttonClass =
  "inline-flex min-h-12 items-center justify-center rounded-full border border-white bg-white px-6 text-sm font-semibold leading-relaxed tracking-normal text-plum transition-[background-color,color,border-color] duration-300 hover:border-plum hover:bg-plum hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export function CtaBanner({
  title,
  body,
  explore,
  contact,
  image,
}: {
  title: string;
  body: string;
  explore: string;
  contact: string;
  image: string;
}) {
  if (!title && !body) return null;

  return (
    <section className="relative isolate flex min-h-[calc(100svh-3.5rem)] w-full flex-col items-center justify-center overflow-hidden bg-[#1E1B24] py-10 md:min-h-[calc(100svh-4rem)] md:py-12">
      {image ? (
        <Image src={image} alt="" fill sizes="100vw" className="object-cover" />
      ) : null}
      <div aria-hidden className="absolute inset-0 bg-[#1E1B24]/45" />

      <Shell className="relative z-10">
        <Reveal>
          <div className="mx-auto w-full max-w-4xl rounded-none bg-[#F79B94] px-6 py-14 text-center md:px-12 md:py-16">
            {title ? (
              <h2 className="text-[clamp(1.35rem,0.8rem+1.8vw,2.25rem)] leading-relaxed font-bold tracking-normal text-balance text-foreground">
                {title}
              </h2>
            ) : null}
            {body ? (
              <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed tracking-normal text-foreground md:mt-6 md:text-base">
                <CtaBody body={body} />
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
                  <Link href="/contact" className={buttonClass}>
                    {contact}
                  </Link>
                ) : null}
              </div>
            ) : null}
          </div>
        </Reveal>
      </Shell>
    </section>
  );
}
