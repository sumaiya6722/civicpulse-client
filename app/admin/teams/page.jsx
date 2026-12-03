
"use client";

import { useEffect, useState } from "react";
import {
  Wrench,
  Plus,
  Pencil,
  Ban,
  X,
  Building2,
  LoaderCircle,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

import { apiFetch } from "../../../lib/api";

export default function TeamsPage() {
  const [teams, setTeams] = useState([]);
  const [departments, setDepartments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    department: "",
  });

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Load teams and departments
  useEffect(() => {
    let ignore = false;

    const fetchPageData = async () => {
      try {
        const [teamResponse, departmentResponse] = await Promise.all([
          apiFetch("/teams"),
          apiFetch("/departments"),
        ]);

        if (!ignore) {
          setTeams(teamResponse.data || []);
          setDepartments(departmentResponse.data || []);
        }
      } catch (error) {
        if (!ignore) {
          setError(error.message || "Failed to load maintenance teams.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchPageData();

    return () => {
      ignore = true;
    };
  }, []);

  // Handle form inputs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Open create form
  const openCreateForm = () => {
    setEditingId(null);

    setFormData({
      name: "",
      description: "",
      department: "",
    });

    setError("");
    setMessage("");
    setShowForm(true);
  };

  // Open edit form
  const openEditForm = (team) => {
    setEditingId(team._id);

    setFormData({
      name: team.name,
      description: team.description || "",
      department: team.department?._id || team.department || "",
    });

    setError("");
    setMessage("");
    setShowForm(true);
  };

  // Create or update team
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      if (editingId) {
        await apiFetch(`/teams/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(formData),
        });

        setMessage("Maintenance team updated successfully.");
      } else {
        await apiFetch("/teams", {
          method: "POST",
          body: JSON.stringify(formData),
        });

        setMessage("Maintenance team created successfully.");
      }

      setShowForm(false);
      setEditingId(null);

      setFormData({
        name: "",
        description: "",
        department: "",
      });

      const response = await apiFetch("/teams");
      setTeams(response.data || []);
    } catch (error) {
      setError(error.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  // Deactivate team
  const handleDeactivate = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to deactivate this maintenance team?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await apiFetch(`/teams/${id}/deactivate`, {
        method: "PATCH",
      });

      setTeams((prev) =>
        prev.map((team) =>
          team._id === id ? { ...team, isActive: false } : team
        )
      );

      setMessage("Maintenance team deactivated successfully.");
    } catch (error) {
      setError(error.message || "Failed to deactivate maintenance team.");
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);

    setFormData({
      name: "",
      description: "",
      department: "",
    });
  };

  return (

    <div className="min-h-screen bg-slate-50 p-5 text-slate-800 md:p-8">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-700">
            <Wrench size={14} />
            CIVICPULSE MANAGEMENT
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
            Maintenance Team Management
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Create, organize, and manage teams assigned to departments.
          </p>
        </div>

        <button
          onClick={openCreateForm}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-cyan-200 transition hover:bg-cyan-600 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-cyan-100"
        >
          <Plus size={19} />
          Add Team
        </button>
      </div>

      {/* Feedback */}
      {error && (
        <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="shrink-0" />
          {error}
        </div>
      )}

      {message && (
        <div className="mb-5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle size={19} className="shrink-0" />
          {message}
        </div>
      )}

      {/* Create / Edit form */}
      {showForm && (
        <div className="mb-8 overflow-hidden rounded-2xl border border-cyan-100 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 bg-cyan-50/60 px-6 py-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {editingId ? "Edit Maintenance Team" : "Create Maintenance Team"}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Provide the team details and assign it to a department.
              </p>
            </div>

            <button
              onClick={closeForm}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-white hover:text-slate-700"
              aria-label="Close form"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 p-6">
            {/* Team Name */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Team Name
              </label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Road Repair Team"
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-50"
              />
            </div>

            {/* Department */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Department
              </label>

              <select
                name="department"
                value={formData.department}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-50"
              >
                <option value="">Select a department</option>

                {departments
                  .filter((department) => department.isActive)
                  .map((department) => (
                    <option key={department._id} value={department._id}>
                      {department.name}
                    </option>
                  ))}
              </select>

              {departments.filter((department) => department.isActive).length === 0 && (
                <p className="mt-2 flex items-center gap-2 text-xs text-red-500">
                  <AlertCircle size={14} />
                  No active departments available. Create or activate a department first.
                </p>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Description
              </label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                placeholder="Describe the responsibilities of this team..."
                className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-50"
              />
            </div>

            {/* Form Actions */}
            <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-5">
              <button
                type="submit"
                disabled={
                  saving ||
                  departments.filter((department) => department.isActive).length === 0
                }
                className="rounded-xl bg-cyan-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-cyan-600 focus:outline-none focus:ring-4 focus:ring-cyan-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Save Changes"
                    : "Create Team"}
              </button>

              <button
                type="button"
                onClick={closeForm}
                className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Teams List */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              All Maintenance Teams
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Manage teams and their assigned departments.
            </p>
          </div>

          <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-cyan-100 bg-cyan-50 px-4 py-2">
            <Wrench size={17} className="text-cyan-600" />
            <span className="text-sm font-semibold text-cyan-700">
              {teams.length} Teams
            </span>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <LoaderCircle className="animate-spin text-cyan-500" size={34} />
            <span className="mt-3 text-sm font-medium text-slate-500">
              Loading maintenance teams...
            </span>
          </div>
        ) : teams.length === 0 ? (
          <div className="px-5 py-20 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-500">
              <Wrench size={32} />
            </div>

            <p className="font-semibold text-slate-800">
              No maintenance teams found
            </p>
            <p className="mt-2 text-sm text-slate-500">
              Create your first maintenance team to get started.
            </p>

            <button
              onClick={openCreateForm}
              className="mt-5 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-600"
            >
              Add your first team
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-187.5 text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-4 font-semibold">Team</th>
                  <th className="px-6 py-4 font-semibold">Department</th>
                  <th className="px-6 py-4 font-semibold">Description</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {teams.map((team) => (
                  <tr
                    key={team._id}
                    className="transition-colors hover:bg-cyan-50/40"
                  >
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600">
                          <Wrench size={20} />
                        </div>

                        <span className="font-semibold text-slate-800">
                          {team.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2 text-slate-600">
                        <Building2 size={16} className="shrink-0 text-cyan-600" />
                        <span>
                          {team.department?.name || "Department unavailable"}
                        </span>
                      </div>
                    </td>

                    <td className="max-w-xs px-6 py-5 leading-relaxed text-slate-500">
                      {team.description || "No description provided"}
                    </td>

                    <td className="px-6 py-5">
                      <span
                        className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${team.isActive
                            ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                            : "bg-slate-100 text-slate-500 ring-1 ring-slate-200"
                          }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${team.isActive ? "bg-emerald-500" : "bg-slate-400"
                            }`}
                        />
                        {team.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-6 py-5">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEditForm(team)}
                          className="rounded-lg border border-cyan-100 bg-white p-2.5 text-cyan-700 transition hover:border-cyan-300 hover:bg-cyan-50"
                          title="Edit team"
                        >
                          <Pencil size={17} />
                        </button>

                        {team.isActive && (
                          <button
                            onClick={() => handleDeactivate(team._id)}
                            className="rounded-lg border border-red-100 bg-white p-2.5 text-red-500 transition hover:border-red-200 hover:bg-red-50"
                            title="Deactivate team"
                          >
                            <Ban size={17} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>

  );
}
