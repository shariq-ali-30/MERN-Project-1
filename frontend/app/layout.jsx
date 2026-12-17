import "./globals.css";
import "./experience.css";
import "./experience-polish.css";
import { Providers } from "@/components/providers";
import SiteChrome from "@/components/site-chrome";

export const metadata = {
  title: {
    default: "Saffron & Stone | Good food, good company",
    template: "%s | Saffron & Stone",
  },
  description: "A welcoming neighbourhood kitchen in Karachi. Explore our menu, order freshly prepared food, or reserve a table.",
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
