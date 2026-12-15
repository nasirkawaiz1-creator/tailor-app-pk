import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Tailor App PK",
  description: "Customer measurement, gaj and order record system",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ur" dir="rtl">
      <body style={{ margin: 0, padding: 0 }}>{children}</body>
    </html>
  );
}
