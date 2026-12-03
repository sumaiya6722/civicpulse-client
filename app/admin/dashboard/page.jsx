
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  ClipboardList,
  Building2,
  Users,
  Wrench,
  Bell,
  Menu,
  Activity,
  CheckCircle,
  Clock,
  AlertCircle,
  LoaderCircle,
  Layers,
  BarChart3,
} from "lucide-react";

import { apiFetch } from "../../../lib/api";

const navigation = [
  {
    name: "Overview",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "All Issues",
    href: "/admin/issues",
    icon: ClipboardList,
  },
  {
    name: "Departments",
    href: "/admin/departments",
    icon: Building2,
  },
  {
    name: "Maintenance Teams",
    href: "/admin/teams",
    icon: Wrench,
  },
  {
    name: "Staff Management",
    href: "/admin/staff",
    icon: Users,
  },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const response = await apiFetch("/dashboard/stats");
        setStats(response.data);
      } catch (error) {
        setError(error.message || "Failed to load dashboard statistics.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, []);

  const statCards = stats
    ? [
      {
        title: "Total Issues",
        value: stats.issues.total,
        icon: ClipboardList,
        color: "bg-blue-100 text-blue-600",
      },
      {
        title: "Pending Issues",
        value: stats.issues.pending,
        icon: Clock,
        color: "bg-amber-100 text-amber-600",
      },
      {
        title: "In Progress",
        value: stats.issues.inProgress,
        icon: Activity,
        color: "bg-purple-100 text-purple-600",
      },
      {
        title: "Resolved Issues",
        value: stats.issues.resolved,
        icon: CheckCircle,
        color: "bg-green-100 text-green-600",
      },
      {
        title: "Departments",
        value: stats.departments.total,
        icon: Building2,
        color: "bg-indigo-100 text-indigo-600",
      },
      {
        title: "Maintenance Teams",
        value: stats.teams.total,
        icon: Wrench,
        color: "bg-orange-100 text-orange-600",
      },
      {
        title: "Staff Members",
        value: stats.staff.total,
        icon: Users,
        color: "bg-pink-100 text-pink-600",
      },
    ]
    : [];

  return (

    <div className="flex min-h-screen bg-slate-50 text-slate-800">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 bg-slate-900 text-white md:block">
        <div className="border-b border-slate-700 px-6 py-6">
          <h1 className="text-2xl font-bold tracking-tight">
            Civic<span className="text-cyan-400">Pulse</span>
          </h1>
          <p className="mt-1 text-sm text-slate-400">Admin Dashboard</p>
        </div>

        <nav className="space-y-2 p-4">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = item.href === "/admin/dashboard";

            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${active
                    ? "bg-cyan-300 text-slate-900 shadow-sm"
                    : "text-slate-300 hover:bg-slate-800 hover:text-cyan-300"
                  }`}
              >
                <Icon size={19} />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main content */}
      <main className="min-w-0 flex-1">
        {/* Header */}
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/95 px-5 py-5 backdrop-blur md:px-8">
          <div className="flex items-center gap-3">
            <button
              className="rounded-lg p-2 text-slate-600 transition hover:bg-cyan-50 hover:text-cyan-700 md:hidden"
              aria-label="Menu"
            >
              <Menu size={24} />
            </button>

            <div>
              <div className="mb-1 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-cyan-500" />
                <p className="text-xs font-semibold uppercase tracking-wider text-cyan-700">
                  CivicPulse Management
                </p>
              </div>
              <h2 className="text-xl font-bold tracking-tight text-slate-800 md:text-2xl">
                Dashboard Overview
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Welcome to your CivicPulse administration panel.
              </p>
            </div>
          </div>

          <button
            className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 shadow-sm transition hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-700"
            aria-label="Notifications"
          >
            <Bell size={20} />
          </button>
        </header>

        <div className="p-5 md:p-8">
          {/* Page heading */}
          <div className="mb-7">
            <h3 className="text-lg font-bold text-slate-800">
              System Summary
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              An overview of reported issues and system resources.
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-24 shadow-sm">
              <LoaderCircle className="animate-spin text-cyan-600" size={32} />
              <span className="ml-3 text-sm font-medium text-slate-500">
                Loading dashboard...
              </span>
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
              <div className="flex items-center gap-2 font-semibold">
                <AlertCircle size={20} />
                Unable to load dashboard
              </div>
              <p className="mt-2 text-sm">{error}</p>
            </div>
          ) : (
            <>
              {/* Statistics cards */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {statCards.map((card) => {
                  const Icon = card.icon;

                  return (
                    <div
                      key={card.title}
                      className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-cyan-200 hover:shadow-md"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-slate-500">
                          {card.title}
                        </p>

                        <div
                          className={`rounded-xl p-3 transition-transform group-hover:scale-105 ${card.color}`}
                        >
                          <Icon size={21} />
                        </div>
                      </div>

                      <p className="mt-5 text-3xl font-bold tracking-tight text-slate-800">
                        {card.value ?? 0}
                      </p>
                      <div className="mt-4 h-1 w-12 rounded-full bg-cyan-300 transition-all group-hover:w-20" />
                    </div>
                  );
                })}
              </div>

              {/* Additional statistics */}
              <div className="mt-8 grid gap-6 lg:grid-cols-2">
                {/* Issue Status Breakdown */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="mb-6 flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-slate-800">
                        Issue Status Breakdown
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Current progress of reported issues
                      </p>
                    </div>

                    <div className="rounded-xl bg-cyan-50 p-2.5 text-cyan-700">
                      <BarChart3 size={20} />
                    </div>
                  </div>

                  <div className="space-y-6">
                    {[
                      {
                        label: "Pending",
                        value: stats.issues.pending,
                        color: "bg-amber-500",
                      },
                      {
                        label: "Verified",
                        value: stats.issues.verified,
                        color: "bg-cyan-500",
                      },
                      {
                        label: "Assigned",
                        value: stats.issues.assigned,
                        color: "bg-indigo-500",
                      },
                      {
                        label: "In Progress",
                        value: stats.issues.inProgress,
                        color: "bg-violet-500",
                      },
                      {
                        label: "Resolved",
                        value: stats.issues.resolved,
                        color: "bg-emerald-500",
                      },
                    ].map((item) => {
                      const percentage =
                        stats.issues.total > 0
                          ? (item.value / stats.issues.total) * 100
                          : 0;

                      return (
                        <div key={item.label}>
                          <div className="mb-2 flex items-center justify-between text-sm">
                            <span className="font-medium text-slate-600">
                              {item.label}
                            </span>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-800">
                                {item.value}
                              </span>
                              <span className="text-xs text-slate-400">
                                ({percentage.toFixed(0)}%)
                              </span>
                            </div>
                          </div>

                          <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-6 rounded-xl border border-cyan-100 bg-cyan-50/70 p-4">
                    <p className="text-xs font-medium text-cyan-800">
                      Total Reported Issues
                    </p>
                    <p className="mt-1 text-2xl font-bold text-slate-800">
                      {stats.issues.total}
                    </p>
                  </div>
                </div>

                {/* System Resources */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="mb-6 flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-slate-800">
                        System Resources
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Overview of active system resources
                      </p>
                    </div>

                    <div className="rounded-xl bg-cyan-50 p-2.5 text-cyan-700">
                      <Layers size={20} />
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-4 transition hover:border-cyan-200 hover:bg-cyan-50/50">
                      <div>
                        <p className="text-sm font-medium text-slate-500">
                          Active Departments
                        </p>
                        <p className="mt-2 text-2xl font-bold text-slate-800">
                          {stats.departments.active}
                        </p>
                      </div>
                      <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                        <Building2 size={25} />
                      </div>
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-4 transition hover:border-cyan-200 hover:bg-cyan-50/50">
                      <div>
                        <p className="text-sm font-medium text-slate-500">
                          Active Maintenance Teams
                        </p>
                        <p className="mt-2 text-2xl font-bold text-slate-800">
                          {stats.teams.active}
                        </p>
                      </div>
                      <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                        <Wrench size={25} />
                      </div>
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-4 transition hover:border-cyan-200 hover:bg-cyan-50/50">
                      <div>
                        <p className="text-sm font-medium text-slate-500">
                          Total Staff Members
                        </p>
                        <p className="mt-2 text-2xl font-bold text-slate-800">
                          {stats.staff.total}
                        </p>
                      </div>
                      <div className="rounded-xl bg-pink-50 p-3 text-pink-600">
                        <Users size={25} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>

  );
}
