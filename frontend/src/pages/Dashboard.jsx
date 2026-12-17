import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiUsers,
  FiLayers,
  FiAward,
  FiFileText,
  FiArrowRight,
  FiRefreshCw,
  FiTrendingUp,
  FiShield,
  FiAlertCircle,
} from 'react-icons/fi';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage, studentsAPI } from '../services/api';

export default function Dashboard() {
  const { user, isAdmin, notifyError } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await studentsAPI.getAll();
      setStudents(data);
    } catch (err) {
      const message = getErrorMessage(err, 'Failed to load dashboard data.');
      setError(message);
      notifyError(message);
    } finally {
      setLoading(false);
    }
  }, [notifyError]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const stats = useMemo(() => {
    const totalStudents = students.length;

    const deptMap = {};
    let totalMarks = 0;
    let highestMarks = 0;
    let passedCount = 0;

    students.forEach((s) => {
      const marks = Number(s.marks) || 0;
      totalMarks += marks;
      if (marks > highestMarks) highestMarks = marks;
      if (marks >= 40) passedCount += 1;

      const dept = s.department?.trim() || 'Unassigned';
      if (!deptMap[dept]) {
        deptMap[dept] = { name: dept, count: 0, totalMarks: 0 };
      }
      deptMap[dept].count += 1;
      deptMap[dept].totalMarks += marks;
    });

    const departments = Object.values(deptMap)
      .map((d) => ({
        ...d,
        avgMarks: d.count ? (d.totalMarks / d.count).toFixed(1) : '0.0',
        percentage: totalStudents ? Math.round((d.count / totalStudents) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);

    const averageMarks = totalStudents
      ? (totalMarks / totalStudents).toFixed(1)
      : '0.0';

    const passRate = totalStudents
      ? Math.round((passedCount / totalStudents) * 100)
      : 0;

    // Performance brackets
    const brackets = [
      {
        label: 'Distinction (80 - 100)',
        count: students.filter((s) => s.marks >= 80).length,
        color: 'bg-emerald-500',
      },
      {
        label: 'First Class (60 - 79)',
        count: students.filter((s) => s.marks >= 60 && s.marks < 80).length,
        color: 'bg-blue-600',
      },
      {
        label: 'Average (40 - 59)',
        count: students.filter((s) => s.marks >= 40 && s.marks < 60).length,
        color: 'bg-amber-500',
      },
      {
        label: 'Below 40',
        count: students.filter((s) => s.marks < 40).length,
        color: 'bg-red-500',
      },
    ];

    // Most recent students (reverse chronological if createdAt exists, otherwise latest added in array)
    const recentStudents = [...students]
      .sort((a, b) => {
        if (a.createdAt && b.createdAt) {
          return new Date(b.createdAt) - new Date(a.createdAt);
        }
        return 0;
      })
      .slice(0, 5);

    return {
      totalStudents,
      totalDepartments: departments.length,
      averageMarks,
      highestMarks,
      passRate,
      departments,
      brackets,
      recentStudents,
    };
  }, [students]);

  const statCards = [
    {
      title: 'Total Students',
      value: stats.totalStudents,
      subtitle: 'Enrolled records in MongoDB',
      icon: FiUsers,
      iconBg: 'bg-blue-50 text-blue-600',
    },
    {
      title: 'Total Departments',
      value: stats.totalDepartments,
      subtitle: 'Active academic departments',
      icon: FiLayers,
      iconBg: 'bg-indigo-50 text-indigo-600',
    },
    {
      title: 'Average Marks',
      value: `${stats.averageMarks}%`,
      subtitle: `Highest score: ${stats.highestMarks}/100`,
      icon: FiAward,
      iconBg: 'bg-emerald-50 text-emerald-600',
    },
    {
      title: 'Student Records',
      value: `${stats.passRate}% Pass`,
      subtitle: `${stats.totalStudents} total records verified`,
      icon: FiFileText,
      iconBg: 'bg-sky-50 text-sky-600',
    },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex flex-1 flex-col min-w-0">
        <Navbar
          title={isAdmin ? 'Admin Dashboard' : 'Student Dashboard'}
          subtitle={`Welcome back, ${user?.name || 'User'} — real-time overview`}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 space-y-6">
          {/* Role Info Banner */}
          <div className="card flex flex-col justify-between gap-4 bg-gradient-to-r from-blue-600 to-blue-700 p-5 text-white sm:flex-row sm:items-center border-none shadow-md">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/15">
                <FiShield className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold">
                  {isAdmin
                    ? 'Administrator Workspace'
                    : 'Student Portal Workspace'}
                </h2>
                <p className="mt-0.5 text-xs text-blue-100 sm:text-sm">
                  {isAdmin
                    ? 'You have full access to view, add, edit, filter, and delete student records.'
                    : 'You can browse student records, view student profiles, search, and filter data (read-only access).'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={fetchDashboardData}
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/25 disabled:opacity-60"
              >
                <FiRefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
              <Link
                to="/students"
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-blue-700 shadow-sm transition-colors hover:bg-blue-50"
              >
                <span>Manage Students</span>
                <FiArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Error State */}
          {error && (
            <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2.5">
                <FiAlertCircle className="h-5 w-5 shrink-0" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={fetchDashboardData}
                className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Top 4 KPI Stat Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="card p-5 transition-all duration-150 hover:shadow-md"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        {card.title}
                      </p>
                      {loading ? (
                        <div className="mt-2 h-8 w-20 animate-pulse rounded bg-slate-200" />
                      ) : (
                        <p className="mt-1.5 text-2xl font-bold text-slate-900">
                          {card.value}
                        </p>
                      )}
                      <p className="mt-1 text-xs text-slate-500">{card.subtitle}</p>
                    </div>
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.iconBg}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Main Grid: Recent Students & Student Statistics */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Recent Students (2 cols) */}
            <div className="card lg:col-span-2 flex flex-col">
              <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Recent Students
                  </h2>
                  <p className="text-xs text-slate-500">
                    Latest student records from your database
                  </p>
                </div>
                <Link
                  to="/students"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  <span>View all</span>
                  <FiArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {loading ? (
                <div className="divide-y divide-slate-100 p-6 space-y-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-4 animate-pulse pt-2">
                      <div className="h-9 w-9 rounded-full bg-slate-200" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3.5 w-1/3 rounded bg-slate-200" />
                        <div className="h-3 w-1/2 rounded bg-slate-100" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : stats.recentStudents.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center p-10 text-center">
                  <p className="text-sm font-medium text-slate-700">
                    No student records available yet.
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {isAdmin
                      ? 'Go to the Students page to add your first student.'
                      : 'Records will appear once an administrator adds students.'}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
                    <thead className="bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-6 py-3">Student</th>
                        <th className="px-6 py-3">Department</th>
                        <th className="px-6 py-3">City</th>
                        <th className="px-6 py-3 text-right">Marks</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {stats.recentStudents.map((student) => (
                        <tr
                          key={student._id}
                          className="transition-colors hover:bg-blue-50/40"
                        >
                          <td className="px-6 py-3.5">
                            <Link
                              to={`/students/${student._id}`}
                              className="flex items-center gap-3 group"
                            >
                              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                {student.name?.charAt(0)?.toUpperCase() || 'S'}
                              </div>
                              <div>
                                <p className="font-semibold text-slate-900 group-hover:text-blue-600">
                                  {student.name}
                                </p>
                                <p className="text-xs text-slate-500">
                                  {student.email}
                                </p>
                              </div>
                            </Link>
                          </td>
                          <td className="px-6 py-3.5">
                            <span className="inline-flex rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                              {student.department}
                            </span>
                          </td>
                          <td className="px-6 py-3.5 text-slate-600">
                            {student.city}
                          </td>
                          <td className="px-6 py-3.5 text-right font-semibold text-slate-900">
                            {student.marks} / 100
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Student Statistics (1 col) */}
            <div className="card flex flex-col">
              <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Student Statistics
                  </h2>
                  <p className="text-xs text-slate-500">
                    Department &amp; score distribution
                  </p>
                </div>
                <FiTrendingUp className="h-5 w-5 text-blue-600" />
              </div>

              <div className="flex-1 space-y-6 p-6">
                {/* Department Breakdown */}
                <div>
                  <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    By Department
                  </h3>
                  {loading ? (
                    <div className="space-y-3 animate-pulse">
                      <div className="h-4 w-full rounded bg-slate-200" />
                      <div className="h-4 w-4/5 rounded bg-slate-200" />
                      <div className="h-4 w-3/5 rounded bg-slate-200" />
                    </div>
                  ) : stats.departments.length === 0 ? (
                    <p className="text-xs text-slate-500">No department data yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {stats.departments.slice(0, 5).map((dept) => (
                        <div key={dept.name}>
                          <div className="mb-1 flex items-center justify-between text-xs">
                            <span className="font-medium text-slate-700 truncate pr-2">
                              {dept.name}
                            </span>
                            <span className="shrink-0 text-slate-500">
                              {dept.count} ({dept.avgMarks}% avg)
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-blue-600 transition-all duration-300"
                              style={{ width: `${dept.percentage}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Performance Distribution */}
                <div className="border-t border-slate-100 pt-5">
                  <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Marks Distribution
                  </h3>
                  <div className="space-y-2.5">
                    {stats.brackets.map((item) => {
                      const pct = stats.totalStudents
                        ? Math.round((item.count / stats.totalStudents) * 100)
                        : 0;
                      return (
                        <div key={item.label}>
                          <div className="mb-1 flex items-center justify-between text-xs">
                            <span className="text-slate-600">{item.label}</span>
                            <span className="font-semibold text-slate-800">
                              {item.count} ({pct}%)
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={`h-full rounded-full ${item.color} transition-all duration-300`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
