// src/app/login/page.tsx
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { getApiClient } from "../../lib/api";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    try {
      const api = getApiClient();
      const res = await api.post("/login", { username, password });
      const { token } = res.data;
      Cookies.set("token", token, { expires: 1 / 24 }); // 1 hour (approx) — adapt if you want
      router.push("/profile");
    } catch (e: any) {
      setErr(e?.response?.data?.error || "Login failed");
    }
  }

  return (
    <div className="max-w-md mx-auto mt-12 bg-red-500 p-6 rounded shadow">
      <h2 className="text-xl font-semibold mb-4">Login</h2>
      <form onSubmit={submit} className="space-y-3">
        <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="username" className="w-full border p-2 rounded" />
        <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="password" type="password" className="w-full border p-2 rounded" />
        {err && <div className="text-red-500 text-sm">{err}</div>}
        <button className="w-full bg-slate-800 text-white py-2 rounded">Login</button>
      </form>
    </div>
  );
}
