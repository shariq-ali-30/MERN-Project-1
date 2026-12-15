"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers";

export default function RequireAuth({ children, admin = false }) {
  const { user, loading, isAdmin } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace("/login?next=" + encodeURIComponent(window.location.pathname));
    if (!loading && user && admin && !isAdmin) router.replace("/");
  }, [loading, user, admin, isAdmin, router]);

  if (loading || !user || (admin && !isAdmin)) {
    return (
      <div className="container-shell page-body">
        <div className="empty-state">
          <div className="loading-line" />
          <h3>Just a moment</h3>
          <p>We are checking your account access.</p>
          <Link href="/login" className="text-link">Go to sign in</Link>
        </div>
      </div>
    );
  }

  return children;
}
