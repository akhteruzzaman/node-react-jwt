// src/app/profile/page.tsx
"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { getApiClient } from "../../lib/api";

export default function ProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<{ id?: number; username?: string; role?: string } | null>(null);

  useEffect(() => {
    const token = Cookies.get("token");
    if (!token) {
      router.push("/login");
      return;
    }
    const api = getApiClient();
    api.get("/profile")
      .then((r) => setUser(r.data.user))
      .catch(() => {
        Cookies.remove("token");
        router.push("/login");
      })
      .finally(() => setLoading(false));
  }, [router]);

  if (loading) return <div className="mt-8">Loading...</div>;
  if (!user) return <div className="mt-8">Not authenticated</div>;

  return (
    <div className="mt-6 bg-red-500 p-6 rounded shadow">
      <h2 className="text-xl font-semibold">Profile</h2>
      <div className="mt-3">
        <div><strong>ID:</strong> {user.id}</div>
        <div><strong>Username:</strong> {user.username}</div>
        <div><strong>Role:</strong> {user.role}</div>
      </div>
    </div>
  );
}
