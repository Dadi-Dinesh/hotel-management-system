import { Outfit, Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { SocketProvider } from "./components/SocketProvider";
import { NetworkProvider } from "./components/NetworkProvider";
import { ServiceWorkerManager } from "./components/ServiceWorkerManager";
import { PLATFORM_NAME } from "./lib/branding";
import { SITE_URL } from "./lib/siteUrl";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${PLATFORM_NAME} | Smart QR Restaurant Management`,
    template: `%s | ${PLATFORM_NAME}`,
  },
  description: "ServeSync helps restaurants manage QR ordering, kitchen operations, billing, analytics, and printing.",
  keywords:
    "ServeSync, QR ordering, restaurant management software, restaurant POS, kitchen display system, restaurant SaaS",
  openGraph: {
    type: "website",
    siteName: PLATFORM_NAME,
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
  },
  robots: { index: true, follow: true },
  appleWebApp: {
    capable: true,
    title: PLATFORM_NAME,
    statusBarStyle: "black-translucent",
    startupImage: [
      { url: "/icons/apple-splash-750-1334.png", media: "(device-width: 375px) and (device-height: 667px) and (-webkit-device-pixel-ratio: 2)" },
      { url: "/icons/apple-splash-1170-2532.png", media: "(device-width: 390px) and (device-height: 844px) and (-webkit-device-pixel-ratio: 3)" },
      { url: "/icons/apple-splash-1284-2778.png", media: "(device-width: 428px) and (device-height: 926px) and (-webkit-device-pixel-ratio: 3)" },
      { url: "/icons/apple-splash-1620-2160.png", media: "(device-width: 810px) and (device-height: 1080px) and (-webkit-device-pixel-ratio: 2)" },
    ],
  },
  icons: {
    icon: "/servesync-logo.png",
    apple: "/servesync-logo.png",
  },
};

export const viewport = {
  themeColor: "#101B1A",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${outfit.variable} ${inter.variable}`}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.__servesync_deferred_prompt = null;
              window.addEventListener('beforeinstallprompt', function(e) {
                e.preventDefault();
                window.__servesync_deferred_prompt = e;
                window.dispatchEvent(new CustomEvent('servesync:installprompt-ready'));
              });
            `,
          }}
        />
      </head>
      <body className="min-h-screen antialiased">
        <SocketProvider>
          <ServiceWorkerManager>
            <NetworkProvider>
              {children}
            </NetworkProvider>
          </ServiceWorkerManager>
          <Toaster
            position="bottom-center"
            containerClassName="responsive-toaster"
            containerStyle={{
              bottom: 16,
              left: 16,
              right: 16,
            }}
            toastOptions={{
              duration: 4000,
              className: "ss-toast",
              style: {
                background: "var(--ss-surface)",
                color: "var(--ss-primary)",
                border: "1px solid var(--ss-border)",
                borderRadius: "var(--ss-radius-card)",
                boxShadow: "var(--ss-shadow-lg)",
                fontFamily: "var(--font-body)",
                fontSize: "14px",
                fontWeight: "600",
                maxWidth: "380px",
                width: "100%",
                padding: "14px 16px 17px",
              },
              success: {
                iconTheme: {
                  primary: "var(--ss-success)",
                  secondary: "var(--ss-on-accent)",
                },
              },
              error: {
                iconTheme: {
                  primary: "var(--ss-danger)",
                  secondary: "var(--ss-on-accent)",
                },
              },
            }}
          />
        </SocketProvider>
      </body>
    </html>
  );
}
