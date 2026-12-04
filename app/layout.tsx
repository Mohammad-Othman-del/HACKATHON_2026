// Shared by every screen. Owner: Frontend A. Tell the team before changing it.
import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "A Tale of Stone and Corner | حكاية حجر وزاوية",
  description: "Jerusalem's Old City as a living, interactive museum.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <main className="mx-auto w-full max-w-md flex-1 px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
