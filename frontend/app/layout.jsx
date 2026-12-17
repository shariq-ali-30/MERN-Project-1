import "./globals.css";
import { Providers } from "@/components/providers";
import SiteChrome from "@/components/site-chrome";

export const metadata = {
  title: {
    default: "Saffron & Stone | A little more around the table",
    template: "%s | Saffron & Stone",
  },
  description: "Thoughtful food, warm hospitality and unhurried moments. Explore our menu, order online or reserve your table in Karachi.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <Providers>
          <a className="skip-link" href="#main-content">Skip to content</a>
          <SiteChrome>{children}</SiteChrome>
        </Providers>
      </body>
    </html>
  );
}