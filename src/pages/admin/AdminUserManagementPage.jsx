
import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  RefreshCw,
  Users,
  UserCheck,
  UserX,
  KeyRound,
  Trash2,
  X,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import api from '../../services/api';

const AdminUserManagementPage = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [selectedUser, setSelectedUser] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetLoading, setResetLoading] = useState(false);

  const loadUsers = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await api.get('/admin/users');
      setUsers(response.data?.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load farmer accounts. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase();

    return users.filter((user) => {
      const matchesSearch =
        !term ||
        user.full_name?.toLowerCase().includes(term) ||
        user.email?.toLowerCase().includes(term) ||
        user.mobile?.toLowerCase().includes(term) ||
        user.farm_name?.toLowerCase().includes(term) ||
        user.district?.toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && user.is_active && !user.deleted_at) ||
        (statusFilter === 'inactive' && !user.is_active && !user.deleted_at) ||
        (statusFilter === 'deleted' && !!user.deleted_at);

      return matchesSearch && matchesStatus;
    });
  }, [users, search, statusFilter]);

  const showMessage = (message) => {
    setSuccess(message);
    setError('');
  };

  const handleAccountStatus = async (user) => {
    const action = user.is_active ? 'deactivate' : 'activate';

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${user.full_name}'s account?`
    );

    if (!confirmed) return;

    setActionLoading(user.id);
    setError('');
    setSuccess('');

    try {
      const response = await api.put(
        `/admin/users/${user.id}/${action}`
      );

      showMessage(response.data?.message || `Account ${action}d successfully.`);
      await loadUsers();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        `Unable to ${action} this account.`
      );
    } finally {
      setActionLoading(null);
    }
  };

  const openResetDialog = (user) => {
    setSelectedUser(user);
    setNewPassword('');
    setConfirmPassword('');
    setError('');
    setSuccess('');
  };

  const closeResetDialog = () => {
    if (resetLoading) return;
    setSelectedUser(null);
    setNewPassword('');
    setConfirmPassword('');
  };

  const handlePasswordReset = async (event) => {
    event.preventDefault();

    if (newPassword.length < 8) {
      setError('The temporary password must contain at least 8 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('The password confirmation does not match.');
      return;
    }

    setResetLoading(true);
    setError('');

    try {
      const response = await api.post(
        `/admin/users/${selectedUser.id}/reset-password`,
        {
          password: newPassword,
          password_confirmation: confirmPassword,
        }
      );

      setSelectedUser(null);
      setNewPassword('');
      setConfirmPassword('');
      showMessage(
        response.data?.message ||
        'Password reset successfully. The farmer must change it after login.'
      );
      await loadUsers();
    } catch (err) {
      const data = err.response?.data;

      setError(
        data?.errors?.password?.[0] ||
        data?.message ||
        'Unable to reset this password.'
      );
    } finally {
      setResetLoading(false);
    }
  };

  const handleDelete = async (user) => {
    const confirmed = window.confirm(
      `Soft-delete ${user.full_name}'s account? This account will be marked as deleted.`
    );

    if (!confirmed) return;

    setActionLoading(user.id);
    setError('');
    setSuccess('');

    try {
      const response = await api.delete(`/admin/users/${user.id}`);
      showMessage(response.data?.message || 'Farmer account deleted successfully.');
      await loadUsers();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to delete this account.'
      );
    } finally {
      setActionLoading(null);
    }
  };

  const activeCount = users.filter(
    (user) => user.is_active && !user.deleted_at
  ).length;

  const inactiveCount = users.filter(
    (user) => !user.is_active && !user.deleted_at
  ).length;

  const deletedCount = users.filter((user) => !!user.deleted_at).length;

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-[#168348]">
            <ShieldCheck size={17} />
            Administration
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#174b31] sm:text-3xl">
            Farmer Management
          </h1>
          <p className="mt-1 text-sm text-[#718278]">
            View and manage farmer accounts across the FarmWise platform.
          </p>
        </div>

        <button
          type="button"
          onClick={loadUsers}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#dce9df] bg-white px-4 py-2.5 text-sm font-semibold text-[#174b31] shadow-sm transition hover:bg-[#f3f8f4] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Feedback */}
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          label="Total Farmers"
          value={users.length}
          icon={Users}
        />
        <SummaryCard
          label="Active Accounts"
          value={activeCount}
          icon={UserCheck}
        />
        <SummaryCard
          label="Inactive / Deleted"
          value={inactiveCount + deletedCount}
          icon={UserX}
        />
      </div>

      {/* User table */}
      <section className="overflow-hidden rounded-2xl border border-[#e2ece5] bg-white shadow-sm">
        <div className="border-b border-[#edf2ee] p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#174b31]">
                Farmer Accounts
              </h2>
              <p className="mt-1 text-xs text-[#82958a]">
                {filteredUsers.length} account(s) displayed
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#91a198]"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search farmers..."
                  className="w-full rounded-xl border border-[#dfe9e2] py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-[#168348] focus:ring-2 focus:ring-[#168348]/10 sm:w-64"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="rounded-xl border border-[#dfe9e2] bg-white px-3 py-2.5 text-sm text-[#405449] outline-none focus:border-[#168348]"
              >
                <option value="all">All accounts</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="deleted">Deleted</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-56 items-center justify-center gap-3 text-sm font-medium text-[#718278]">
            <LoaderCircle size={20} className="animate-spin text-[#168348]" />
            Loading farmer accounts...
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="flex min-h-56 flex-col items-center justify-center px-4 text-center">
            <Users size={32} className="text-[#a8b8ad]" />
            <p className="mt-3 font-semibold text-[#405449]">
              No farmer accounts found
            </p>
            <p className="mt-1 text-sm text-[#82958a]">
              Try changing your search or account status filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead className="bg-[#f7faf8] text-xs uppercase tracking-wide text-[#82958a]">
                <tr>
                  <th className="px-5 py-4 font-semibold">Farmer</th>
                  <th className="px-5 py-4 font-semibold">Farm / District</th>
                  <th className="px-5 py-4 font-semibold">Account Status</th>
                  <th className="px-5 py-4 font-semibold">Password</th>
                  <th className="px-5 py-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#edf2ee]">
                {filteredUsers.map((user) => {
                  const deleted = !!user.deleted_at;
                  const busy = actionLoading === user.id;

                  return (
                    <tr key={user.id} className="transition hover:bg-[#fbfdfb]">
                      <td className="px-5 py-4">
                        <div className="font-semibold text-[#294637]">
                          {user.full_name}
                        </div>
                        <div className="mt-1 text-xs text-[#82958a]">
                          {user.email}
                        </div>
                        <div className="mt-1 text-xs text-[#82958a]">
                          {user.mobile || 'No mobile number'}
                        </div>
                        <div className="mt-1 text-[11px] text-[#a0ada5]">
                          Farmer ID: #{user.id}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="text-sm font-medium text-[#405449]">
                          {user.farm_name || 'Not provided'}
                        </div>
                        <div className="mt-1 text-xs text-[#82958a]">
                          {user.district || 'District not provided'}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        {deleted ? (
                          <StatusBadge label="Deleted" type="deleted" />
                        ) : user.is_active ? (
                          <StatusBadge label="Active" type="active" />
                        ) : (
                          <StatusBadge label="Inactive" type="inactive" />
                        )}
                      </td>

                      <td className="px-5 py-4">
                        {user.must_change_password ? (
                          <span className="text-xs font-semibold text-amber-700">
                            Change required
                          </span>
                        ) : (
                          <span className="text-xs text-[#82958a]">
                            Up to date
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          {!deleted && (
                            <>
                              <ActionButton
                                title={user.is_active ? 'Deactivate account' : 'Activate account'}
                                onClick={() => handleAccountStatus(user)}
                                disabled={busy}
                                icon={
                                  user.is_active
                                    ? <UserX size={16} />
                                    : <UserCheck size={16} />
                                }
                              />

                              <ActionButton
                                title="Reset password"
                                onClick={() => openResetDialog(user)}
                                disabled={busy}
                                icon={<KeyRound size={16} />}
                              />

                              <ActionButton
                                title="Soft-delete account"
                                onClick={() => handleDelete(user)}
                                disabled={busy}
                                icon={<Trash2 size={16} />}
                                danger
                              />
                            </>
                          )}

                          {busy && (
                            <LoaderCircle
                              size={17}
                              className="animate-spin text-[#168348]"
                            />
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Password reset dialog */}
      {selectedUser && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/45 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e8f5ec] text-[#168348]">
                  <KeyRound size={21} />
                </div>
                <h3 className="mt-4 text-lg font-bold text-[#174b31]">
                  Reset farmer password
                </h3>
                <p className="mt-1 text-sm text-[#718278]">
                  Set a temporary password for {selectedUser.full_name}.
                </p>
              </div>

              <button
                type="button"
                onClick={closeResetDialog}
                disabled={resetLoading}
                className="rounded-lg p-2 text-[#82958a] hover:bg-[#f2f8f4]"
                aria-label="Close dialog"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handlePasswordReset} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-[#405449]">
                  Temporary password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  minLength={8}
                  required
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-[#dfe9e2] px-3.5 py-3 text-sm outline-none focus:border-[#168348] focus:ring-2 focus:ring-[#168348]/10"
                  placeholder="Enter temporary password"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-[#405449]">
                  Confirm temporary password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  minLength={8}
                  required
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-[#dfe9e2] px-3.5 py-3 text-sm outline-none focus:border-[#168348] focus:ring-2 focus:ring-[#168348]/10"
                  placeholder="Confirm temporary password"
                />
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
                The farmer will be required to change this password after the next login. Existing sessions will be signed out.
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={closeResetDialog}
                  disabled={resetLoading}
                  className="rounded-xl border border-[#dfe9e2] px-4 py-2.5 text-sm font-semibold text-[#52665a] hover:bg-[#f7faf8]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resetLoading}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#174b31] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#103b25] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {resetLoading && (
                    <LoaderCircle size={16} className="animate-spin" />
                  )}
                  Reset password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const SummaryCard = ({ label, value, icon: Icon }) => (
  <div className="rounded-2xl border border-[#e2ece5] bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-[#82958a]">{label}</p>
        <p className="mt-2 text-2xl font-bold text-[#174b31]">{value}</p>
      </div>
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e8f5ec] text-[#168348]">
        <Icon size={21} />
      </div>
    </div>
  </div>
);

const StatusBadge = ({ label, type }) => {
  const styles = {
    active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    inactive: 'bg-amber-50 text-amber-700 border-amber-200',
    deleted: 'bg-red-50 text-red-700 border-red-200',
  };

  return (
    <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${styles[type]}`}>
      {label}
    </span>
  );
};

const ActionButton = ({ title, onClick, disabled, icon, danger = false }) => (
  <button
    type="button"
    title={title}
    aria-label={title}
    onClick={onClick}
    disabled={disabled}
    className={`rounded-lg border p-2 transition disabled:cursor-not-allowed disabled:opacity-50 ${
      danger
        ? 'border-red-100 text-red-600 hover:bg-red-50'
        : 'border-[#e2ece5] text-[#547060] hover:border-[#b8d7c1] hover:bg-[#f0f8f2] hover:text-[#168348]'
    }`}
  >
    {icon}
  </button>
);

export default AdminUserManagementPage;
