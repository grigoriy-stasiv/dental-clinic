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
export const metadata: Metadata = {title:'Dental Clinic — кабінет клініки',description:'Робочий простір стоматологічної клініки'};
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="uk" className={manrope.variable + " " + cormorant.variable}><body>{children}</body></html>;
}
