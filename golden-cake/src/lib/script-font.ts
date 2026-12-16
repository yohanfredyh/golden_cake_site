import { Great_Vibes } from "next/font/google";

/** Police calligraphique des aperçus de toppers (chargée seulement sur les pages qui l'utilisent). */
export const scriptFont = Great_Vibes({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-script",
  display: "swap",
});
