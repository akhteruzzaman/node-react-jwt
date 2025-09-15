// src/components/NavBar.tsx
"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { getApiClient } from "../lib/api";

export default function NavBar() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<{ username?: string; role?: string } | null>(null);

  useEffect(() => {
    const token = Cookies.get("token");
    if (token) {
      const api = getApiClient();
      api.get("/profile")
        .then((r) => setUser(r.data.user))
        .catch(() => setUser(null));
    } else {
      setUser(null);
    }
  }, [pathname]);

  function logout() {
    const token = Cookies.get("token");
    if (!token) {
      Cookies.remove("token");
      router.push("/login");
      return;
    }
    const api = getApiClient();
    api.post("/logout")
      .catch(() => {})
      .finally(() => {
        Cookies.remove("token");
        setUser(null);
        router.push("/login");
      });
  }

  return (
    <nav className="bg-white shadow-sm">
      <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/" className="font-semibold text-xl">node-jwt Frontend</Link>
          <Link href="/" className="text-sm text-slate-600">Home</Link>
          {user && <span className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-700">{user.role}</span>}
        </div>

        <div className="flex items-center gap-3">
          {!user ? (
            <>
              <Link href="/login" className="px-3 py-1 border rounded bg-slate-50">Login</Link>
              <Link href="/register" className="px-3 py-1 rounded bg-slate-700 text-white">Register</Link>
            </>
          ) : (
            <>
              <Link href="/profile" className="px-3 py-1">Profile</Link>
              <button onClick={logout} className="px-3 py-1 bg-red-500 text-white rounded">Logout</button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
