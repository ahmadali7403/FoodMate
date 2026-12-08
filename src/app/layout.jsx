import { Poppins } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/providers/AppProviders";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata = {
  metadataBase: new URL("https://foodmate.pk"),
  title: {
    default: "FoodMate — Food Delivery Across Pakistan",
    template: "%s | FoodMate",
  },
  description:
    "Order food online from local restaurants, popular brands, and home chefs on FoodMate (foodmate.pk).",
  openGraph: {
    type: "website",
    locale: "en_PK",
    siteName: "FoodMate",
    title: "FoodMate — Delicious Pakistani Food, Delivered to Your Door",
    description:
      "Order biryani, karahi, BBQ, and home-cooked meals with Cash on Delivery across Pakistan.",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${poppins.variable} antialiased`}>
      <body className="min-h-screen flex flex-col bg-bg text-text">
        <AppProviders>
          <Navbar />
          <main className="flex-1 overflow-x-clip">{children}</main>
          <Footer />
        </AppProviders>
      </body>
    </html>
  );
}
