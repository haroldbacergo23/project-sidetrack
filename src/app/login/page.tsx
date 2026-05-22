"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");

    if (!email || !password) {
      setMessage("Please enter email and password.");
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setMessage(error.message);
      return;
    }

    router.push("/dashboard");
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <form
        onSubmit={handleLogin}
        className="bg-white w-full max-w-md p-8 rounded-2xl shadow"
      >
        <h1 className="text-2xl text-black font-bold text-center mb-6">TaskTrack Login</h1>

        {message && (
          <p className="mb-4 text-sm text-center text-red-600">{message}</p>
        )}

        <label className="block mb-2 text-black font-medium">Email</label>
        <input
          className="w-full border text-black rounded-lg px-3 py-2 mb-4"
          type="email"
          placeholder="Enter email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label className="block mb-2 text-black font-medium">Password</label>
        <input
          className="w-full border text-black rounded-lg px-3 py-2 mb-6"
          type="password"
          placeholder="Enter password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">
          Login
        </button>

        <p className="text-center text-sm mt-4">
          No account?{" "}
          <Link href="/register" className="text-blue-600">
            Register here
          </Link>
        </p>
      </form>
    </main>
  );
}