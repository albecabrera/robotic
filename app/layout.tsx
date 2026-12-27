import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/contexts/auth-context";
import { GradeProvider } from "@/contexts/grade-context";
import { MotionProvider } from "@/components/motion-provider";
import { pageMetadata, siteName, siteUrl } from "@/lib/seo";
import { AdminBadge } from "@/components/ui/admin-badge";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  ...pageMetadata({
    path: "/",
    title: "Informatik an der ESG Bonn",
    description: "Lehrpläne, Übungen, Projekte und Lernvideos für den Informatikunterricht bei Herrn Cabrera an der Elisabeth-Selbert-Gesamtschule Bonn.",
  }),
  title: {
    default: "Informatik an der ESG Bonn: Lehrpläne, Übungen, Videos",
    template: `%s · ${siteName}`,
  },
  // Only a build with a public address may be indexed.
  robots: siteUrl ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  colorScheme: "dark",
  themeColor: "#171717",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="de" suppressHydrationWarning className={`${inter.variable} ${spaceGrotesk.variable} dark`}>
      <body className="antialiased">
        <ThemeProvider attribute="class" forcedTheme="dark" enableSystem={false}>
          <MotionProvider>
            <AuthProvider>
              <GradeProvider>{children}</GradeProvider>
              <AdminBadge />
            </AuthProvider>
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
