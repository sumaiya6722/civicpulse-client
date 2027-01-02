"use client";

import { useEffect, useState } from "react";
import {
  Users,
  UserPlus,
  LoaderCircle,
  AlertCircle,
  CheckCircle,
  Building2,
  Wrench,
} from "lucide-react";

import { apiFetch } from "../../../lib/api";

export default function StaffPage() {
  const [staff, setStaff] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [teams, setTeams] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [accountTypeFilter, setAccountTypeFilter] = useState("all");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    accountType: "department",
    department: "",
    team: "",
  });

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Load staff and departments
  useEffect(() => {
    let ignore = false;

    const loadPageData = async () => {
      try {
        const [staffResponse, departmentResponse] = await Promise.all([
          apiFetch("/staff?limit=100"),
          apiFetch("/departments"),
        ]);

        if (!ignore) {
          setStaff(staffResponse.data || []);
          setDepartments(departmentResponse.data || []);
        }
      } catch (error) {

        if (!ignore && error instanceof Error) {
          setError(error.message || "Failed to load staff information.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadPageData();

    return () => {
      ignore = true;
    };
  }, []);

  // Load teams when a department is selected
  useEffect(() => {
    if (
      formData.accountType !== "maintenance" ||
      !formData.department
    ) {
      return;
    }

    let ignore = false;

    const fetchTeams = async () => {
      try {
        const response = await apiFetch(
          `/teams?department=${formData.department}`
        );

        if (!ignore) {
          setTeams(response.data || []);
        }
      } catch (error) {
        if (!ignore) {
          setError(error.message || "Failed to load maintenance teams.");
        }
      }
    };

    fetchTeams();

    return () => {
      ignore = true;
    };
  }, [formData.accountType, formData.department]);

  // Handle form inputs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      if (name === "accountType") {
        return {
          ...prev,
          accountType: value,
          department: "",
          team: "",
        };
      }

      if (name === "department") {
        return {
          ...prev,
          department: value,
          team: "",
        };
      }

      return {
        ...prev,
        [name]: value,
      };
    });

    if (name === "accountType" || name === "department") {
      setTeams([]);
    }
  };

  // Create staff account
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (
      formData.accountType === "department" &&
      !formData.department
    ) {
      setError("Please select a department.");
      return;
    }

    if (
      formData.accountType === "maintenance" &&
      (!formData.department || !formData.team)
    ) {
      setError("Please select both a department and a maintenance team.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        accountType: formData.accountType,
        ...(formData.accountType === "department" && {
          department: formData.department,
        }),
        ...(formData.accountType === "maintenance" && {
          department: formData.department,
          team: formData.team,
        }),
      };

      await apiFetch("/staff", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setMessage("Staff account created successfully.");

      setFormData({
        name: "",
        email: "",
        password: "",
        accountType: "department",
        department: "",
        team: "",
      });

      setTeams([]);

      const response = await apiFetch("/staff?limit=100");
      setStaff(response.data || []);
    } catch (error) {
      setError(error.message || "Failed to create staff account.");
    } finally {
      setSaving(false);
    }
  };

  const filteredStaff =
    accountTypeFilter === "all"
      ? staff
      : staff.filter(
        (member) => member.accountType === accountTypeFilter
      );

  return (

    <div className="min-h-screen bg-slate-50 p-5 text-slate-800 md:p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-700">
          <Users size={14} />
          CIVICPULSE MANAGEMENT
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
          Staff Management
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Create and manage department and maintenance staff accounts.
        </p>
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

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Create Staff Form */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-1">
          <div className="border-b border-slate-100 bg-cyan-50/60 px-6 py-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-100 text-cyan-700">
                <UserPlus size={22} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900">
                  Create Staff Account
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Add a new staff member
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 p-6">
            {/* Full Name */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Full Name
              </label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="Enter full name"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-50"
              />
            </div>

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Email Address
              </label>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="staff@example.com"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-50"
              />
            </div>

            {/* Password */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Temporary Password
              </label>

              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                minLength={8}
                placeholder="Enter a password"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-50"
              />
              <p className="mt-1.5 text-xs text-slate-400">
                Password must contain at least 8 characters.
              </p>
            </div>

            {/* Staff Type */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Staff Type
              </label>

              <select
                name="accountType"
                value={formData.accountType}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-50"
              >
                <option value="department">Department Staff</option>
                <option value="maintenance">Maintenance Staff</option>
              </select>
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
                <option value="">Select department</option>

                {departments
                  .filter((department) => department.isActive)
                  .map((department) => (
                    <option key={department._id} value={department._id}>
                      {department.name}
                    </option>
                  ))}
              </select>
            </div>

            {/* Maintenance Team */}
            {formData.accountType === "maintenance" && (
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Maintenance Team
                </label>

                <select
                  name="team"
                  value={formData.team}
                  onChange={handleChange}
                  required
                  disabled={!formData.department}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-50 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                >
                  <option value="">Select maintenance team</option>

                  {teams
                    .filter(
                      (team) =>
                        team.isActive &&
                        team.department?._id === formData.department
                    )
                    .map((team) => (
                      <option key={team._id} value={team._id}>
                        {team.name}
                      </option>
                    ))}
                </select>

                {!formData.department && (
                  <p className="mt-2 text-xs text-slate-400">
                    Select a department first to choose a maintenance team.
                  </p>
                )}
              </div>
            )}

            {/* Submit */}
            <div className="border-t border-slate-100 pt-5">
              <button
                type="submit"
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-cyan-600 focus:outline-none focus:ring-4 focus:ring-cyan-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <LoaderCircle size={17} className="animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  <>
                    <UserPlus size={17} />
                    Create Staff Account
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        {/* Staff List */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-2">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Registered Staff
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Manage your department and maintenance staff.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-xl border border-cyan-100 bg-cyan-50 px-3 py-2">
                <Users size={16} className="text-cyan-600" />
                <span className="text-sm font-semibold text-cyan-700">
                  {filteredStaff.length} Staff
                </span>
              </div>

              <select
                value={accountTypeFilter}
                onChange={(e) => setAccountTypeFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-50"
              >
                <option value="all">All Staff</option>
                <option value="department">Department Staff</option>
                <option value="maintenance">Maintenance Staff</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <LoaderCircle className="animate-spin text-cyan-500" size={34} />
              <span className="mt-3 text-sm font-medium text-slate-500">
                Loading staff...
              </span>
            </div>
          ) : filteredStaff.length === 0 ? (
            <div className="px-5 py-20 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-500">
                <Users size={32} />
              </div>

              <p className="font-semibold text-slate-800">
                No staff members found
              </p>
              <p className="mt-2 text-sm text-slate-500">
                Staff accounts will appear here after creation.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-162.5 text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Staff Member</th>
                    <th className="px-6 py-4 font-semibold">Account Type</th>
                    <th className="px-6 py-4 font-semibold">Department</th>
                    <th className="px-6 py-4 font-semibold">Team</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredStaff.map((member) => (
                    <tr
                      key={member.id}
                      className="transition-colors hover:bg-cyan-50/40"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cyan-50 font-bold text-cyan-700">
                            {member.name?.charAt(0)?.toUpperCase() || "S"}
                          </div>

                          <div>
                            <p className="font-semibold text-slate-800">
                              {member.name}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {member.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${member.accountType === "department"
                              ? "bg-cyan-50 text-cyan-700 ring-1 ring-cyan-200"
                              : "bg-violet-50 text-violet-700 ring-1 ring-violet-200"
                            }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${member.accountType === "department"
                                ? "bg-cyan-500"
                                : "bg-violet-500"
                              }`}
                          />
                          {member.accountType === "department"
                            ? "Department"
                            : "Maintenance"}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-slate-600">
                        <div className="flex items-center gap-2">
                          <Building2 size={16} className="shrink-0 text-cyan-600" />
                          {member.department?.name || "—"}
                        </div>
                      </td>

                      <td className="px-6 py-5 text-slate-600">
                        <div className="flex items-center gap-2">
                          <Wrench size={16} className="shrink-0 text-cyan-600" />
                          {member.team?.name || "—"}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>

  );
}
