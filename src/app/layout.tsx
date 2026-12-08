import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { AppGuideAssistant } from "@/components/AppGuideAssistant";

export const metadata: Metadata = {
  title: "EMI-SysHub",
  description: "Plataforma académica para el estudiante de Ingeniería de Sistemas: notas, recordatorios, recursos y herramientas.",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <Script
          id="theme-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('emi-theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark');}}catch(e){}})()`,
          }}
        />
      </head>
      <body className="flex min-h-screen flex-col bg-background text-foreground">
        <Nav />
        <div className="flex-1">{children}</div>
        <AppGuideAssistant />
      </body>
    </html>
  );
}
