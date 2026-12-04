import type { Metadata, Viewport } from "next";
import { ScrollProgressProvider } from "@/lib/scroll-context";
import "lenis/dist/lenis.css";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://rayinspection.com"),
  title: {
    default: "RAY — Building Inspection Services",
    template: "%s | RAY Building Inspection",
  },
  description:
    "Expert residential and commercial building inspection in Hyderabad (Kokapet, Tellapur, Secunderabad), Vijayawada & Visakhapatnam. Thermal imaging, Bosch D-Tect 600 radar leak detection, and moisture testing.",
  keywords: [
    "RAY Building Inspection",
    "Home Inspection Hyderabad",
    "Building Inspection Kokapet",
    "Villa Inspection Tellapur",
    "Secunderabad Property Inspection",
    "Thermal Imaging Inspection",
    "Bosch D-Tect 600",
    "Pre-handover Snag List",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "RAY Building Inspection",
    title: "RAY — Building Inspection Services",
    description:
      "Uncover hidden dampness, electrical faults, concealed plumbing leaks, and structural snags before handover with thermal imaging and radar diagnostics.",
    images: [
      {
        url: "/images/why-inspection.webp",
        width: 1000,
        height: 667,
        alt: "RAY Building Inspection Report",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "RAY — Building Inspection Services",
    description:
      "Precision pre-handover and pre-purchase building inspections across Hyderabad, Vijayawada, and Visakhapatnam.",
    images: ["/images/why-inspection.webp"],
  },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">
        <ScrollProgressProvider>{children}</ScrollProgressProvider>
      </body>
    </html>
  );
}
