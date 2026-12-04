import './globals.css';

export const metadata = {
  title: 'Best Time HomeCare',
  description: 'Trusted home care, patient care, child care and cooking services.',
  applicationName: 'Best Time HomeCare',
  icons: {
    icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
    apple: '/icons/apple-touch-icon.png',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0f766e',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
