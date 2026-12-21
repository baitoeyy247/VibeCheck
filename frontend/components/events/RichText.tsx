import { renderRichText } from "@/lib/richText";

export function RichText({ value }: { value: string }) {
  const html = renderRichText(value);
  if (!html) return null;

  return (
    <div
      className="mx-auto mt-4 max-w-3xl space-y-3 text-center text-base leading-relaxed tracking-normal text-[#1E1B24] md:text-lg max-sm:[&_p]:text-balance [&_a]:font-semibold [&_a]:text-[#AA4465] [&_a]:underline [&_a]:underline-offset-4 [&_h2]:text-[clamp(1.35rem,2vw,1.75rem)] [&_h2]:leading-relaxed [&_h2]:font-bold [&_h2]:tracking-normal [&_h2]:text-[#5B1D48] [&_h3]:text-xl [&_h3]:leading-relaxed [&_h3]:font-bold [&_h3]:tracking-normal [&_h3]:text-[#5B1D48] [&_li]:leading-relaxed [&_li]:tracking-normal [&_ol]:mx-auto [&_ol]:w-fit [&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:pl-5 [&_ol]:text-left [&_p]:leading-relaxed [&_p]:tracking-normal [&_strong]:font-bold [&_ul]:mx-auto [&_ul]:w-fit [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5 [&_ul]:text-left"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
