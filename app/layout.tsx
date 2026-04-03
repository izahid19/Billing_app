import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BillEasy – Indian Billing System",
  description: "Smart barcode-based billing app with GST invoice generation for Indian retail shops.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
        {children}
      </body>
    </html>
  );
}
