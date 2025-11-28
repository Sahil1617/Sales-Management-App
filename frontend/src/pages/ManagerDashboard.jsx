import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  HiUserGroup,
  HiUsers,
  HiClipboardList,
  HiChartPie,
  HiLogout,
  HiRefresh,
  HiArrowLeft,
  HiPlus,
  HiSearch,
  HiUserAdd,
  HiUserRemove,
  HiCheckCircle,
  HiXCircle,
  HiMail,
  HiPhone,
  HiCurrencyRupee,
  HiOfficeBuilding,
  HiCalendar,
} from "react-icons/hi";

// Small UI helpers (purely presentational)
const StatCard = ({ icon, label, value, accent = "from-blue-500 to-indigo-500" }) => (
  <div className="relative overflow-hidden bg-white/80 p-6 rounded-2xl border border-white/30 shadow group">
    <div
      className={`absolute -top-8 -right-8 w-28 h-28 rounded-full bg-gradient-to-br ${accent} opacity-10 group-hover:opacity-20 transition-opacity`}
    />
    <div className="flex items-center gap-3">
      <div className="p-3 rounded-xl bg-gradient-to-br from-gray-50 to-white border">
        {icon}
      </div>
      <div>
        <p className="text-sm text-gray-600">{label}</p>
        <p className="text-3xl font-bold text-gray-900">{value}</p>
      </div>
    </div>
  </div>
);

