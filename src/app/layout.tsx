import type { Metadata } from "next";
import "./globals.css";
import { Footer } from "@/shared/components/layout/footer";
import { Toaster } from "@/shared/components/ui/toaster";
import { cn } from "@/core/utils";
import { AppLayoutClient } from "./app-layout-client";
// Importar la conexión para forzar la inicialización de la base de datos
import "@/services/database/connection";

export const metadata: Metadata = {
  title: "TalentoX",
  description: "Your gateway to a brilliant career.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=PT+Sans:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className={cn(
          "font-body antialiased",
          "min-h-screen bg-background font-sans"
        )}
      >
        <AppLayoutClient>{children}</AppLayoutClient>
        <Toaster />
      </body>
    </html>
  );
}
