
"use client";

import Link from "next/link";

export default function HeroSection() {
  return (
    <section className="relative isolate overflow-hidden bg-[#071B33] text-white">
      {/* Background decoration */}
      <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-cyan-400/10 blur-3xl" />
      <div className="absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 md:grid-cols-2 md:px-10 lg:py-28">
        {/* Left content */}
        <div>
          <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-sm font-medium text-cyan-300">
            <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-300" />
            Smart City Infrastructure Platform
          </span>

          <h1 className="max-w-xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Building a{" "}
            <span className="text-cyan-300">Better City,</span>{" "}
            Together.
          </h1>

          <p className="mt-6 max-w-lg text-base leading-8 text-slate-300 sm:text-lg">
            Your voice can make a difference. Report infrastructure
            problems, track their progress, and help create a safer,
            cleaner, and smarter community for everyone.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              href="/citizen/issues/new"
              className="rounded-xl bg-cyan-400 px-7 py-4 font-semibold text-[#071B33] shadow-lg shadow-cyan-500/20 transition hover:-translate-y-1 hover:bg-cyan-300"
            >
              Report an Issue →
            </Link>

            <Link
              href="/admin/issues"
              className="rounded-xl border border-white/20 px-7 py-4 font-semibold text-white transition hover:border-cyan-300 hover:bg-white/5"
            >
              Explore Reports
            </Link>
          </div>

          <div className="mt-12 flex flex-wrap gap-8 border-t border-white/10 pt-8">
            <div>
              <p className="text-2xl font-bold text-white">24/7</p>
              <p className="mt-1 text-sm text-slate-400">
                Issue Reporting
              </p>
            </div>

            <div>
              <p className="text-2xl font-bold text-white">Real-time</p>
              <p className="mt-1 text-sm text-slate-400">
                Status Tracking
              </p>
            </div>

            <div>
              <p className="text-2xl font-bold text-white">One City</p>
              <p className="mt-1 text-sm text-slate-400">
                Working Together
              </p>
            </div>
          </div>
        </div>

        {/* Right visual */}
        <div className="relative mx-auto w-full max-w-xl">
          <div className="absolute inset-5 rounded-full bg-cyan-400/10 blur-3xl" />

          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-linear-to-br from-[#12365A] to-[#0A223D] p-5 shadow-2xl shadow-black/30 sm:p-8">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-white">
                  City Overview
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  A smarter way to manage our city
                </p>
              </div>

              <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs text-emerald-300">
                ● Connected
              </span>
            </div>

            {/* City illustration */}
            <div className="relative flex h-64 items-end justify-center gap-2 overflow-hidden rounded-2xl bg-linear-to-b from-[#17466C] to-[#0B2947] px-4">
              <div className="absolute left-8 top-8 h-12 w-12 rounded-full bg-cyan-200/20 blur-xl" />

              {/* Buildings */}
              <div className="h-28 w-14 rounded-t-lg bg-[#28618A] p-2">
                <div className="grid grid-cols-2 gap-2">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <span key={i} className="h-2 w-2 rounded-sm bg-cyan-200/70" />
                  ))}
                </div>
              </div>

              <div className="h-40 w-20 rounded-t-lg bg-[#1D527B] p-3">
                <div className="grid grid-cols-3 gap-2">
                  {Array.from({ length: 15 }).map((_, i) => (
                    <span key={i} className="h-2 w-2 rounded-sm bg-cyan-200/70" />
                  ))}
                </div>
              </div>

              <div className="h-52 w-24 rounded-t-lg border border-cyan-200/20 bg-[#17446D] p-3">
                <div className="mb-3 h-2 w-8 rounded bg-cyan-300/60" />
                <div className="grid grid-cols-3 gap-2">
                  {Array.from({ length: 18 }).map((_, i) => (
                    <span key={i} className="h-2 w-2 rounded-sm bg-cyan-200/70" />
                  ))}
                </div>
              </div>

              <div className="h-32 w-16 rounded-t-lg bg-[#28618A] p-2">
                <div className="grid grid-cols-2 gap-2">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <span key={i} className="h-2 w-2 rounded-sm bg-cyan-200/70" />
                  ))}
                </div>
              </div>

              <div className="h-24 w-12 rounded-t-lg bg-[#1D527B] p-2">
                <div className="grid grid-cols-2 gap-2">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <span key={i} className="h-2 w-2 rounded-sm bg-cyan-200/70" />
                  ))}
                </div>
              </div>

              {/* Road */}
              <div className="absolute bottom-0 left-0 h-3 w-full bg-slate-600/60" />
            </div>

            {/* Feature cards */}
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <span className="text-2xl">📍</span>
                <p className="mt-2 text-sm font-semibold">Report Locally</p>
                <p className="mt-1 text-xs text-slate-400">
                  Pinpoint city problems
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <span className="text-2xl">⚡</span>
                <p className="mt-2 text-sm font-semibold">Track Progress</p>
                <p className="mt-1 text-xs text-slate-400">
                  Follow every update
                </p>
              </div>
            </div>
          </div>

          <div className="absolute -bottom-5 -left-5 hidden rounded-2xl border border-white/10 bg-[#12365A] p-4 shadow-xl sm:block">
            <p className="text-xs text-slate-400">Your voice matters</p>
            <p className="mt-1 font-semibold text-cyan-300">
              Together we improve our city.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
