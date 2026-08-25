import type { Metadata } from "next";
import "./globals.css";
import DemoGuide from "@/components/demo-guide";

export const metadata: Metadata = {
  title: "EventOps AI",
  description: "Proactive event-page readiness for venue teams",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}<DemoGuide /></body>
    </html>
  );
}
