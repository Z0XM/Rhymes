import type { Metadata } from "next";
import "./globals.css";
import Navigation from "@/components/navigation";
import QueryProvider from "@/components/providers/QueryProvider";

export const metadata: Metadata = {
  title: "Rhymes",
  description: "Mostly I write code, sometimes I write bakbak",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <QueryProvider>
          <Navigation />
          <main className="min-h-screen bg-gray-50">
            {children}
          </main>
        </QueryProvider>
      </body>
    </html>
  );
}
