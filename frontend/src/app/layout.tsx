import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/lib/context";
import { LayoutShell } from "@/components/LayoutShell";

export const metadata: Metadata = {
  title: "CareerPath AI – Career Guidance and Information Portal",
  description: "AI-powered national portal for career guidance, aptitude examinations, authentic scholarships, placement patterns, courses, and internships.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 antialiased font-sans transition-colors duration-200">
        <AppProvider>
          <LayoutShell>{children}</LayoutShell>
        </AppProvider>
      </body>
    </html>
  );
}
