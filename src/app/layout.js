import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ServiceWorkerRegistrar from "@/components/ServiceWorkerRegistrar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Cars Club",
  description: "Garage Billing & Profit Manager",
  manifest: "/manifest.json",
  icons: {
    apple: "/icons/icon-192.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Cars Club",
  },
};

export const viewport = {
  themeColor: "#155dfc",
  width: "device-width",
  initialScale: 1,
  minimumScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-gray-100">
        <ServiceWorkerRegistrar />
        <div className="w-full max-w-7xl mx-auto bg-[#f4f5f7] min-h-screen relative flex flex-col shadow-xl md:border-x md:border-gray-200">
          {children}
        </div>
      </body>
    </html>
  );
}
