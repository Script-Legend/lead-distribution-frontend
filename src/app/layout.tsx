import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lead Distribution Platform",
  description: "Admin console for lead distribution",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
