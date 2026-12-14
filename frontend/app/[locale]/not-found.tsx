import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
  const t = await getTranslations("errors");
  const localeSwitcher = await getTranslations("localeSwitcher");

  return (
    <main className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">{t("notFound")}</h1>
      <Link
        href="/"
        className="font-medium text-primary underline-offset-4 hover:underline"
      >
        {localeSwitcher("home")}
      </Link>
    </main>
  );
}
