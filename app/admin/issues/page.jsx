
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  MapPin,
  ClipboardList,
  Eye,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  AlertCircle,
  Filter,
} from "lucide-react";

import { apiFetch } from "../../../lib/api";

const statusOptions = [
  "pending",
  "verified",
  "assigned",
  "in-progress",
  "resolved",
];

const statusStyles = {
  pending: "bg-amber-100 text-amber-700",
  verified: "bg-blue-100 text-blue-700",
  assigned: "bg-indigo-100 text-indigo-700",
  "in-progress": "bg-purple-100 text-purple-700",
  resolved: "bg-green-100 text-green-700",
};

export default function AdminIssuesPage() {
  const [issues, setIssues] = useState([]);
  const [pagination, setPagination] = useState({
    totalIssues: 0,
    totalPages: 1,
    currentPage: 1,
    itemsPerPage: 10,
  });

  const [filters, setFilters] = useState({
    search: "",
    status: "",
    category: "",
    location: "",
  });

  const [appliedFilters, setAppliedFilters] = useState(filters);
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchIssues = async () => {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams({
          page: String(page),
          limit: "10",
        });

        Object.entries(appliedFilters).forEach(([key, value]) => {
          if (value.trim()) {
            params.append(key, value.trim());
          }
        });

        const response = await apiFetch(`/issues?${params.toString()}`);

        setIssues(response.data || []);
        setPagination(response.pagination);
      } catch (error) {
        setError(error.message || "Failed to load issues.");
      } finally {
        setLoading(false);
      }
    };

    fetchIssues();
  }, [page, appliedFilters]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;

    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setAppliedFilters({ ...filters });
  };

  const clearFilters = () => {
    const emptyFilters = {
      search: "",
      status: "",
      category: "",
      location: "",
    };

    setFilters(emptyFilters);
    setAppliedFilters(emptyFilters);
    setPage(1);
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (

    <div className="min-h-screen bg-slate-50 p-5 text-slate-800 md:p-8">
      {/* Page heading */}
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="mb-2 inline-flex items-center rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-cyan-700">
            Admin Panel
          </span>
          <h1 className="text-2xl font-bold text-slate-900">
            Issues Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View, search, and manage citizen-reported issues.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3 shadow-sm">
          <div className="rounded-lg bg-cyan-50 p-2">
            <ClipboardList className="text-cyan-600" size={20} />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Total Issues</p>
            <p className="text-xl font-bold text-slate-900">
              {pagination.totalIssues}
            </p>
          </div>
        </div>
      </div>

      {/* Search and filters */}
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center gap-2">
          <div className="rounded-lg bg-cyan-50 p-2">
            <Filter size={18} className="text-cyan-600" />
          </div>
          <div>
            <h2 className="font-semibold text-slate-900">Search and Filters</h2>
            <p className="text-xs text-slate-500">
              Narrow down issues using the available filters.
            </p>
          </div>
        </div>

        <form onSubmit={handleSearch}>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Search issues
              </label>
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  name="search"
                  value={filters.search}
                  onChange={handleFilterChange}
                  placeholder="Search title or description"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-100"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Status
              </label>
              <select
                name="status"
                value={filters.status}
                onChange={handleFilterChange}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none transition focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-100"
              >
                <option value="">All statuses</option>
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status.replace("-", " ").replace(/\b\w/g, (c) =>
                      c.toUpperCase()
                    )}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Category
              </label>
              <input
                type="text"
                name="category"
                value={filters.category}
                onChange={handleFilterChange}
                placeholder="Enter category"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none transition focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Location
              </label>
              <div className="relative">
                <MapPin
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  name="location"
                  value={filters.location}
                  onChange={handleFilterChange}
                  placeholder="Search location"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-100"
                />
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="submit"
              className="rounded-xl bg-cyan-300 px-5 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-cyan-400 focus:outline-none focus:ring-4 focus:ring-cyan-100"
            >
              Apply Filters
            </button>

            <button
              type="button"
              onClick={clearFilters}
              className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-600 transition hover:border-cyan-200 hover:bg-cyan-50 hover:text-cyan-700"
            >
              Clear Filters
            </button>
          </div>
        </form>
      </div>

      {/* Issues table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-semibold text-slate-900">Reported Issues</h2>
          <p className="mt-1 text-sm text-slate-500">
            Recently submitted citizen reports.
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <LoaderCircle className="animate-spin text-cyan-600" size={30} />
            <span className="ml-3 text-slate-500">Loading issues...</span>
          </div>
        ) : error ? (
          <div className="flex items-center gap-2 p-8 text-red-600">
            <AlertCircle size={20} />
            {error}
          </div>
        ) : issues.length === 0 ? (
          <div className="py-20 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-50">
              <ClipboardList size={30} className="text-cyan-500" />
            </div>
            <p className="font-semibold text-slate-700">No issues found</p>
            <p className="mt-1 text-sm text-slate-500">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-212 text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Issue</th>
                    <th className="px-5 py-4 font-semibold">Category</th>
                    <th className="px-5 py-4 font-semibold">Location</th>
                    <th className="px-5 py-4 font-semibold">Department</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 font-semibold">Date</th>
                    <th className="px-5 py-4 text-right font-semibold">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {issues.map((issue) => (
                    <tr
                      key={issue._id}
                      className="transition hover:bg-cyan-50/50"
                    >
                      <td className="px-5 py-4">
                        <p className="max-w-55 truncate font-semibold text-slate-800">
                          {issue.title}
                        </p>
                        <p className="mt-1 max-w-55 truncate text-xs text-slate-500">
                          {issue.description}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {issue.category}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {issue.location?.address || "Location unavailable"}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {issue.assignedDepartment?.name || "Not assigned"}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[issue.status] ||
                            "bg-slate-100 text-slate-600"
                            }`}
                        >
                          {issue.status}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {formatDate(issue.createdAt)}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/admin/issues/${issue._id}`}
                          className="inline-flex items-center gap-2 rounded-lg border border-cyan-200 bg-cyan-50 px-3 py-2 text-xs font-semibold text-cyan-700 transition hover:bg-cyan-100"
                        >
                          <Eye size={15} />
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col justify-between gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center">
              <p className="text-sm text-slate-500">
                Showing page {pagination.currentPage} of{" "}
                {pagination.totalPages}
                {" · "}
                {pagination.totalIssues} issues
              </p>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                  disabled={page <= 1}
                  className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition hover:border-cyan-300 hover:bg-cyan-50 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Previous page"
                >
                  <ChevronLeft size={18} />
                </button>

                <span className="text-sm font-semibold text-slate-700">
                  {pagination.currentPage}
                </span>

                <button
                  onClick={() =>
                    setPage((prev) =>
                      Math.min(prev + 1, pagination.totalPages)
                    )
                  }
                  disabled={page >= pagination.totalPages}
                  className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition hover:border-cyan-300 hover:bg-cyan-50 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Next page"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>

  );
}
