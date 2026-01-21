import type { Metadata } from "next";
import { Mona_Sans } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import Script from "next/script";

const monaSans = Mona_Sans({
  variable: "--font-mona-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Interview AI",
  description: "AI-powered interview practice with real-time feedback",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${monaSans.className}antialiased pattern `} suppressHydrationWarning>
        {children}
        <Toaster />
        
        {/* Suppress Daily.js "Meeting ended" console errors */}
        <Script id="suppress-daily-errors" strategy="afterInteractive">
          {`
            if (typeof window !== 'undefined') {
              const originalError = console.error;
              console.error = function(...args) {
                const errorMessage = args[0]?.toString() || '';
                // Suppress Daily.js meeting ended errors
                if (errorMessage.includes('Meeting ended') || 
                    errorMessage.includes('Meeting has ended') ||
                    errorMessage.includes('ejection')) {
                  return;
                }
                originalError.apply(console, args);
              };
            }
          `}
        </Script>
      </body>
    </html>
  );
}
