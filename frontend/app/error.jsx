"use client";

import { useEffect } from "react";
import { RefreshCw } from "lucide-react";

export default function ErrorPage({ error, reset }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="container-shell not-found-page">
      <span className="eyebrow">A small kitchen pause</span>
      <h1 className="serif">Something didn&apos;t<br /><em>go quite right.</em></h1>
      <p>We couldn&apos;t finish that request. Your account and order information remain safe. Please try again.</p>
      <button className="btn btn-dark" onClick={() => reset()}><RefreshCw size={15} /> Try again</button>
    </section>
  );
}
