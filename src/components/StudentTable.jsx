import { Link } from 'react-router-dom';
import { FiEye, FiEdit2, FiTrash2, FiUsers } from 'react-icons/fi';

const getMarksBadgeClass = (marks) => {
  if (marks >= 80) return 'bg-emerald-50 text-emerald-700 ring-emerald-200';
  if (marks >= 60) return 'bg-blue-50 text-blue-700 ring-blue-200';
  if (marks >= 40) return 'bg-amber-50 text-amber-700 ring-amber-200';
  return 'bg-red-50 text-red-700 ring-red-200';
};

export default function StudentTable({
  students,
  loading,
  isAdmin,
  onEdit,
  onDelete,
  onClearFilters,
  hasActiveFilters,
}) {
  if (loading) {
    return (
      <div className="card overflow-hidden">
        <div className="divide-y divide-slate-100">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="flex items-center gap-4 px-6 py-4 animate-pulse">
              <div className="h-9 w-9 rounded-full bg-slate-200" />
              <div className="flex-1 space-y-2">
                <div className="h-3.5 w-1/4 rounded bg-slate-200" />
                <div className="h-3 w-1/3 rounded bg-slate-100" />
              </div>
              <div className="h-6 w-16 rounded-full bg-slate-200" />
              <div className="h-6 w-20 rounded bg-slate-100" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!students || students.length === 0) {
    return (
      <div className="card flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600">
          <FiUsers className="h-7 w-7" />
        </div>
        <h3 className="text-base font-semibold text-slate-900">
          No student records found
        </h3>
        <p className="mt-1 max-w-sm text-sm text-slate-500">
          {hasActiveFilters
            ? 'No students match your current search or filter criteria. Try adjusting or resetting your filters.'
            : 'There are no students in the database yet.'}
        </p>
        {hasActiveFilters && onClearFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="btn-secondary mt-4"
          >
            Reset All Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th scope="col" className="px-6 py-3.5">
                Student Name
              </th>
              <th scope="col" className="px-6 py-3.5">
                Email
              </th>
              <th scope="col" className="px-6 py-3.5">
                Age
              </th>
              <th scope="col" className="px-6 py-3.5">
                Marks
              </th>
              <th scope="col" className="px-6 py-3.5">
                City
              </th>
              <th scope="col" className="px-6 py-3.5">
                Department
              </th>
              <th scope="col" className="px-6 py-3.5 text-right">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 bg-white">
            {students.map((student) => (
              <tr
                key={student._id}
                className="transition-colors duration-150 hover:bg-blue-50/40"
              >
                <td className="whitespace-nowrap px-6 py-4">
                  <Link
                    to={`/students/${student._id}`}
                    className="group flex items-center gap-3"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700 transition-colors group-hover:bg-blue-600 group-hover:text-white">
                      {student.name?.charAt(0)?.toUpperCase() || 'S'}
                    </div>
                    <span className="font-semibold text-slate-900 group-hover:text-blue-600">
                      {student.name}
                    </span>
                  </Link>
                </td>

                <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                  {student.email}
                </td>

                <td className="whitespace-nowrap px-6 py-4 text-slate-700">
                  {student.age} yrs
                </td>

                <td className="whitespace-nowrap px-6 py-4">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${getMarksBadgeClass(
                      student.marks
                    )}`}
                  >
                    {student.marks} / 100
                  </span>
                </td>

                <td className="whitespace-nowrap px-6 py-4 text-slate-700">
                  {student.city}
                </td>

                <td className="whitespace-nowrap px-6 py-4">
                  <span className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                    {student.department}
                  </span>
                </td>

                <td className="whitespace-nowrap px-6 py-4 text-right">
                  <div className="inline-flex items-center justify-end gap-1.5">
                    <Link
                      to={`/students/${student._id}`}
                      title="View Student Details"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                    >
                      <FiEye className="h-3.5 w-3.5" />
                      <span>View</span>
                    </Link>

                    {isAdmin && (
                      <>
                        <button
                          type="button"
                          onClick={() => onEdit(student)}
                          title="Edit Student"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                        >
                          <FiEdit2 className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onDelete(student)}
                          title="Delete Student"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-600 transition-colors hover:border-red-300 hover:bg-red-50"
                        >
                          <FiTrash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
