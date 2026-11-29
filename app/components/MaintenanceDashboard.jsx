"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import {
  ClipboardList,
  Clock,
  CheckCircle,
  AlertCircle,
  LoaderCircle,
  RefreshCw,
  MapPin,
  X,
  Play,
  Check,
  History,
} from "lucide-react";

import { apiFetch } from "../../lib/api";

const statusStyles = {
  pending: "bg-yellow-100 text-yellow-700",
  under_review: "bg-blue-100 text-blue-700",
  assigned: "bg-purple-100 text-purple-700",
  in_progress: "bg-orange-100 text-orange-700",
  resolved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
};

const formatText = (value = "") =>
  String(value).replaceAll("_", " ").replace(/\b\w/g, (char) =>
    char.toUpperCase()
  );

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${statusStyles[status] || "bg-gray-100 text-gray-700"
        }`}
    >
      {formatText(status)}
    </span>
  );
}

function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`rounded-lg p-3 ${color}`}>
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
}

export default function MaintenanceDashboard() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  const [selectedIssue, setSelectedIssue] = useState(null);
  const [activities, setActivities] = useState([]);
  const [activityError, setActivityError] = useState("");
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [resolutionNote, setResolutionNote] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [actionError, setActionError] = useState("");

  // Fetch assigned issues.
  const fetchIssues = useCallback(async () => {
    try {
      const response = await apiFetch("/issues?page=1&limit=100");

      setIssues(Array.isArray(response.data) ? response.data : []);
      setError("");
    } catch (err) {
      setError(err.message || "Failed to load assigned tasks.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isActive = true;

    apiFetch("/issues?page=1&limit=100").then((response) => {
      if (!isActive) return;

      setIssues(
        Array.isArray(response.data) ? response.data : []
      );
      setError("");
    })
      .catch((err) => {
        if (!isActive) return;

        setError(err.message || "Failed to load assigned tasks.");
      })
      .finally(() => {
        if (isActive) {
          setLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

  // Refresh button handler.
  const handleRefresh = async () => {
    setRefreshing(true);

    try {
      await fetchIssues();
    } finally {
      setRefreshing(false);
    }
  };

  // Load issue details and activity history.
  const openIssueDetails = async (issueId) => {
    setSelectedIssue(null);
    setActivities([]);
    setActivityError("");
    setActionError("");
    setResolutionNote("");
    setDetailsLoading(true);

    try {
      const issueResponse = await apiFetch(`/issues/${issueId}`);
      setSelectedIssue(issueResponse.data);

      try {
        const activityResponse = await apiFetch(
          `/issues/${issueId}/activities?page=1&limit=50`
        );

        setActivities(
          Array.isArray(activityResponse.data)
            ? activityResponse.data
            : []
        );
      } catch (err) {
        setActivityError(
          err.message || "Could not load the activity history."
        );
      }
    } catch (err) {
      setActionError(err.message || "Could not load issue details.");
    } finally {
      setDetailsLoading(false);
    }
  };

  // Update issue status.
  const updateStatus = async (status) => {
    if (!selectedIssue) return;

    if (status === "resolved" && !resolutionNote.trim()) {
      setActionError(
        "Please enter a resolution note before resolving this issue."
      );
      return;
    }

    try {
      setUpdatingStatus(true);
      setActionError("");

      const body = { status };

      if (status === "resolved") {
        body.resolutionNote = resolutionNote.trim();
      }

      const response = await apiFetch(
        `/issues/${selectedIssue._id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify(body),
        }
      );

      setSelectedIssue(response.data);
      setResolutionNote("");

      await fetchIssues();

      // Refresh activity history separately.
      try {
        const activityResponse = await apiFetch(
          `/issues/${selectedIssue._id}/activities?page=1&limit=50`
        );

        setActivities(
          Array.isArray(activityResponse.data)
            ? activityResponse.data
            : []
        );

        setActivityError("");
      } catch (err) {
        setActivityError(
          err.message || "Could not refresh the activity history."
        );
      }
    } catch (err) {
      setActionError(err.message || "Could not update the issue status.");
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Dashboard statistics.
  const totalIssues = issues.length;

  const assignedCount = issues.filter(
    (issue) => issue.status === "assigned"
  ).length;

  const inProgressCount = issues.filter(
    (issue) => issue.status === "in_progress"
  ).length;

  const resolvedCount = issues.filter(
    (issue) => issue.status === "resolved"
  ).length;

  const filteredIssues =
    filter === "all"
      ? issues
      : issues.filter((issue) => issue.status === filter);

  const stats = [
    {
      title: "Total Assigned Tasks",
      value: totalIssues,
      icon: ClipboardList,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Awaiting Work",
      value: assignedCount,
      icon: Clock,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "In Progress",
      value: inProgressCount,
      icon: AlertCircle,
      color: "bg-orange-100 text-orange-600",
    },
    {
      title: "Resolved",
      value: resolvedCount,
      icon: CheckCircle,
      color: "bg-green-100 text-green-600",
    },
  ];

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              Maintenance Dashboard
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Manage tasks assigned to your maintenance team.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Loading and error states */}
        {loading ? (
          <div className="flex justify-center py-16">
            <LoaderCircle className="h-9 w-9 animate-spin text-blue-600" />
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5">
            <p className="text-sm text-red-700">{error}</p>

            <button
              type="button"
              onClick={fetchIssues}
              className="mt-3 text-sm font-semibold text-red-700 underline"
            >
              Try again
            </button>
          </div>
        ) : (
          <>
            {/* Statistics */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {stats.map((stat) => (
                <StatCard key={stat.title} {...stat} />
              ))}
            </div>

            {/* Assigned tasks */}
            <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-5 py-4">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    My Assigned Tasks
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Open a task to view its details and update its progress.
                  </p>
                </div>

                <select
                  value={filter}
                  onChange={(event) => setFilter(event.target.value)}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 outline-none focus:border-blue-500"
                >
                  <option value="all">All tasks</option>
                  <option value="assigned">Assigned</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>

              {filteredIssues.length === 0 ? (
                <div className="px-5 py-14 text-center">
                  <ClipboardList className="mx-auto h-10 w-10 text-gray-300" />

                  <p className="mt-3 font-medium text-gray-700">
                    No tasks found
                  </p>

                  <p className="mt-1 text-sm text-gray-500">
                    Tasks assigned to your team will appear here.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {filteredIssues.map((issue) => (
                    <div
                      key={issue._id}
                      className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <h3 className="font-semibold text-gray-900">
                          {issue.title}
                        </h3>

                        <p className="mt-1 line-clamp-2 text-sm text-gray-500">
                          {issue.description}
                        </p>

                        <div className="mt-2 flex flex-wrap gap-3 text-xs text-gray-500">
                          <span>
                            Category: {formatText(issue.category)}
                          </span>

                          <span>
                            Location:{" "}
                            {issue.location?.address || "Not provided"}
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-3">
                        <StatusBadge status={issue.status} />

                        <button
                          type="button"
                          onClick={() => openIssueDetails(issue._id)}
                          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>

      {/* Issue details modal */}
      {(detailsLoading || selectedIssue || actionError) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-5 py-4">
              <h2 className="text-lg font-bold text-gray-900">
                Task Details
              </h2>

              <button
                type="button"
                onClick={() => {
                  setSelectedIssue(null);
                  setActionError("");
                }}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            {detailsLoading ? (
              <div className="flex justify-center py-16">
                <LoaderCircle className="h-8 w-8 animate-spin text-blue-600" />
              </div>
            ) : selectedIssue ? (
              <div className="space-y-6 p-5">
                {/* Issue information */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-xl font-bold text-gray-900">
                      {selectedIssue.title}
                    </h3>

                    <StatusBadge status={selectedIssue.status} />
                  </div>

                  <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-gray-600">
                    {selectedIssue.description}
                  </p>
                </div>

                {/* Issue image */}
                {selectedIssue.imageUrl && (
                  <div>
                    <h4 className="mb-2 text-sm font-semibold text-gray-800">
                      Report Image
                    </h4>

                    <div className="relative h-64 w-full overflow-hidden rounded-xl bg-gray-100">
                      <Image
                        src={selectedIssue.imageUrl}
                        alt="Issue report"
                        fill
                        unoptimized
                        sizes="(max-width: 768px) 100vw, 700px"
                        className="object-contain"
                      />
                    </div>
                  </div>
                )}

                {/* Issue details */}
                <div className="grid grid-cols-1 gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-gray-500">Category</p>

                    <p className="mt-1 text-sm font-medium text-gray-800">
                      {formatText(selectedIssue.category)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Priority</p>

                    <p className="mt-1 text-sm font-medium text-gray-800">
                      {formatText(selectedIssue.priority)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Department</p>

                    <p className="mt-1 text-sm font-medium text-gray-800">
                      {selectedIssue.assignedDepartment?.name || "Not provided"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Assigned Team</p>

                    <p className="mt-1 text-sm font-medium text-gray-800">
                      {selectedIssue.assignedTeam?.name || "Not provided"}
                    </p>
                  </div>

                  <div className="sm:col-span-2">
                    <p className="text-xs text-gray-500">Location</p>

                    <p className="mt-1 flex items-start gap-2 text-sm font-medium text-gray-800">
                      <MapPin size={16} className="mt-0.5 shrink-0" />

                      {selectedIssue.location?.address || "Not provided"}
                    </p>

                    {selectedIssue.location?.latitude != null &&
                      selectedIssue.location?.longitude != null && (
                        <a
                          href={`https://www.google.com/maps?q=${selectedIssue.location.latitude},${selectedIssue.location.longitude}`}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-2 inline-block text-sm font-medium text-blue-600 hover:underline"
                        >
                          Open location in Google Maps
                        </a>
                      )}
                  </div>

                  {selectedIssue.resolutionNote && (
                    <div className="sm:col-span-2">
                      <p className="text-xs text-gray-500">
                        Resolution Note
                      </p>

                      <p className="mt-1 text-sm text-gray-800">
                        {selectedIssue.resolutionNote}
                      </p>
                    </div>
                  )}
                </div>

                {/* Start work */}
                {selectedIssue.status === "assigned" && (
                  <div className="rounded-xl border border-purple-200 bg-purple-50 p-4">
                    <h4 className="font-semibold text-gray-900">
                      Ready to start?
                    </h4>

                    <p className="mt-1 text-sm text-gray-600">
                      Starting this task will change its status to In Progress.
                    </p>

                    <button
                      type="button"
                      disabled={updatingStatus}
                      onClick={() => updateStatus("in_progress")}
                      className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                    >
                      {updatingStatus ? (
                        <LoaderCircle size={16} className="animate-spin" />
                      ) : (
                        <Play size={16} />
                      )}

                      Start Work
                    </button>
                  </div>
                )}

                {/* Resolve issue */}
                {selectedIssue.status === "in_progress" && (
                  <div className="rounded-xl border border-orange-200 bg-orange-50 p-4">
                    <h4 className="font-semibold text-gray-900">
                      Complete this task
                    </h4>

                    <p className="mt-1 text-sm text-gray-600">
                      Add a short note describing the work completed.
                    </p>

                    <textarea
                      value={resolutionNote}
                      onChange={(event) =>
                        setResolutionNote(event.target.value)
                      }
                      rows={3}
                      placeholder="Describe the repair or maintenance work completed..."
                      className="mt-3 text-black w-full rounded-lg border border-gray-300 bg-white p-3 text-sm outline-none focus:border-blue-500"
                    />

                    <button
                      type="button"
                      disabled={updatingStatus || !resolutionNote.trim()}
                      onClick={() => updateStatus("resolved")}
                      className="mt-3 inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {updatingStatus ? (
                        <LoaderCircle size={16} className="animate-spin" />
                      ) : (
                        <Check size={16} />
                      )}

                      Mark as Resolved
                    </button>
                  </div>
                )}

                {/* Resolved message */}
                {selectedIssue.status === "resolved" && (
                  <div className="rounded-xl border border-green-200 bg-green-50 p-4">
                    <p className="flex items-center gap-2 font-semibold text-green-800">
                      <CheckCircle size={18} />
                      This task has been resolved.
                    </p>
                  </div>
                )}

                {actionError && (
                  <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    {actionError}
                  </p>
                )}

                {/* Activity history */}
                <section>
                  <h4 className="flex items-center gap-2 font-semibold text-gray-900">
                    <History size={18} />
                    Activity History
                  </h4>

                  {activityError ? (
                    <p className="mt-3 rounded-lg bg-yellow-50 p-3 text-sm text-yellow-800">
                      {activityError}
                    </p>
                  ) : activities.length === 0 ? (
                    <p className="mt-3 text-sm text-gray-500">
                      No activity history available yet.
                    </p>
                  ) : (
                    <div className="mt-4 space-y-4 border-l-2 border-gray-200 pl-4">
                      {activities.map((activity) => (
                        <div key={activity._id} className="relative">
                          <span className="absolute left-[-1.42rem] top-1 h-3 w-3 rounded-full border-2 border-white bg-blue-500" />

                          <p className="text-sm font-medium text-gray-800">
                            {formatText(activity.action)}
                          </p>

                          <p className="mt-1 text-sm text-gray-600">
                            {activity.description}
                          </p>

                          <p className="mt-1 text-xs text-gray-400">
                            {activity.createdAt
                              ? new Date(activity.createdAt).toLocaleString()
                              : ""}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            ) : (
              <div className="p-5">
                <p className="text-sm text-red-700">
                  {actionError || "Could not load this task."}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}