// src/app/register/page.tsx
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { getApiClient } from "../../lib/api";

export default function RegisterPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("customer");
  const [msg, setMsg] = useState("");
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    try {
      const api = getApiClient();
      await api.post("/register", { username, password, role });
      setMsg("User created — redirecting to login...");
      setTimeout(() => router.push("/login"), 900);
    } catch (e: any) {
      setMsg(e?.response?.data?.error || "Register failed");
    }
  }

  return (
    <div className="max-w-md mx-auto mt-12 bg-red-500 p-6 rounded shadow">
      <h2 className="text-xl font-semibold mb-4">Register</h2>
      <form onSubmit={submit} className="space-y-3">
        <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="username" className="w-full border p-2 rounded" />
        <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="password" type="password" className="w-full border p-2 rounded" />
        <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full border p-2 rounded">
          <option value="customer">customer</option>
          <option value="manager">manager</option>
          <option value="admin">admin</option>
        </select>
        <div className="text-sm text-slate-600">{msg}</div>
        <button className="w-full bg-slate-800 text-white py-2 rounded">Register</button>
      </form>
    </div>
  );
}
