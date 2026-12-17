import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FiPlus,
  FiSearch,
  FiRefreshCw,
  FiRotateCcw,
  FiAlertTriangle,
  FiAlertCircle,
} from 'react-icons/fi';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import StudentTable from '../components/StudentTable';
import StudentForm from '../components/StudentForm';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage, studentsAPI } from '../services/api';

export default function Students() {
  const { isAdmin, notifySuccess, notifyError } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Search, Filters & Sort
  const [searchQuery, setSearchQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [ageFilter, setAgeFilter] = useState('');
  const [marksSort, setMarksSort] = useState('none'); // 'none' | 'asc' | 'desc'

  // Add / Edit Modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Delete Confirmation Modal state
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await studentsAPI.getAll();
      setStudents(data);
    } catch (err) {
      const msg = getErrorMessage(err, 'Failed to fetch students.');
      setError(msg);
      notifyError(msg);
    } finally {
      setLoading(false);
    }
  }, [notifyError]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  // Dynamic filter dropdown options derived from live MongoDB data
  const filterOptions = useMemo(() => {
    const cities = Array.from(
      new Set(students.map((s) => s.city?.trim()).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b));

    const departments = Array.from(
      new Set(students.map((s) => s.department?.trim()).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b));

    const ages = Array.from(
      new Set(students.map((s) => s.age).filter((a) => !Number.isNaN(a) && a > 0))
    ).sort((a, b) => a - b);

    return { cities, departments, ages };
  }, [students]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = students.filter((student) => {
      const matchesSearch =
        !q ||
        student.name.toLowerCase().includes(q) ||
        student.email.toLowerCase().includes(q) ||
        student.city.toLowerCase().includes(q) ||
        student.department.toLowerCase().includes(q);

      const matchesCity =
        !cityFilter ||
        student.city.toLowerCase() === cityFilter.toLowerCase();

      const matchesDepartment =
        !departmentFilter ||
        student.department.toLowerCase() === departmentFilter.toLowerCase();

      const matchesAge =
        !ageFilter || Number(student.age) === Number(ageFilter);

      return matchesSearch && matchesCity && matchesDepartment && matchesAge;
    });

    if (marksSort === 'asc') {
      return [...filtered].sort((a, b) => a.marks - b.marks);
    }
    if (marksSort === 'desc') {
      return [...filtered].sort((a, b) => b.marks - a.marks);
    }
    return filtered;
  }, [students, searchQuery, cityFilter, departmentFilter, ageFilter, marksSort]);

  const hasActiveFilters = Boolean(
    searchQuery || cityFilter || departmentFilter || ageFilter || marksSort !== 'none'
  );

  const handleClearFilters = () => {
    setSearchQuery('');
    setCityFilter('');
    setDepartmentFilter('');
    setAgeFilter('');
    setMarksSort('none');
  };

  const handleOpenAddModal = () => {
    if (!isAdmin) return;
    setEditingStudent(null);
    setFormOpen(true);
  };

  const handleOpenEditModal = (student) => {
    if (!isAdmin) return;
    setEditingStudent(student);
    setFormOpen(true);
  };

  const handleFormSubmit = async (payload) => {
    if (!isAdmin) return;
    setSubmitting(true);
    try {
      if (editingStudent?._id) {
        const updated = await studentsAPI.update(editingStudent._id, payload);
        setStudents((prev) =>
          prev.map((s) =>
            s._id === editingStudent._id
              ? updated?._id
                ? updated
                : { ...s, ...payload }
              : s
          )
        );
        notifySuccess(`${payload.name} updated successfully.`);
      } else {
        const created = await studentsAPI.create(payload);
        if (created?._id) {
          setStudents((prev) => [created, ...prev]);
        } else {
          await fetchStudents();
        }
        notifySuccess(`${payload.name} added successfully.`);
      }
      setFormOpen(false);
      setEditingStudent(null);
    } catch (err) {
      const msg = getErrorMessage(
        err,
        editingStudent ? 'Failed to update student.' : 'Failed to add student.'
      );
      notifyError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!isAdmin || !studentToDelete?._id) return;
    setDeleting(true);
    try {
      await studentsAPI.remove(studentToDelete._id);
      setStudents((prev) => prev.filter((s) => s._id !== studentToDelete._id));
      notifySuccess(`${studentToDelete.name} deleted successfully.`);
      setStudentToDelete(null);
    } catch (err) {
      const msg = getErrorMessage(err, 'Failed to delete student.');
      notifyError(msg);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex flex-1 flex-col min-w-0">
        <Navbar
          title="Student Management"
          subtitle="Browse, search, filter, and manage student records"
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 space-y-6">
          {/* Action Header */}
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                All Students ({filteredStudents.length}
                {filteredStudents.length !== students.length
                  ? ` of ${students.length}`
                  : ''}
                )
              </h2>
              <p className="text-xs text-slate-500">
                {isAdmin
                  ? 'Add, edit, inspect, or remove student records.'
                  : 'Viewing student directory (read-only access).'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={fetchStudents}
                disabled={loading}
                className="btn-secondary"
              >
                <FiRefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>

              {isAdmin && (
                <button
                  type="button"
                  onClick={handleOpenAddModal}
                  className="btn-primary"
                >
                  <FiPlus className="h-4 w-4" />
                  <span>Add Student</span>
                </button>
              )}
            </div>
          </div>

          {/* Search & Filters Card */}
          <div className="card p-4 sm:p-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
              {/* Search input */}
              <div className="relative lg:col-span-2">
                <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name, email, city, dept..."
                  className="input-field pl-10"
                />
              </div>

              {/* Filter by City */}
              <div>
                <select
                  aria-label="Filter by City"
                  value={cityFilter}
                  onChange={(e) => setCityFilter(e.target.value)}
                  className="input-field"
                >
                  <option value="">All Cities</option>
                  {filterOptions.cities.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>

              {/* Filter by Department */}
              <div>
                <select
                  aria-label="Filter by Department"
                  value={departmentFilter}
                  onChange={(e) => setDepartmentFilter(e.target.value)}
                  className="input-field"
                >
                  <option value="">All Departments</option>
                  {filterOptions.departments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              {/* Filter by Age */}
              <div>
                <select
                  aria-label="Filter by Age"
                  value={ageFilter}
                  onChange={(e) => setAgeFilter(e.target.value)}
                  className="input-field"
                >
                  <option value="">All Ages</option>
                  {filterOptions.ages.map((age) => (
                    <option key={age} value={age}>
                      {age} years
                    </option>
                  ))}
                </select>
              </div>

              {/* Sort by Marks */}
              <div>
                <select
                  aria-label="Sort by Marks"
                  value={marksSort}
                  onChange={(e) => setMarksSort(e.target.value)}
                  className="input-field"
                >
                  <option value="none">Sort: Default</option>
                  <option value="desc">Marks: High to Low</option>
                  <option value="asc">Marks: Low to High</option>
                </select>
              </div>
            </div>

            {hasActiveFilters && (
              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                <span className="text-slate-500">
                  Showing {filteredStudents.length} matching{' '}
                  {filteredStudents.length === 1 ? 'student' : 'students'}
                </span>
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:text-blue-700"
                >
                  <FiRotateCcw className="h-3.5 w-3.5" />
                  <span>Clear Filters</span>
                </button>
              </div>
            )}
          </div>

          {/* API Error Alert */}
          {error && (
            <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2.5">
                <FiAlertCircle className="h-5 w-5 shrink-0" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={fetchStudents}
                className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
              >
                Retry
              </button>
            </div>
          )}

          {/* Student Table */}
          <StudentTable
            students={filteredStudents}
            loading={loading}
            isAdmin={isAdmin}
            onEdit={handleOpenEditModal}
            onDelete={(student) => setStudentToDelete(student)}
            onClearFilters={handleClearFilters}
            hasActiveFilters={hasActiveFilters}
          />
        </main>
      </div>

      {/* Add / Edit Student Modal (Admin only) */}
      {isAdmin && (
        <StudentForm
          isOpen={formOpen}
          onClose={() => {
            if (!submitting) {
              setFormOpen(false);
              setEditingStudent(null);
            }
          }}
          onSubmit={handleFormSubmit}
          initialData={editingStudent}
          submitting={submitting}
        />
      )}

      {/* Delete Confirmation Modal (Admin only) */}
      {isAdmin && studentToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
                <FiAlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3
                  id="delete-modal-title"
                  className="text-base font-bold text-slate-900"
                >
                  Delete Student Record
                </h3>
                <p className="mt-1.5 text-sm text-slate-600">
                  Are you sure you want to delete{' '}
                  <span className="font-semibold text-slate-900">
                    {studentToDelete.name}
                  </span>
                  ? This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setStudentToDelete(null)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Record</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
