
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Search,
  FileText,
  MapPin,
  CalendarDays,
  ArrowRight,
  LoaderCircle,
  Filter,
  Plus,
  X,
} from "lucide-react";

import { apiFetch } from "../../../lib/api";

const statusStyles = {
  pending: "bg-yellow-100 text-yellow-700",
  under_review: "bg-blue-100 text-blue-700",
  assigned: "bg-purple-100 text-purple-700",
  in_progress: "bg-orange-100 text-orange-700",
  resolved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
};

const formatStatus = (status = "") => {
  return status
    .split(/[_-]/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const formatCategory = (category = "") => {
  return category
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function CitizenIssuesPage() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");

  useEffect(() => {
    let ignore = false;

    const fetchIssues = async () => {
      try {
        const response = await apiFetch("/issues?page=1&limit=100");

        if (!ignore) {
          setIssues(response.data || []);
        }
      } catch (error) {
        if (!ignore) {
          setError(error.message || "Failed to load your reports.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchIssues();

    return () => {
      ignore = true;
    };
  }, []);

  const filteredIssues = issues.filter((issue) => {
    const searchTerm = search.toLowerCase();

    const matchesSearch =
      issue.title?.toLowerCase().includes(searchTerm) ||
      issue.description?.toLowerCase().includes(searchTerm);

    const matchesStatus =
      selectedStatus === "all" || issue.status === selectedStatus;

    const matchesCategory =
      selectedCategory === "all" ||
      issue.category === selectedCategory;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  const hasActiveFilters =
    search !== "" ||
    selectedStatus !== "all" ||
    selectedCategory !== "all";

  const clearFilters = () => {
    setSearch("");
    setSelectedStatus("all");
    setSelectedCategory("all");
  };

  return (

    <div className="min-h-screen bg-slate-50 p-5 text-slate-800 md:p-8">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 inline-flex rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-cyan-700">
            Citizen Services
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-800">
            My Reports
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            View and track all the infrastructure issues you have reported.
          </p>
        </div>

        <Link
          href="/citizen/issues/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-900 shadow-sm transition hover:bg-cyan-400 hover:shadow-md"
        >
          <Plus size={19} />
          Report an Issue
        </Link>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Search and Filters */}
      <section className="mb-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-cyan-50 p-2.5 text-cyan-700">
            <Filter size={19} />
          </div>

          <div>
            <h2 className="font-bold text-slate-800">
              Search and Filter Reports
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Find reports by keyword, status, or category.
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {/* Search */}
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reports..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-100"
            />
          </div>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-100"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="under_review">Under Review</option>
            <option value="assigned">Assigned</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="rejected">Rejected</option>
          </select>

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-100"
          >
            <option value="all">All Categories</option>
            <option value="road">Road Damage</option>
            <option value="streetlight">Streetlight</option>
            <option value="drainage">Drainage</option>
            <option value="waste">Waste Management</option>
            <option value="water_supply">Water Supply</option>
            <option value="public_property">Public Property</option>
            <option value="other">Other</option>
          </select>
        </div>

        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-cyan-700 transition hover:text-cyan-900"
          >
            <X size={15} />
            Clear filters
          </button>
        )}
      </section>

      {/* Results Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-bold text-slate-800">
          Your Submitted Reports
        </h2>

        {!loading && (
          <span className="rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-800">
            {filteredIssues.length}{" "}
            {filteredIssues.length === 1 ? "report" : "reports"} found
          </span>
        )}
      </div>

      {/* Loading */}
      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-24 shadow-sm">
          <LoaderCircle
            className="animate-spin text-cyan-600"
            size={28}
          />

          <span className="ml-3 text-sm font-medium text-slate-500">
            Loading your reports...
          </span>
        </div>
      ) : filteredIssues.length === 0 ? (
        /* Empty State */
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-600">
            <FileText size={40} />
          </div>

          <h3 className="font-bold text-slate-800">
            {issues.length === 0
              ? "You haven't reported any issues yet"
              : "No matching reports found"}
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            {issues.length === 0
              ? "Start reporting infrastructure problems in your community."
              : "Try changing your search or filter criteria."}
          </p>

          {issues.length === 0 ? (
            <Link
              href="/citizen/issues/new"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-900 shadow-sm transition hover:bg-cyan-400"
            >
              <Plus size={18} />
              Report Your First Issue
            </Link>
          ) : (
            <button
              onClick={clearFilters}
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-cyan-700 hover:text-cyan-900"
            >
              <X size={16} />
              Clear filters
            </button>
          )}
        </div>
      ) : (
        /* Issues List */
        <div className="space-y-4">
          {filteredIssues.map((issue) => (
            <div
              key={issue._id}
              className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:border-cyan-200 hover:shadow-md"
            >
              <div className="flex flex-col sm:flex-row">
                {/* Issue Image */}
                <div className="relative h-52 w-full bg-slate-100 sm:h-auto sm:min-h-56 sm:w-56 sm:shrink-0">
                  {issue.imageUrl ? (
                    <Image
                      src={issue.imageUrl}
                      alt={issue.title}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 100vw, 224px"
                      className="object-cover transition duration-300 group-hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="flex h-full min-h-40 items-center justify-center">
                      <FileText
                        size={40}
                        className="text-slate-300"
                      />
                    </div>
                  )}
                </div>

                {/* Issue Information */}
                <div className="flex min-w-0 flex-1 flex-col justify-between gap-5 p-5 md:p-6">
                  <div>
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600">
                        {formatCategory(issue.category)}
                      </span>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[issue.status] ||
                          "bg-slate-100 text-slate-600"
                          }`}
                      >
                        {formatStatus(issue.status)}
                      </span>
                    </div>

                    <Link
                      href={`/citizen/issues/${issue._id}`}
                      className="text-lg font-bold text-slate-800 transition hover:text-cyan-700"
                    >
                      {issue.title}
                    </Link>

                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">
                      {issue.description}
                    </p>

                    <div className="mt-4 flex flex-col gap-3 text-xs text-slate-500 sm:flex-row sm:flex-wrap sm:gap-5">
                      <span className="flex items-start gap-2">
                        <MapPin
                          size={15}
                          className="mt-0.5 shrink-0 text-cyan-600"
                        />
                        {issue.location?.address ||
                          "Location not provided"}
                      </span>

                      <span className="flex items-center gap-2">
                        <CalendarDays
                          size={15}
                          className="text-cyan-600"
                        />
                        {formatDate(issue.createdAt)}
                      </span>
                    </div>
                  </div>

                  {/* Details Link */}
                  <div className="flex justify-end border-t border-slate-100 pt-4">
                    <Link
                      href={`/citizen/issues/${issue._id}`}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-700 transition hover:gap-3 hover:text-cyan-900"
                    >
                      View Details
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>

  );
}
