"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "../../lib/auth-client";





export default function LoginPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const { data, error } = await authClient.signIn.email({
        email: formData.email,
        password: formData.password,
      });

      if (error) {
        setError(error.message || "Invalid email or password.");
        return;
      }

      const accountType = data?.user?.accountType;

      const dashboardRoutes = {
        citizen: "/citizen/dashboard",
        admin: "/admin/dashboard",
        department: "/department/dashboard",
        maintenance: "/maintenance/dashboard",
      };

      const destination = dashboardRoutes[accountType];

      if (!destination) {
        setError("Your account type is not recognized.");
        return;
      }

      router.push(destination);
      router.refresh();
    }
    catch (error) {
      console.error("Login error:", error);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (

    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-linear-to-br from-cyan-50 via-white to-teal-50 px-4 py-12">

      {/* Background decorations */}
      <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-cyan-200/30 blur-3xl" />
      <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-teal-200/30 blur-3xl" />

      <div className="relative w-full max-w-md">

        {/* Form Card */}
        <div className="overflow-hidden rounded-3xl border border-cyan-100 bg-white/90 shadow-[0_20px_60px_-15px_rgba(8,145,178,0.18)] backdrop-blur-xl">

          {/* Top accent */}
          <div className="h-2 bg-linear-to-r from-cyan-500 via-cyan-400 to-teal-400" />

          <div className="p-8 sm:p-10">

            {/* Logo / Icon */}
            <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-cyan-500 to-teal-500 shadow-lg shadow-cyan-500/20">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="30"
                height="30"
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            </div>

            {/* Heading */}
            <div className="mb-8">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-cyan-600">
                CivicPulse Portal
              </p>

              <h1 className="mb-3 text-3xl font-extrabold tracking-tight text-slate-900">
                Welcome back<span className="text-cyan-500">.</span>
              </h1>

              <p className="text-sm leading-6 text-slate-500">
                Sign in to your account and stay connected
                with your community.
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600">
                <span className="font-semibold">!</span>
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Email */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Email address
                </label>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="name@example.com"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-cyan-300 focus:border-cyan-500 focus:bg-white focus:ring-4 focus:ring-cyan-500/10"
                />
              </div>

              {/* Password */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Password
                </label>

                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-cyan-300 focus:border-cyan-500 focus:bg-white focus:ring-4 focus:ring-cyan-500/10"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="group relative mt-2 flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-linear-to-r from-cyan-600 to-teal-500 px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-cyan-600/20 transition-all duration-300 hover:-translate-y-0.5 hover:from-cyan-700 hover:to-teal-600 hover:shadow-xl hover:shadow-cyan-600/25 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {loading ? "Signing in..." : "Sign in to your account"}

                {!loading && (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  >
                    <path d="M5 12h14" />
                    <path d="m12 5 7 7-7 7" />
                  </svg>
                )}
              </button>
            </form>

            {/* Register Link */}
            <div className="mt-8 border-t border-slate-100 pt-6 text-center">
              <p className="text-sm text-slate-500">
                Don`t have an account?{" "}
                <Link
                  href="/register"
                  className="font-bold text-cyan-600 transition-colors hover:text-teal-600 hover:underline"
                >
                  Create an account
                </Link>
              </p>
            </div>

          </div>
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-xs font-medium tracking-wide text-slate-400">
          © 2026 CivicPulse · Building better communities
        </p>

      </div>
    </div>

  );
}
