import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/next';
import { AdvanceBookingProvider } from './context/AdvanceBookingContext';
import { BookingTerminalProvider } from './context/BookingTerminalContext';
import PwaInstallBanner from '@/components/PwaInstallBanner';
import './globals.css';

export const metadata: Metadata = {
  title: 'PUDS Demo Wallet · Ang Wallet sa Balat',
  description: 'Interactive PUDS demo wallet with simulated PHP balances, recipient transfers, single-use terminal codes, and persistent demo history.',
  applicationName: 'PUDS EDT Loader',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    title: 'PUDS Loader',
    statusBarStyle: 'default',
  },
  icons: {
    icon: [
      { url: '/icons/favicon.ico', sizes: 'any' },
      { url: '/icons/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icons/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#163327',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50">
        <AdvanceBookingProvider>
          <BookingTerminalProvider>
            {children}
            <PwaInstallBanner />
          </BookingTerminalProvider>
        </AdvanceBookingProvider>
        <Analytics />
      </body>
    </html>
  );
}
