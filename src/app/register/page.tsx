"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");

    if (!email || !password) {
      setMessage("Please complete all fields.");
      return;
    }

    if (password.length < 6) {
      setMessage("Password must be at least 6 characters.");
      return;
    }

    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        setMessage(error.message);
        return;
      }

      setMessage("Account created successfully. You may now login.");
    } catch (err) {
      console.error("Register error:", err);
      setMessage(
        "Cannot connect to Supabase. Please check your Supabase URL, anon key, internet connection, or browser CORS/network error."
      );
    }
  }

  return (
    <main className="min-h-screen text-black flex items-center justify-center bg-gray-100 px-4">
      <form
        onSubmit={handleRegister}
        className="bg-white w-full text-black max-w-md p-8 rounded-2xl shadow"
      >
        <h1 className="text-2xl text-black font-bold text-center mb-6">
          Create Account
        </h1>

        {message && (
          <p className="mb-4 text-sm  text-center text-blue-600">{message}</p>
        )}

        <label className="block mb-2 font-medium">Email</label>
        <input
          className="w-full border rounded-lg px-3 py-2 mb-4"
          type="email"
          placeholder="Enter email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label className="block mb-2 font-medium">Password</label>
        <input
          className="w-full border rounded-lg px-3 py-2 mb-6"
          type="password"
          placeholder="Enter password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700">
          Register
        </button>

        <p className="text-center text-sm mt-4">
          Already have an account?{" "}
          <Link href="/login" className="text-blue-600">
            Login here
          </Link>
        </p>
      </form>
    </main>
  );
}