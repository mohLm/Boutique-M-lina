"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

/**
 * Wraps all admin routes. Redirects unauthenticated visitors to /admin/login.
 * The login page itself bypasses the guard (blueprint §11, Component 1).
 */
export default function AdminAuthGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    let cancelled = false;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (cancelled) return;
      setIsAuthenticated(!!session);
      setLoading(false);
      if (!session && !isLoginPage) router.push("/admin/login");
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (cancelled) return;
      setIsAuthenticated(!!session);
      if (!session && !isLoginPage) router.push("/admin/login");
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [isLoginPage, router]);

  if (isLoginPage) return <>{children}</>;

  // While loading (including the prerender pass, where effects never run),
  // children must stay in the render tree so Next.js can validate this
  // segment for instant navigation. The opaque overlay preserves the
  // loading UX without exposing the underlying page.
  if (loading) {
    return (
      <>
        {children}
        <div
          className="fixed inset-0 z-50 flex min-h-screen items-center justify-center bg-background"
          role="status"
        >
          <span
            className="material-symbols-outlined animate-spin text-4xl text-primary"
            aria-label="Chargement"
          >
            progress_activity
          </span>
        </div>
      </>
    );
  }

  // Client-only after the auth check resolves: unauthenticated visitors are
  // already being redirected by the effect above.
  if (!isAuthenticated) return null;
  return <>{children}</>;
}
