import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Last Alibi — AI Murder Mystery",
  description:
    "A fair-play detective game where four AI suspects lie, remember, and crack under pressure — but can never change the facts.",
  applicationName: "The Last Alibi",
  keywords: [
    "AI murder mystery",
    "detective game",
    "interrogation",
    "LLM game",
    "deduction",
  ],
  openGraph: {
    title: "The Last Alibi — AI Murder Mystery",
    description:
      "Four suspects. One storm. One lie that doesn't hold. Interrogate AI suspects with strict memory and real consequences.",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#0a0b0d",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="relative min-h-screen antialiased">
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}