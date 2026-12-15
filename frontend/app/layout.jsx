import "./globals.css";
import { Providers } from "@/components/providers";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";

export const metadata = {
  title: {
    default: "Saffron & Stone | A little more around the table",
    template: "%s | Saffron & Stone",
  },
  description: "Thoughtful food, warm hospitality and unhurried moments. Explore our menu, order online or reserve your table in Karachi.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <SiteHeader />
          <main>{children}</main>
          <SiteFooter />
        </Providers>
      </body>
    </html>
  );
}