const EmptyState = ({ icon, title, subtitle }) => (
  <div className="flex flex-col items-center justify-center text-center py-12 bg-white/70 rounded-2xl border border-white/30 shadow">
    <div className="p-4 rounded-full bg-gray-100 text-gray-500 mb-3">
      {icon}
    </div>
    <h3 className="text-lg font-semibold text-gray-700">{title}</h3>
    {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
  </div>
);

// Manager Dashboard (summary)
export function ManagerLayout() {
  const [summary, setSummary] = useState({
    totals: { totalMembers: 0, totalJourneys: 0, totalVisits: 0 },
    companyData: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    import("../api")
      .then(({ default: api }) => {
        api
          .get("/manager/reports/summary")
          .then((res) => {
            if (mounted) setSummary(res.data);
          })
          .catch(() => {})
          .finally(() => setLoading(false));
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-6 lg:p-10">
      <div className="max-w-6xl mx-auto relative">
        {/* Decorative blobs */}
        <div className="absolute -z-10 -top-10 -right-10 w-48 h-48 bg-blue-200/30 rounded-full blur-2xl" />
        <div className="absolute -z-10 bottom-0 -left-10 w-64 h-64 bg-indigo-200/30 rounded-full blur-2xl" />

        <div className="flex items-center justify-between mb-7">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-white/80 border">
              <HiChartPie className="w-6 h-6 text-[#203B8F]" />
            </div>
            <div>
              <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-[#203B8F] to-[#9C51E0] bg-clip-text text-transparent">
                Manager Dashboard
              </h1>
              <p className="text-gray-600 mt-1">Overview of your team’s performance</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Link
              to="/manager/members"
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#203B8F] text-white rounded-lg hover:bg-[#1a2f75] shadow"
            >
              <HiUsers className="w-5 h-5" />
              Manage Team
            </Link>
            <button
              onClick={() => {
                localStorage.removeItem("token");
                window.location.href = "/login";
              }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200"
            >
              <HiLogout className="w-5 h-5" />
              Logout
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-48">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#203B8F] border-t-transparent" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <StatCard
                icon={<HiUserGroup className="w-6 h-6 text-[#203B8F]" />}
                label="Team Members"
                value={summary.totals.totalMembers}
                accent="from-blue-500 to-indigo-500"
              />
              <StatCard
                icon={<HiClipboardList className="w-6 h-6 text-indigo-600" />}
                label="Total Journeys"
                value={summary.totals.totalJourneys}
                accent="from-indigo-500 to-purple-500"
              />
              <StatCard
                icon={<HiCheckCircle className="w-6 h-6 text-green-600" />}
                label="Total Visits"
                value={summary.totals.totalVisits}
                accent="from-green-500 to-emerald-500"
              />
            </div>

            <div className="bg-white/80 p-6 rounded-2xl border border-white/30 shadow">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                  <span className="p-2 rounded-lg bg-blue-50">
                    <HiOfficeBuilding className="w-5 h-5 text-[#203B8F]" />
                  </span>
                  Company Performance
                </h2>
                <span className="text-xs text-gray-500">
                  Companies: {summary.companyData.length}
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-white/50">
                    <tr>
                      <th className="p-3 text-left text-sm font-semibold text-gray-700">
                        Company
                      </th>
                      <th className="p-3 text-left text-sm font-semibold text-gray-700">
                        Total Members
                      </th>
                      <th className="p-3 text-left text-sm font-semibold text-gray-700">
                        Total Visits
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {summary.companyData.map((c, idx) => (
                      <tr
                        key={idx}
                        className="hover:bg-gray-50/60 transition-colors"
                      >
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-500 text-white flex items-center justify-center text-sm font-bold">
                              {c.company?.charAt(0) || "C"}
                            </div>
                            <span className="font-medium text-gray-800">{c.company}</span>
                          </div>
                        </td>
                        <td className="p-3">
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-blue-50 text-blue-700">
                            <HiUsers />
                            {c.totalMembers}
                          </span>
                        </td>
                        <td className="p-3 font-semibold text-gray-900">
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-green-50 text-green-700">
                            <HiCheckCircle />
                            {c.visits}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {summary.companyData.length === 0 && (
                      <tr>
                        <td className="p-3" colSpan={3}>
                          <EmptyState
                            icon={<HiClipboardList className="w-6 h-6" />}
                            title="No data"
                            subtitle="Once your team starts visiting clients, performance will appear here."
                          />
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// Manager Members management (assign/unassign)
export function ManagerMembers() {
  const [members, setMembers] = useState([]);
  const [available, setAvailable] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [assignInput, setAssignInput] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [unassigning, setUnassigning] = useState(false);
  const [selected, setSelected] = useState({});
  const [newMember, setNewMember] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [creating, setCreating] = useState(false);

  const refresh = async () => {
    setLoading(true);
    const { default: api } = await import("../api");
    try {
      const res = await api.get("/manager/members");
      setMembers(res.data.members || []);
      const av = await api.get("/manager/available-members");
      setAvailable(av.data.members || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const handleAssign = async () => {
    const ids = assignInput.split(/[\,\s]+/).map((s) => s.trim()).filter(Boolean);
    if (ids.length === 0) return;
    setAssigning(true);
    const { default: api } = await import("../api");
    try {
      await api.post("/manager/members/assign", { memberIds: ids });
      setAssignInput("");
      await refresh();
    } catch (e) {
      alert(e.response?.data?.message || "Assign failed");
    } finally {
      setAssigning(false);
    }
  };

  const handleUnassign = async () => {
    const ids = Object.entries(selected).filter(([, v]) => v).map(([k]) => k);
    if (ids.length === 0) return;
    setUnassigning(true);
    const { default: api } = await import("../api");
    try {
      await api.post("/manager/members/unassign", { memberIds: ids });
      setSelected({});
      await refresh();
    } catch (e) {
      alert(e.response?.data?.message || "Unassign failed");
    } finally {
      setUnassigning(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-6 lg:p-10">
      <div className="max-w-5xl mx-auto relative">
        {/* Decorative blobs */}
        <div className="absolute -z-10 -top-10 -left-10 w-40 h-40 bg-blue-200/30 rounded-full blur-2xl" />
        <div className="absolute -z-10 bottom-10 -right-10 w-56 h-56 bg-indigo-200/30 rounded-full blur-2xl" />

        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-white/80 border">
              <HiUserGroup className="w-6 h-6 text-[#203B8F]" />
            </div>
            <div>
              <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-[#203B8F] to-[#9C51E0] bg-clip-text text-transparent">
                My Team
              </h1>
              <p className="text-gray-600 mt-1">
                Assign or unassign sales members to your group
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <Link
              to="/manager"
              className="inline-flex items-center gap-2 px-4 py-2 bg-white/80 border border-white/30 rounded-lg hover:bg-white"
            >
              <HiArrowLeft className="w-5 h-5" />
              Back to Dashboard
            </Link>
            <button
              onClick={refresh}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#203B8F] text-white rounded-lg hover:bg-[#1a2f75]"
            >
              <HiRefresh className="w-5 h-5" />
              Refresh
            </button>
          </div>
        </div>

        {/* Create member */}
        <div className="bg-white/80 p-5 rounded-2xl border border-white/30 shadow mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <span className="p-2 rounded-lg bg-blue-50">
              <HiUserAdd className="w-5 h-5 text-[#203B8F]" />
            </span>
            Create new sales member
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="relative">
              <div className="absolute inset-y-0 left-3 flex items-center text-gray-400">
                <HiUsers />
              </div>
              <input
                placeholder="Full Name"
                value={newMember.name}
                onChange={(e) =>
                  setNewMember((s) => ({ ...s, name: e.target.value }))
                }
                className="w-full pl-9 px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-3 flex items-center text-gray-400">
                <HiMail />
              </div>
              <input
                placeholder="Email"
                value={newMember.email}
                onChange={(e) =>
                  setNewMember((s) => ({ ...s, email: e.target.value }))
                }
                className="w-full pl-9 px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-3 flex items-center text-gray-400">
                <HiPhone />
              </div>
              <input
                placeholder="Phone"
                value={newMember.phone}
                onChange={(e) =>
                  setNewMember((s) => ({ ...s, phone: e.target.value }))
                }
                className="w-full pl-9 px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-3 flex items-center text-gray-400">
                <HiXCircle />
              </div>
              <input
                placeholder="Password"
                type="password"
                value={newMember.password}
                onChange={(e) =>
                  setNewMember((s) => ({ ...s, password: e.target.value }))
                }
                className="w-full pl-9 px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
          </div>
          <div className="mt-3">
            <button
              disabled={creating}
              onClick={async () => {
                if (!newMember.name || !newMember.email || !newMember.password)
                  return alert("Name, email, password required");
                setCreating(true);
                const { default: api } = await import("../api");
                try {
                  await api.post("/manager/members/create", newMember);
                  setNewMember({
                    name: "",
                    email: "",
                    phone: "",
                    password: "",
                  });
                  await refresh();
                } catch (e) {
                  alert(e.response?.data?.message || "Create failed");
                } finally {
                  setCreating(false);
                }
              }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#203B8F] text-white rounded-lg disabled:opacity-50"
            >
              <HiPlus className="w-5 h-5" />
              {creating ? "Creating..." : "Create & Assign"}
            </button>
          </div>
        </div>

        {/* Assign from list */}
        <div className="bg-white/80 p-5 rounded-2xl border border-white/30 shadow mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
            <span className="p-2 rounded-lg bg-blue-50">
              <HiClipboardList className="w-5 h-5 text-[#203B8F]" />
            </span>
            Assign existing members from list
          </h3>
          <div className="mb-3 relative">
            <div className="absolute inset-y-0 left-3 flex items-center text-gray-400">
              <HiSearch />
            </div>
            <input
              placeholder="Search by name/email/phone"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>
          <div className="max-h-64 overflow-y-auto border border-gray-200 rounded-lg">
            <table className="w-full">
              <thead className="bg-gray-50 sticky top-0">
                <tr>
                  <th className="p-2 text-left text-sm">Name</th>
                  <th className="p-2 text-left text-sm">Email</th>
                  <th className="p-2 text-left text-sm">Phone</th>
                  <th className="p-2 text-left text-sm"></th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {available
                  .filter(
                    (m) =>
                      m.name?.toLowerCase().includes(search.toLowerCase()) ||
                      m.email?.toLowerCase().includes(search.toLowerCase()) ||
                      (m.phone || "").includes(search)
                  )
                  .map((m) => (
                    <tr key={m._id} className="hover:bg-gray-50/60">
                      <td className="p-2">{m.name}</td>
                      <td className="p-2">{m.email}</td>
                      <td className="p-2">{m.phone || "-"}</td>
                      <td className="p-2 text-right">
                        <button
                          onClick={async () => {
                            const { default: api } = await import("../api");
                            try {
                              await api.post("/manager/members/assign", {
                                memberIds: [m._id],
                              });
                              await refresh();
                            } catch (e) {
                              alert("Assign failed");
                            }
                          }}
                          className="inline-flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 rounded-lg"
                        >
                          <HiUserAdd className="w-4 h-4" />
                          Assign
                        </button>
                      </td>
                    </tr>
                  ))}
                {available.length === 0 && (
                  <tr>
                    <td className="p-3" colSpan={4}>
                      <EmptyState
                        icon={<HiUsers className="w-6 h-6" />}
                        title="No available members"
                        subtitle="All members are already assigned."
                      />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Managed Members */}
        <div className="bg-white/80 p-5 rounded-2xl border border-white/30 shadow">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <span className="p-2 rounded-lg bg-blue-50">
                <HiUsers className="w-5 h-5 text-[#203B8F]" />
              </span>
              Managed Members
            </h2>
            <button
              disabled={unassigning}
              onClick={handleUnassign}
              className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg disabled:opacity-50"
            >
              <HiUserRemove className="w-5 h-5" />
              {unassigning ? "Unassigning..." : "Unassign Selected"}
            </button>
          </div>
          {loading ? (
            <div className="flex justify-center items-center h-40">
              <div className="animate-spin rounded-full h-10 w-10 border-4 border-[#203B8F] border-t-transparent" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-white/50">
                  <tr>
                    <th className="p-3">Select</th>
                    <th className="p-3 text-left">Name</th>
                    <th className="p-3 text-left">Email</th>
                    <th className="p-3 text-left">Phone</th>
                    <th className="p-3 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {members.map((m) => (
                    <tr key={m._id} className="hover:bg-gray-50/60">
                      <td className="p-3 text-center">
                        <input
                          type="checkbox"
                          checked={!!selected[m._id]}
                          onChange={(e) =>
                            setSelected((s) => ({ ...s, [m._id]: e.target.checked }))
                          }
                        />
                      </td>
                      <td className="p-3">{m.name}</td>
                      <td className="p-3">{m.email}</td>
                      <td className="p-3">{m.phone}</td>
                      <td className="p-3">
                        <Link
                          to={`/manager/report/${m._id}`}
                          className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-lg"
                        >
                          <HiClipboardList className="w-4 h-4" />
                          Report
                        </Link>
                      </td>
                    </tr>
                  ))}
                  {members.length === 0 && (
                    <tr>
                      <td className="p-3" colSpan={5}>
                        <EmptyState
                          icon={<HiUserGroup className="w-6 h-6" />}
                          title="No members managed yet"
                          subtitle="Assign members to your team to see them listed here."
                        />
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Manager per-member report page
export function ManagerMemberReport() {
  const params = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    import("../api")
      .then(({ default: api }) => {
        api
          .get(`/manager/reports/member/${params.id}`)
          .then((res) => {
            if (mounted) setData(res.data);
          })
          .catch(() => {})
          .finally(() => setLoading(false));
      });
    return () => {
      mounted = false;
    };
  }, [params.id]);

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#203B8F] border-t-transparent" />
      </div>
    );

  if (!data)
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-600">
        No data
      </div>
    );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-6 lg:p-10">
      <div className="max-w-5xl mx-auto bg-white/80 p-6 rounded-2xl border border-white/30 shadow relative">
        {/* Decorative accents */}
        <div className="absolute -z-10 -top-8 -right-8 w-40 h-40 bg-blue-200/30 rounded-full blur-2xl" />

        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-white/80 border">
              <HiUsers className="w-6 h-6 text-[#203B8F]" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">
              Report: {data.memberName}
            </h1>
          </div>
          <Link
            to="/manager/members"
            className="inline-flex items-center gap-2 px-4 py-2 bg-white/80 border border-white/30 rounded-lg"
          >
            <HiArrowLeft className="w-5 h-5" />
            Back
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <StatCard
            icon={<HiCheckCircle className="w-6 h-6 text-green-600" />}
            label="Total Visited"
            value={data.totalVisited}
            accent="from-green-500 to-emerald-500"
          />
          <StatCard
            icon={<HiOfficeBuilding className="w-6 h-6 text-indigo-600" />}
            label="Total Clients"
            value={data.clientsVisited?.length || 0}
            accent="from-indigo-500 to-purple-500"
          />
          <StatCard
            icon={<HiCalendar className="w-6 h-6 text-[#203B8F]" />}
            label="Weeks Recorded"
            value={data.weekly?.length || 0}
            accent="from-blue-500 to-indigo-500"
          />
        </div>

        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
            <span className="p-2 rounded-lg bg-blue-50">
              <HiClipboardList className="w-5 h-5 text-[#203B8F]" />
            </span>
            Recent Clients Visited
          </h2>
          <div className="overflow-x-auto rounded-xl border border-gray-200">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="p-2 text-left text-sm">Company</th>
                  <th className="p-2 text-left text-sm">Client</th>
                  <th className="p-2 text-left text-sm">Phone</th>
                  <th className="p-2 text-left text-sm">Budget</th>
                  <th className="p-2 text-left text-sm">Req</th>
                  <th className="p-2 text-left text-sm">Visited At</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {(data.clientsVisited || []).map((c, i) => (
                  <tr key={i} className="hover:bg-gray-50/70">
                    <td className="p-2">{c.companyName}</td>
                    <td className="p-2">{c.clientName}</td>
                    <td className="p-2">{c.clientPhone}</td>
                    <td className="p-2">
                      {c.budget ? (
                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs">
                          <HiCurrencyRupee />
                          {c.budget.toLocaleString("en-IN")}
                        </span>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="p-2">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-50 text-blue-700">
                        {c.requirementOption}
                      </span>
                    </td>
                    <td className="p-2">
                      {c.attendanceMarkedAt
                        ? new Date(c.attendanceMarkedAt).toLocaleString()
                        : "-"}
                    </td>
                  </tr>
                ))}
                {(data.clientsVisited || []).length === 0 && (
                  <tr>
                    <td className="p-3" colSpan={6}>
                      <EmptyState
                        icon={<HiOfficeBuilding className="w-6 h-6" />}
                        title="No visits"
                        subtitle="Once visits are recorded, they will appear here."
                      />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
            <span className="p-2 rounded-lg bg-blue-50">
              <HiChartPie className="w-5 h-5 text-[#203B8F]" />
            </span>
            Weekly Summary
          </h2>
          <div className="overflow-x-auto rounded-xl border border-gray-200">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="p-2 text-left text-sm">Year</th>
                  <th className="p-2 text-left text-sm">Week</th>
                  <th className="p-2 text-left text-sm">Count</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {(data.weekly || []).map((w, i) => (
                  <tr key={i} className="hover:bg-gray-50/70">
                    <td className="p-2">{w._id?.year}</td>
                    <td className="p-2">{w._id?.week}</td>
                    <td className="p-2 font-semibold">{w.count}</td>
                  </tr>
                ))}
                {(data.weekly || []).length === 0 && (
                  <tr>
                    <td className="p-3" colSpan={3}>
                      <EmptyState
                        icon={<HiCalendar className="w-6 h-6" />}
                        title="No data"
                        subtitle="Weekly stats will show up once there are visits."
                      />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}