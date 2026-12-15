import Link from "next/link";
import { ArrowLeft, Utensils } from "lucide-react";

export default function NotFound() {
  return (
    <section className="container-shell not-found-page">
      <span className="not-found-mark"><Utensils size={25} /></span>
      <span className="eyebrow">A little detour</span>
      <h1 className="serif">This page isn&apos;t<br /><em>on today&apos;s menu.</em></h1>
      <p>It may have moved, or perhaps the link took a wrong turn. Let&apos;s get you back to something good.</p>
      <div><Link href="/" className="btn btn-dark"><ArrowLeft size={15} /> Back home</Link><Link href="/menu" className="text-link">Explore the menu</Link></div>
    </section>
  );
}
