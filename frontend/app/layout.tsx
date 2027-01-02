import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
const manrope = localFont({
  src: './fonts/Manrope.ttf',
  weight: '200 800',
  style: 'normal',
  variable: '--font-manrope',
  display: 'swap',
});
const cormorant = localFont({
  src: './fonts/CormorantGaramond.ttf',
  weight: '300 700',
  style: 'normal',
  variable: '--font-cormorant',
  display: 'swap',
});
function publicSiteUrl() {
  const configured = process.env.SITE_URL || (process.env.VERCEL_URL ? "https://" + process.env.VERCEL_URL : "");
  try {
    const url = new URL(configured || "http://localhost:3000");
    if (url.protocol === "https:" || url.protocol === "http:") return new URL(url.origin);
  } catch {}
  return new URL("http://localhost:3000");
}

const shareTitle = "Стоматологія Оксани Стасів";
const shareDescription = "Робочий простір стоматологічної клініки";
export const metadata: Metadata = {
  metadataBase: publicSiteUrl(),
  title: "Dental Clinic — кабінет клініки",
  description: shareDescription,
  openGraph: {
    type: "website",
    locale: "uk_UA",
    title: shareTitle,
    description: shareDescription,
    images: [{ url: "/social-preview.png", width: 1200, height: 630, alt: shareTitle }],
  },
  twitter: {
    card: "summary_large_image",
    title: shareTitle,
    description: shareDescription,
    images: [{ url: "/social-preview.png", alt: shareTitle }],
  },
};
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="uk" className={manrope.variable + " " + cormorant.variable}><body>{children}</body></html>;
}
