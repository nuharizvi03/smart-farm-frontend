
import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  LockKeyhole,
  Eye,
  EyeOff,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  Sprout,
} from 'lucide-react';
import useAuth from '../hooks/useAuth';

const ChangePasswordPage = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, loading, changePassword } = useAuth();

  const [formData, setFormData] = useState({
    current_password: '',
    password: '',
    password_confirmation: '',
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f2f9f5]">
        <LoaderCircle className="animate-spin text-[#168348]" size={28} />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!user?.must_change_password) {
    const destination =
      user?.role === 'admin'
        ? '/admin/dashboard'
        : user?.role === 'extension_officer'
          ? '/extension-officer/dashboard'
          : '/dashboard';

    return <Navigate to={destination} replace />;
  }

  const handleChange = (event) => {
    setFormData((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));

    setError('');
    setSuccess('');
  };

  const toggleVisibility = (field) => {
    setShowPasswords((previous) => ({
      ...previous,
      [field]: !previous[field],
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (formData.password.length < 8) {
      setError('Your new password must contain at least 8 characters.');
      return;
    }

    if (formData.password !== formData.password_confirmation) {
      setError('The new password and confirmation do not match.');
      return;
    }

    if (formData.current_password === formData.password) {
      setError('Your new password must be different from your temporary password.');
      return;
    }

    setSubmitting(true);

    try {
      const response = await changePassword(formData);

      if (response?.success) {
        setSuccess('Your password has been changed successfully.');

        const destination =
          user?.role === 'admin'
            ? '/admin/dashboard'
            : user?.role === 'extension_officer'
              ? '/extension-officer/dashboard'
              : '/dashboard';

        setTimeout(() => navigate(destination, { replace: true }), 900);
      } else {
        setError(response?.message || 'Unable to change your password.');
      }
    } catch (err) {
      const data = err.response?.data;

      setError(
        data?.errors?.current_password?.[0] ||
        data?.errors?.password?.[0] ||
        data?.message ||
        'Unable to change your password. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const passwordFields = [
    {
      name: 'current_password',
      label: 'Temporary / Current Password',
      placeholder: 'Enter your temporary password',
      field: 'current',
    },
    {
      name: 'password',
      label: 'New Password',
      placeholder: 'Enter your new password',
      field: 'new',
    },
    {
      name: 'password_confirmation',
      label: 'Confirm New Password',
      placeholder: 'Re-enter your new password',
      field: 'confirm',
    },
  ];

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f2f9f5] px-4 py-10">
      <div className="w-full max-w-lg">
        <div className="mb-6 flex items-center justify-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#174b31] text-white shadow-sm">
            <Sprout size={25} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#174b31]">
              FarmWise
            </h1>
            <p className="text-[10px] font-bold tracking-[2px] text-[#82958a]">
              SMART FARM MANAGEMENT
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-[#e2ece5] bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-[#e8f5ec] text-[#168348]">
            <LockKeyhole size={24} />
          </div>

          <h2 className="text-2xl font-bold text-[#174b31]">
            Change your password
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-[#718278]">
            Your administrator has issued a temporary password. For your
            account security, create a new password before continuing to
            FarmWise.
          </p>

          <div className="mt-5 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
            <ShieldCheck size={17} className="mt-0.5 shrink-0" />
            <span>
              You must complete this step before accessing your farm
              management dashboard.
            </span>
          </div>

          {error && (
            <div className="mt-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mt-5 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
              <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {passwordFields.map((item) => (
              <div key={item.name}>
                <label
                  htmlFor={item.name}
                  className="mb-1.5 block text-sm font-semibold text-[#405449]"
                >
                  {item.label}
                </label>

                <div className="relative">
                  <input
                    id={item.name}
                    name={item.name}
                    type={showPasswords[item.field] ? 'text' : 'password'}
                    value={formData[item.name]}
                    onChange={handleChange}
                    required
                    autoComplete="new-password"
                    placeholder={item.placeholder}
                    className="w-full rounded-xl border border-[#dfe9e2] px-4 py-3 pr-12 text-sm text-[#294637] outline-none transition placeholder:text-[#a0ada5] focus:border-[#168348] focus:ring-2 focus:ring-[#168348]/10"
                  />

                  <button
                    type="button"
                    onClick={() => toggleVisibility(item.field)}
                    aria-label={
                      showPasswords[item.field]
                        ? 'Hide password'
                        : 'Show password'
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#82958a] hover:text-[#174b31]"
                  >
                    {showPasswords[item.field] ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>
            ))}

            <p className="text-xs text-[#82958a]">
              Use at least 8 characters for your new password.
            </p>

            <button
              type="submit"
              disabled={submitting || !!success}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#174b31] px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#103b25] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Updating password...
                </>
              ) : (
                'Update Password & Continue'
              )}
            </button>
          </form>
        </div>

        <p className="mt-5 text-center text-xs text-[#82958a]">
          FarmWise · Smart Farm Management & Profit Analysis
        </p>
      </div>
    </div>
  );
};

export default ChangePasswordPage;
