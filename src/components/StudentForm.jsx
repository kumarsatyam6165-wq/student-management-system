import { useEffect, useState } from 'react';
import { FiX, FiSave } from 'react-icons/fi';

const initialFormState = {
  name: '',
  email: '',
  age: '',
  marks: '',
  city: '',
  department: '',
};

export default function StudentForm({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  submitting = false,
}) {
  const [formData, setFormData] = useState(initialFormState);
  const [errors, setErrors] = useState({});

  const isEditMode = Boolean(initialData?._id);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData({
          name: initialData.name || '',
          email: initialData.email || '',
          age: initialData.age ?? '',
          marks: initialData.marks ?? '',
          city: initialData.city || '',
          department: initialData.department || '',
        });
      } else {
        setFormData(initialFormState);
      }
      setErrors({});
    }
  }, [isOpen, initialData]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const validate = () => {
    const nextErrors = {};

    if (!formData.name.trim()) {
      nextErrors.name = 'Student name is required.';
    }
    if (!formData.email.trim()) {
      nextErrors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    const ageNum = Number(formData.age);
    if (formData.age === '' || Number.isNaN(ageNum)) {
      nextErrors.age = 'Age is required.';
    } else if (ageNum < 5 || ageNum > 100) {
      nextErrors.age = 'Age must be between 5 and 100.';
    }

    const marksNum = Number(formData.marks);
    if (formData.marks === '' || Number.isNaN(marksNum)) {
      nextErrors.marks = 'Marks are required.';
    } else if (marksNum < 0 || marksNum > 100) {
      nextErrors.marks = 'Marks must be between 0 and 100.';
    }

    if (!formData.city.trim()) {
      nextErrors.city = 'City is required.';
    }
    if (!formData.department.trim()) {
      nextErrors.department = 'Department is required.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    await onSubmit({
      name: formData.name.trim(),
      email: formData.email.trim(),
      age: Number(formData.age),
      marks: Number(formData.marks),
      city: formData.city.trim(),
      department: formData.department.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-form-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2
              id="student-form-title"
              className="text-lg font-bold text-slate-900"
            >
              {isEditMode ? 'Edit Student Record' : 'Add New Student'}
            </h2>
            <p className="text-xs text-slate-500">
              {isEditMode
                ? 'Update student profile and academic details.'
                : 'Enter student information to add to the database.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
            aria-label="Close modal"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="student-name"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
              >
                Student Name
              </label>
              <input
                id="student-name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g., Aarav Sharma"
                className={`input-field ${errors.name ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20' : ''}`}
              />
              {errors.name && (
                <p className="mt-1 text-xs text-red-600">{errors.name}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="student-email"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
              >
                Email Address
              </label>
              <input
                id="student-email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="e.g., aarav@university.edu"
                className={`input-field ${errors.email ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20' : ''}`}
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-600">{errors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="student-age"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
              >
                Age
              </label>
              <input
                id="student-age"
                name="age"
                type="number"
                min="5"
                max="100"
                value={formData.age}
                onChange={handleChange}
                placeholder="e.g., 21"
                className={`input-field ${errors.age ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20' : ''}`}
              />
              {errors.age && (
                <p className="mt-1 text-xs text-red-600">{errors.age}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="student-marks"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
              >
                Marks (0 - 100)
              </label>
              <input
                id="student-marks"
                name="marks"
                type="number"
                min="0"
                max="100"
                value={formData.marks}
                onChange={handleChange}
                placeholder="e.g., 88"
                className={`input-field ${errors.marks ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20' : ''}`}
              />
              {errors.marks && (
                <p className="mt-1 text-xs text-red-600">{errors.marks}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="student-city"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
              >
                City
              </label>
              <input
                id="student-city"
                name="city"
                type="text"
                value={formData.city}
                onChange={handleChange}
                placeholder="e.g., Bengaluru"
                className={`input-field ${errors.city ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20' : ''}`}
              />
              {errors.city && (
                <p className="mt-1 text-xs text-red-600">{errors.city}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="student-department"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
              >
                Department
              </label>
              <input
                id="student-department"
                name="department"
                type="text"
                value={formData.department}
                onChange={handleChange}
                placeholder="e.g., Computer Science"
                className={`input-field ${errors.department ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20' : ''}`}
              />
              {errors.department && (
                <p className="mt-1 text-xs text-red-600">{errors.department}</p>
              )}
            </div>
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  <span>{isEditMode ? 'Updating...' : 'Saving...'}</span>
                </>
              ) : (
                <>
                  <FiSave className="h-4 w-4" />
                  <span>{isEditMode ? 'Update Student' : 'Add Student'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
