"use client";

import { useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      // Assuming backend runs on port 8000
      const res = await axios.post("http://localhost:8000/login", {
        username,
        password,
      });
      Cookies.set("token", res.data.access_token);
      router.push("/dashboard");
    } catch (err: any) {
        console.error(err);
        setError("Invalid credentials or server error");
    }
  };

  const handleRegister = async () => {
      setError("");
      try {
        const res = await axios.post("http://localhost:8000/register", {
            username,
            password
        });
        Cookies.set("token", res.data.access_token);
        router.push("/dashboard");
      } catch (err: any) {
          console.error(err);
          setError("Registration failed (username might be taken)");
      }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-md">
        <h2 className="mb-6 text-center text-2xl font-bold text-gray-800">RetentionAI Login</h2>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1 block w-full rounded-md border border-gray-300 p-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-black"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 block w-full rounded-md border border-gray-300 p-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-black"
              required
            />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <div className="flex gap-4">
              <button
                type="submit"
                className="w-full rounded-md bg-blue-600 py-2 text-white hover:bg-blue-700 transition"
              >
                Login
              </button>
              <button
                type="button"
                onClick={handleRegister}
                className="w-full rounded-md bg-green-600 py-2 text-white hover:bg-green-700 transition"
              >
                Register
              </button>
          </div>
        </form>
      </div>
    </div>
  );
}