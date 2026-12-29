import type { Metadata, Viewport } from "next";
import { AppShell } from "@/components/app-shell";
import { ErrorMonitor } from "@/components/error-monitor";
import { PwaRegister } from "@/components/pwa-register";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Porra Argos",
    template: "%s · Porra Argos",
  },
  description: "La porra privada del Sevilla FC y el Real Betis. Pronostica, suma y presume.",
  applicationName: "Porra Argos",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Porra Argos",
  },
  icons: {
    icon: "/icon.svg",
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#090D12",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html className="dark" lang="es">
      <head>
        <meta content="yes" name="apple-mobile-web-app-capable" />
        <link href="https://fonts.googleapis.com" rel="preconnect" />
        <link crossOrigin="" href="https://fonts.gstatic.com" rel="preconnect" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@600;700&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=block"
          rel="stylesheet"
        />
      </head>
      <body className="flex min-h-screen flex-col bg-surface-base font-body-md text-on-surface antialiased selection:bg-primary-container selection:text-on-primary">
        <ErrorMonitor />
        <PwaRegister />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
