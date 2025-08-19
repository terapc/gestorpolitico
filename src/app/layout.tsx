import type { Metadata, Viewport } from "next";
import "./globals.css";
import Providers from "./providers";
import Topbar from "@/components/Topbar";

export const metadata: Metadata = {
  title: "Gestor Político SaaS",
  description: "Plataforma multi-tenant para gestão política."
};

export const viewport: Viewport = { themeColor: "#000000", colorScheme: "light" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body suppressHydrationWarning>
        <Providers>
          <Topbar />
          {children}
        </Providers>
      </body>
    </html>
  );
}