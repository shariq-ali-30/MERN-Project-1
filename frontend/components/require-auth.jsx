"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "@/components/providers";

export default function RequireAuth({ children, admin = false, staff = false }) {
  const { user, loading, isAdmin, isStaff } = useAuth();
  const router = useRouter();
  const allowed = admin ? isAdmin : staff ? isStaff : Boolean(user);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      const next = window.location.pathname + window.location.search;
      router.replace("/login?next=" + encodeURIComponent(next));
      return;
    }
    if (!allowed) router.replace("/");
  }, [loading, user, allowed, router]);

  if (loading || !user || !allowed) {
    return (
      <div className="container-shell page-body">
        <div className="empty-state" role="status" aria-live="polite">
          <ShieldCheck size={30} aria-hidden="true" />
          <h3>Checking your access</h3>
          <p>We&apos;re making sure this part of the restaurant is ready for your account.</p>
          <Link href={user ? "/" : "/login"} className="btn btn-outline">{user ? "Back to the website" : "Go to sign in"}</Link>
        </div>
      </div>
    );
  }

  return children;
}