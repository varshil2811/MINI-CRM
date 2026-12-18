import { useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { APPLICATION_STATUSES } from '../constants/statuses.js';

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  appliedPosition: '',
  applicationStatus: 'Applied',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+]?[\d\s()-]{7,20}$/;

export default function CandidateModal({
  isOpen,
  candidate,
  onClose,
  onSave,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isEditing = Boolean(candidate?._id);

  useEffect(() => {
    if (isOpen) {
      setForm(
        candidate
          ? {
              name: candidate.name || '',
              email: candidate.email || '',
              phone: candidate.phone || '',
              appliedPosition: candidate.appliedPosition || '',
              applicationStatus: candidate.applicationStatus || 'Applied',
            }
          : EMPTY_FORM
      );
      setErrors({});
      setServerError('');
    }
  }, [isOpen, candidate]);

  if (!isOpen) return null;

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      nextErrors.name = 'Name must be at least 2 characters.';
    }
    if (!EMAIL_REGEX.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!PHONE_REGEX.test(form.phone.trim())) {
      nextErrors.phone = 'Please enter a valid phone number (7-20 digits).';
    }
    if (!form.appliedPosition.trim() || form.appliedPosition.trim().length < 2) {
      nextErrors.appliedPosition = 'Applied position is required.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setServerError('');
    try {
      await onSave(
        {
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          appliedPosition: form.appliedPosition.trim(),
          applicationStatus: form.applicationStatus,
        },
        candidate?._id
      );
      onClose();
    } catch (err) {
      setServerError(err.message || 'Failed to save candidate.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="candidate-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2
              id="candidate-modal-title"
              className="text-lg font-bold text-slate-900"
            >
              {isEditing ? 'Edit Candidate' : 'Add New Candidate'}
            </h2>
            <p className="text-xs text-slate-500">
              {isEditing
                ? 'Update candidate details or application status.'
                : 'Enter candidate information to add them to the pipeline.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          {serverError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {serverError}
            </div>
          )}

          <div>
            <label
              htmlFor="candidate-name"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Candidate Name *
            </label>
            <input
              id="candidate-name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Varshil Patel"
              className={`w-full rounded-lg border px-3 py-2 text-sm outline-none transition focus:ring-2 ${
                errors.name
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
              }`}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-rose-600">{errors.name}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="candidate-email"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Email Address *
              </label>
              <input
                id="candidate-email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="varshil@example.com"
                className={`w-full rounded-lg border px-3 py-2 text-sm outline-none transition focus:ring-2 ${
                  errors.email
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
                }`}
              />
              {errors.email && (
                <p className="mt-1 text-xs text-rose-600">{errors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="candidate-phone"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Phone Number *
              </label>
              <input
                id="candidate-phone"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                placeholder="+91 98765 43210"
                className={`w-full rounded-lg border px-3 py-2 text-sm outline-none transition focus:ring-2 ${
                  errors.phone
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
                }`}
              />
              {errors.phone && (
                <p className="mt-1 text-xs text-rose-600">{errors.phone}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="candidate-position"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Applied Position *
              </label>
              <input
                id="candidate-position"
                name="appliedPosition"
                type="text"
                value={form.appliedPosition}
                onChange={handleChange}
                placeholder="Full Stack Developer"
                className={`w-full rounded-lg border px-3 py-2 text-sm outline-none transition focus:ring-2 ${
                  errors.appliedPosition
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
                }`}
              />
              {errors.appliedPosition && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.appliedPosition}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="candidate-status"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Application Status
              </label>
              <select
                id="candidate-status"
                name="applicationStatus"
                value={form.applicationStatus}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              >
                {APPLICATION_STATUSES.map((statusOption) => (
                  <option key={statusOption} value={statusOption}>
                    {statusOption}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEditing ? 'Save Changes' : 'Add Candidate'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
