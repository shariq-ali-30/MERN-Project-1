"use client";

import { usePathname } from "next/navigation";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";

export default function SiteChrome({ children }) {
  const pathname = usePathname() || "/";
  const isWorkspace = pathname.startsWith("/admin");

  return (
    <>
      {!isWorkspace && <SiteHeader />}
      <main id="main-content">{children}</main>
      {!isWorkspace && <SiteFooter />}
    </>
  );
}