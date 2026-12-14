import { Noto_Sans_Thai, Outfit } from "next/font/google";

export const fontEn = Outfit({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-family-en",
  display: "swap",
});

export const fontThai = Noto_Sans_Thai({
  subsets: ["latin", "thai"],
  weight: "variable",
  variable: "--font-family-thai",
  display: "swap",
});
