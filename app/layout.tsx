import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['500', '700', '800'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'RSB Sitti Masyithah Palu — Motion Graphic Studio',
  description:
    'Studio pemutar & editor motion graphic 9:16 Clean Daylight untuk Rumah Sehat BAZNAS Sitti Masyithah Palu dengan sinkronisasi audio Voice Over, logo draggable, dan 9 slot foto layanan.',
  openGraph: {
    title: 'RSB Sitti Masyithah Palu — Motion Graphic Studio',
    description:
      'Studio pemutar & editor motion graphic 9:16 Clean Daylight untuk Rumah Sehat BAZNAS Sitti Masyithah Palu.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'RSB Sitti Masyithah Palu — Motion Graphic Studio',
    description:
      'Studio pemutar & editor motion graphic 9:16 Clean Daylight untuk Rumah Sehat BAZNAS Sitti Masyithah Palu.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans antialiased bg-[#0f172a] text-[#f8fafc] overflow-hidden" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
