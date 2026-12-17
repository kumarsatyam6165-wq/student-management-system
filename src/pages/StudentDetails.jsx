import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  FiArrowLeft,
  FiMail,
  FiMapPin,
  FiBook,
  FiCalendar,
  FiAward,
  FiEdit2,
  FiTrash2,
  FiAlertCircle,
  FiAlertTriangle,
} from 'react-icons/fi';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import StudentForm from '../components/StudentForm';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage, studentsAPI } from '../services/api';

export default function StudentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin, notifySuccess, notifyError } = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editOpen, setEditOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchStudent = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await studentsAPI.getById(id);
      if (!data || !data._id) {
        throw new Error('Student record not found.');
      }
      setStudent(data);
    } catch (err) {
      const msg = getErrorMessage(err, 'Unable to load student details.');
      setError(msg);
      notifyError(msg);
    } finally {
      setLoading(false);
    }
  }, [id, notifyError]);

  useEffect(() => {
    fetchStudent();
  }, [fetchStudent]);

  const handleUpdate = async (payload) => {
    if (!isAdmin || !student?._id) return;
    setSubmitting(true);
    try {
      const updated = await studentsAPI.update(student._id, payload);
      setStudent(updated?._id ? updated : { ...student, ...payload });
      notifySuccess(`${payload.name} updated successfully.`);
      setEditOpen(false);
    } catch (err) {
      const msg = getErrorMessage(err, 'Failed to update student.');
      notifyError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!isAdmin || !student?._id) return;
    setDeleting(true);
    try {
      await studentsAPI.remove(student._id);
      notifySuccess(`${student.name} deleted successfully.`);
      navigate('/students', { replace: true });
    } catch (err) {
      const msg = getErrorMessage(err, 'Failed to delete student.');
      notifyError(msg);
      setDeleting(false);
    }
  };

  const getPerformanceLabel = (marks) => {
    if (marks >= 80) return { label: 'Distinction', color: 'text-emerald-700 bg-emerald-50 ring-emerald-200' };
    if (marks >= 60) return { label: 'First Class', color: 'text-blue-700 bg-blue-50 ring-blue-200' };
    if (marks >= 40) return { label: 'Pass', color: 'text-amber-700 bg-amber-50 ring-amber-200' };
    return { label: 'Needs Improvement', color: 'text-red-700 bg-red-50 ring-red-200' };
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex flex-1 flex-col min-w-0">
        <Navbar
          title="Student Details"
          subtitle="Complete academic and personal profile"
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link to="/students" className="btn-secondary">
              <FiArrowLeft className="h-4 w-4" />
              <span>Back to Students</span>
            </Link>

            {isAdmin && student && !loading && (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditOpen(true)}
                  className="btn-primary"
                >
                  <FiEdit2 className="h-4 w-4" />
                  <span>Edit Student</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteOpen(true)}
                  className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 shadow-sm transition-colors hover:bg-red-50"
                >
                  <FiTrash2 className="h-4 w-4" />
                  <span>Delete</span>
                </button>
              </div>
            )}
          </div>

          {loading ? (
            <div className="card p-8 animate-pulse space-y-6">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-2xl bg-slate-200" />
                <div className="space-y-2">
                  <div className="h-5 w-48 rounded bg-slate-200" />
                  <div className="h-4 w-32 rounded bg-slate-100" />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-20 rounded-xl bg-slate-100" />
                ))}
              </div>
            </div>
          ) : error ? (
            <div className="card p-8 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
                <FiAlertCircle className="h-6 w-6" />
              </div>
              <h2 className="text-base font-bold text-slate-900">
                Could not load student record
              </h2>
              <p className="mt-1 text-sm text-slate-500">{error}</p>
              <div className="mt-5 flex justify-center gap-3">
                <button type="button" onClick={fetchStudent} className="btn-primary">
                  Retry
                </button>
                <Link to="/students" className="btn-secondary">
                  Return to List
                </Link>
              </div>
            </div>
          ) : student ? (
            <div className="space-y-6">
              {/* Profile Header Card */}
              <div className="card p-6 sm:p-8">
                <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-4">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-2xl font-bold text-white shadow-sm">
                      {student.name?.charAt(0)?.toUpperCase() || 'S'}
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                        {student.name}
                      </h2>
                      <p className="mt-0.5 text-sm text-slate-500">{student.email}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center rounded-md bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 ring-1 ring-blue-200">
                          {student.department}
                        </span>
                        {(() => {
                          const perf = getPerformanceLabel(student.marks);
                          return (
                            <span
                              className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold ring-1 ${perf.color}`}
                            >
                              {perf.label}
                            </span>
                          );
                        })()}
                      </div>
                    </div>
                  </div>

                  {/* Marks Summary Box */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-4 sm:min-w-[190px]">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Overall Marks
                    </p>
                    <p className="mt-1 text-3xl font-bold text-blue-600">
                      {student.marks}
                      <span className="text-base font-medium text-slate-400">
                        {' '}
                        / 100
                      </span>
                    </p>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-blue-600 transition-all duration-300"
                        style={{
                          width: `${Math.min(100, Math.max(0, student.marks))}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Details Grid */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="card p-5">
                  <div className="flex items-center gap-3 text-slate-500">
                    <FiMail className="h-4 w-4 text-blue-600" />
                    <span className="text-xs font-semibold uppercase tracking-wider">
                      Email Address
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-slate-900 break-all">
                    {student.email}
                  </p>
                </div>

                <div className="card p-5">
                  <div className="flex items-center gap-3 text-slate-500">
                    <FiCalendar className="h-4 w-4 text-blue-600" />
                    <span className="text-xs font-semibold uppercase tracking-wider">
                      Age
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-slate-900">
                    {student.age} years old
                  </p>
                </div>

                <div className="card p-5">
                  <div className="flex items-center gap-3 text-slate-500">
                    <FiMapPin className="h-4 w-4 text-blue-600" />
                    <span className="text-xs font-semibold uppercase tracking-wider">
                      City
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-slate-900">
                    {student.city}
                  </p>
                </div>

                <div className="card p-5">
                  <div className="flex items-center gap-3 text-slate-500">
                    <FiBook className="h-4 w-4 text-blue-600" />
                    <span className="text-xs font-semibold uppercase tracking-wider">
                      Department
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-slate-900">
                    {student.department}
                  </p>
                </div>

                <div className="card p-5">
                  <div className="flex items-center gap-3 text-slate-500">
                    <FiAward className="h-4 w-4 text-blue-600" />
                    <span className="text-xs font-semibold uppercase tracking-wider">
                      Score Percentage
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-slate-900">
                    {student.marks}%
                  </p>
                </div>

                <div className="card p-5">
                  <div className="flex items-center gap-3 text-slate-500">
                    <FiCalendar className="h-4 w-4 text-blue-600" />
                    <span className="text-xs font-semibold uppercase tracking-wider">
                      Record ID
                    </span>
                  </div>
                  <p className="mt-2 truncate font-mono text-xs font-medium text-slate-600">
                    {student._id}
                  </p>
                </div>
              </div>
            </div>
          ) : null}
        </main>
      </div>

      {/* Edit Modal (Admin only) */}
      {isAdmin && (
        <StudentForm
          isOpen={editOpen}
          onClose={() => !submitting && setEditOpen(false)}
          onSubmit={handleUpdate}
          initialData={student}
          submitting={submitting}
        />
      )}

      {/* Delete Confirmation Modal (Admin only) */}
      {isAdmin && deleteOpen && student && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
                <FiAlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Delete Student Record
                </h3>
                <p className="mt-1.5 text-sm text-slate-600">
                  Are you sure you want to permanently remove{' '}
                  <span className="font-semibold text-slate-900">
                    {student.name}
                  </span>
                  ?
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteOpen(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? 'Deleting...' : 'Delete Record'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
