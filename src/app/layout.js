import { Montserrat } from 'next/font/google';
import './globals.css'; // Make sure this path matches where your globals.css is!

// Load Montserrat and explicitly tell it to support Mongolian Cyrillic
const montserrat = Montserrat({ 
  subsets: ['latin', 'cyrillic'], 
  variable: '--font-sans', // This hooks into Tailwind's font-sans
  display: 'swap',
});

const SITE_URL = 'https://aromaspa.mn';
const DESCRIPTION =
  'Aroma Beauty Clinic & Spa — Улаанбаатар, Маршал Таун дахь Thalgo далайн замагт спа, нүүр биеийн арчилгаа, массаж. Цагаа онлайнаар захиалаарай.';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Aroma Beauty Clinic & Spa | Улаанбаатар',
    template: '%s | Aroma Spa',
  },
  description: DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'mn_MN',
    siteName: 'Aroma Beauty Clinic & Spa',
    url: SITE_URL,
    title: 'Aroma Beauty Clinic & Spa | Улаанбаатар',
    description: DESCRIPTION,
    images: [{ url: '/aroma.jpg' }],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="mn">
      {/* Apply the font variable and smooth antialiasing to the whole app */}
      <body className={`${montserrat.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}