import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: "Local Lead Finder",
  description:
    "Find local businesses with contact details — emails, phones, socials — ready to export as CSV. Powered by Apify.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
