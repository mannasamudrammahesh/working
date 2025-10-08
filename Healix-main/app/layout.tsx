import type { Metadata } from 'next';
import { ClerkProvider } from '@clerk/nextjs';
import './globals.css';
import { UserSettingsProvider } from '@/contexts/UserSettingsContext';
import VoiceAssistantWidget from '@/components/VoiceAssistantWidget';

// Remove Inter font import and just use system fonts
const fallbackFonts = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

export const metadata: Metadata = {
  title: 'Healix',
  description: 'Healix is a platform for mental health awareness and support.',
  icons: {
    icon: '/favicon.png',
  }
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        <head>
        <meta name="google-site-verification" content="ZuJTAJvh7XaciFro6UMkmUpHDYjb5uvPh-B9JH0DSF8" />
        </head>
        <body style={{ fontFamily: fallbackFonts }} className="backg">
          <UserSettingsProvider>
            {children}
            <VoiceAssistantWidget position="bottom-right" compact={true} />
          </UserSettingsProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}