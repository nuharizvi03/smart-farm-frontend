
import { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Eye,
  Pencil,
  UserCheck,
  UserX,
  Trash2,
  X,
  Users,
  MapPin,
  Mail,
  Phone,
  Loader2,
  RefreshCw,
} from 'lucide-react';

import api from '../../services/api';

const initialForm = {
  full_name: '',
  mobile: '',
  email: '',
  password: '',
  password_confirmation: '',
  district: '',
  province: '',
};

const getErrorMessage = (error) => {
  const validationErrors = error.response?.data?.errors;

  if (validationErrors) {
    return Object.values(validationErrors).flat().join(' ');
  }

  return (
    error.response?.data?.message ||
    'Something went wrong. Please try again.'
  );
};

const formatDate = (date) => {
  if (!date) return '—';

  return new Date(date).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const StatusBadge = ({ officer }) => {
  if (officer.deleted_at) {
    return (
      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
        Deleted
      </span>
    );
  }

  return officer.is_active ? (
    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
      Active
    </span>
  ) : (
    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-600">
      Inactive
    </span>
  );
};

const AdminExtensionOfficerPage = () => {
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [modal, setModal] = useState(null);
  const [selectedOfficer, setSelectedOfficer] = useState(null);

  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchOfficers = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/admin/extension-officers');

      setOfficers(response.data.data || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOfficers();
  }, []);

  const filteredOfficers = useMemo(() => {
    return officers.filter((officer) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        officer.full_name?.toLowerCase().includes(searchValue) ||
        officer.email?.toLowerCase().includes(searchValue) ||
        officer.mobile?.toLowerCase().includes(searchValue) ||
        officer.district?.toLowerCase().includes(searchValue) ||
        officer.province?.toLowerCase().includes(searchValue);

      let matchesStatus = true;

      if (statusFilter === 'active') {
        matchesStatus = !officer.deleted_at && officer.is_active;
      } else if (statusFilter === 'inactive') {
        matchesStatus = !officer.deleted_at && !officer.is_active;
      } else if (statusFilter === 'deleted') {
        matchesStatus = Boolean(officer.deleted_at);
      }

      return matchesSearch && matchesStatus;
    });
  }, [officers, search, statusFilter]);

  const activeCount = officers.filter(
    (officer) => !officer.deleted_at && officer.is_active
  ).length;

  const inactiveCount = officers.filter(
    (officer) => !officer.deleted_at && !officer.is_active
  ).length;

  const deletedCount = officers.filter(
    (officer) => Boolean(officer.deleted_at)
  ).length;

  const openCreateModal = () => {
    setForm(initialForm);
    setSelectedOfficer(null);
    setError('');
    setModal('create');
  };

  const openEditModal = (officer) => {
    setSelectedOfficer(officer);

    setForm({
      full_name: officer.full_name || '',
      mobile: officer.mobile || '',
      email: officer.email || '',
      password: '',
      password_confirmation: '',
      district: officer.district || '',
      province: officer.province || '',
    });

    setError('');
    setModal('edit');
  };

  const openViewModal = async (officer) => {
    try {
      setError('');

      const response = await api.get(
        `/admin/extension-officers/${officer.id}`
      );

      setSelectedOfficer(response.data.data);
      setModal('view');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const closeModal = () => {
    if (saving) return;

    setModal(null);
    setSelectedOfficer(null);
    setForm(initialForm);
    setError('');
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      if (modal === 'create') {
        await api.post('/admin/extension-officers', form);
        setSuccess('Extension officer registered successfully.');
      } else {
        const { password, password_confirmation, ...updateData } = form;

        await api.put(
          `/admin/extension-officers/${selectedOfficer.id}`,
          updateData
        );

        setSuccess('Extension officer updated successfully.');
      }

      setModal(null);
      setSelectedOfficer(null);
      setForm(initialForm);

      await fetchOfficers();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (officer) => {
    const action = officer.is_active ? 'deactivate' : 'activate';

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${officer.full_name}'s account?`
    );

    if (!confirmed) return;

    try {
      setActionLoading(officer.id);
      setError('');
      setSuccess('');

      await api.put(
        `/admin/extension-officers/${officer.id}/${action}`
      );

      setSuccess(
        `Extension officer ${action}d successfully.`
      );

      await fetchOfficers();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (officer) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${officer.full_name}? This account will be soft-deleted.`
    );

    if (!confirmed) return;

    try {
      setActionLoading(officer.id);
      setError('');
      setSuccess('');

      await api.delete(`/admin/extension-officers/${officer.id}`);

      setSuccess('Extension officer deleted successfully.');

      await fetchOfficers();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#174b31]">
            Extension Officers
          </h1>
          <p className="mt-1 text-sm text-[#82958a]">
            Manage extension officer accounts and district assignments.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#168348] text-white text-sm font-semibold hover:bg-[#116b3a] transition"
        >
          <Plus size={18} />
          Add Extension Officer
        </button>
      </div>

      {/* Success and Error Messages */}
      {success && (
        <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-green-50 border border-green-200 text-green-700 text-sm">
          <span>{success}</span>
          <button onClick={() => setSuccess('')} aria-label="Dismiss success message">
            <X size={17} />
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          <span>{error}</span>
          <button onClick={() => setError('')} aria-label="Dismiss error message">
            <X size={17} />
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <SummaryCard
          title="Total Officers"
          value={officers.length}
          icon={Users}
        />
        <SummaryCard
          title="Active Officers"
          value={activeCount}
          icon={UserCheck}
        />
        <SummaryCard
          title="Inactive Officers"
          value={inactiveCount}
          icon={UserX}
        />
        <SummaryCard
          title="Deleted Officers"
          value={deletedCount}
          icon={Trash2}
        />
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-2xl border border-[#e5eee8] p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search
              size={19}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9aaa9f]"
            />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, email, district..."
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#e5eee8] text-sm outline-none focus:border-[#168348] focus:ring-2 focus:ring-[#168348]/10"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { value: 'all', label: 'All' },
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' },
              { value: 'deleted', label: 'Deleted' },
            ].map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => setStatusFilter(filter.value)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
                  statusFilter === filter.value
                    ? 'bg-[#e8f5ec] text-[#168348]'
                    : 'bg-[#f5f8f6] text-[#687b70] hover:bg-[#e8f5ec]'
                }`}
              >
                {filter.label}
              </button>
            ))}

            <button
              type="button"
              onClick={fetchOfficers}
              className="p-2.5 rounded-lg border border-[#e5eee8] text-[#687b70] hover:bg-[#f5f8f6]"
              title="Refresh"
            >
              <RefreshCw size={17} />
            </button>
          </div>
        </div>
      </div>

      {/* Officers Table */}
      <div className="bg-white rounded-2xl border border-[#e5eee8] overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-[#edf2ee]">
          <div>
            <h2 className="font-bold text-[#174b31]">
              Extension Officer List
            </h2>
            <p className="text-xs text-[#82958a] mt-1">
              {filteredOfficers.length} officer(s) found
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 text-[#82958a]">
            <Loader2 size={30} className="animate-spin text-[#168348]" />
            <p className="mt-3 text-sm">Loading extension officers...</p>
          </div>
        ) : filteredOfficers.length === 0 ? (
          <div className="text-center py-16 px-4">
            <Users size={38} className="mx-auto text-[#b4c4ba]" />
            <h3 className="mt-3 font-semibold text-[#174b31]">
              No extension officers found
            </h3>
            <p className="mt-1 text-sm text-[#82958a]">
              Try changing your search or filter, or register a new officer.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-[#f7faf8] text-xs text-[#82958a] uppercase tracking-wide">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Officer</th>
                    <th className="px-6 py-4 font-semibold">Contact</th>
                    <th className="px-6 py-4 font-semibold">District</th>
                    <th className="px-6 py-4 font-semibold">Province</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 font-semibold">Registered</th>
                    <th className="px-6 py-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#edf2ee]">
                  {filteredOfficers.map((officer) => (
                    <tr key={officer.id} className="hover:bg-[#fbfdfb]">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-sm text-[#174b31]">
                          {officer.full_name}
                        </p>
                        <p className="text-xs text-[#9aaa9f] mt-1">
                          ID: {officer.id}
                        </p>
                      </td>

                      <td className="px-6 py-4">
                        <p className="text-sm text-[#52665a]">
                          {officer.email}
                        </p>
                        <p className="text-xs text-[#9aaa9f] mt-1">
                          {officer.mobile}
                        </p>
                      </td>

                      <td className="px-6 py-4 text-sm text-[#52665a]">
                        {officer.district || '—'}
                      </td>

                      <td className="px-6 py-4 text-sm text-[#52665a]">
                        {officer.province || '—'}
                      </td>

                      <td className="px-6 py-4">
                        <StatusBadge officer={officer} />
                      </td>

                      <td className="px-6 py-4 text-sm text-[#687b70]">
                        {formatDate(officer.created_at)}
                      </td>

                      <td className="px-6 py-4">
                        <ActionButtons
                          officer={officer}
                          onView={openViewModal}
                          onEdit={openEditModal}
                          onStatusChange={handleStatusChange}
                          onDelete={handleDelete}
                          loading={actionLoading === officer.id}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="lg:hidden divide-y divide-[#edf2ee]">
              {filteredOfficers.map((officer) => (
                <div key={officer.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-[#174b31]">
                        {officer.full_name}
                      </h3>
                      <p className="text-xs text-[#9aaa9f] mt-1">
                        ID: {officer.id}
                      </p>
                    </div>
                    <StatusBadge officer={officer} />
                  </div>

                  <div className="space-y-2 text-sm text-[#687b70]">
                    <p className="flex items-center gap-2 break-all">
                      <Mail size={15} />
                      {officer.email}
                    </p>
                    <p className="flex items-center gap-2">
                      <Phone size={15} />
                      {officer.mobile || '—'}
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin size={15} />
                      {officer.district || '—'}, {officer.province || '—'}
                    </p>
                  </div>

                  <div className="pt-2">
                    <ActionButtons
                      officer={officer}
                      onView={openViewModal}
                      onEdit={openEditModal}
                      onStatusChange={handleStatusChange}
                      onDelete={handleDelete}
                      loading={actionLoading === officer.id}
                    />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Create / Edit Modal */}
      {(modal === 'create' || modal === 'edit') && (
        <Modal
          title={
            modal === 'create'
              ? 'Register Extension Officer'
              : 'Edit Extension Officer'
          }
          onClose={closeModal}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="form-label">Full Name *</label>
              <input
                name="full_name"
                value={form.full_name}
                onChange={handleInputChange}
                required
                maxLength={255}
                className="form-input"
                placeholder="Enter full name"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Email Address *</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleInputChange}
                  required
                  className="form-input"
                  placeholder="officer@example.com"
                />
              </div>

              <div>
                <label className="form-label">Mobile Number *</label>
                <input
                  type="tel"
                  name="mobile"
                  value={form.mobile}
                  onChange={handleInputChange}
                  required
                  maxLength={20}
                  className="form-input"
                  placeholder="07XXXXXXXX"
                />
              </div>
            </div>

            {modal === 'create' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Password *</label>
                  <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleInputChange}
                    required
                    minLength={8}
                    className="form-input"
                    placeholder="Minimum 8 characters"
                  />
                </div>

                <div>
                  <label className="form-label">Confirm Password *</label>
                  <input
                    type="password"
                    name="password_confirmation"
                    value={form.password_confirmation}
                    onChange={handleInputChange}
                    required
                    minLength={8}
                    className="form-input"
                    placeholder="Confirm password"
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="form-label">District *</label>
                <input
                  name="district"
                  value={form.district}
                  onChange={handleInputChange}
                  required
                  maxLength={255}
                  className="form-input"
                  placeholder="Enter district"
                />
              </div>

              <div>
                <label className="form-label">Province</label>
                <input
                  name="province"
                  value={form.province}
                  onChange={handleInputChange}
                  maxLength={255}
                  className="form-input"
                  placeholder="Enter province"
                />
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">
                {error}
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="px-5 py-2.5 rounded-lg border border-[#dce8df] text-sm font-semibold text-[#687b70] hover:bg-[#f5f8f6]"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-lg bg-[#168348] text-white text-sm font-semibold hover:bg-[#116b3a] disabled:opacity-60"
              >
                {saving ? 'Saving...' : modal === 'create' ? 'Register Officer' : 'Save Changes'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* View Details Modal */}
      {modal === 'view' && selectedOfficer && (
        <Modal title="Extension Officer Details" onClose={closeModal}>
          <div className="space-y-4">
            <DetailRow label="Officer ID" value={selectedOfficer.id} />
            <DetailRow label="Full Name" value={selectedOfficer.full_name} />
            <DetailRow label="Email" value={selectedOfficer.email} />
            <DetailRow label="Mobile" value={selectedOfficer.mobile} />
            <DetailRow label="District" value={selectedOfficer.district} />
            <DetailRow label="Province" value={selectedOfficer.province} />
            <DetailRow label="Registered Date" value={formatDate(selectedOfficer.created_at)} />

            <div className="flex items-center justify-between py-3 border-b border-[#edf2ee]">
              <span className="text-sm text-[#82958a]">Account Status</span>
              <StatusBadge officer={selectedOfficer} />
            </div>

            <div className="flex justify-end pt-3">
              <button
                type="button"
                onClick={closeModal}
                className="px-5 py-2.5 rounded-lg bg-[#168348] text-white text-sm font-semibold hover:bg-[#116b3a]"
              >
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

const SummaryCard = ({ title, value, icon: Icon }) => (
  <div className="bg-white rounded-2xl border border-[#e5eee8] p-5 flex items-center justify-between">
    <div>
      <p className="text-sm text-[#82958a]">{title}</p>
      <p className="text-2xl font-bold text-[#174b31] mt-2">{value}</p>
    </div>
    <div className="w-12 h-12 rounded-xl bg-[#e8f5ec] flex items-center justify-center">
      <Icon size={23} className="text-[#168348]" />
    </div>
  </div>
);

const ActionButtons = ({
  officer,
  onView,
  onEdit,
  onStatusChange,
  onDelete,
  loading,
}) => {
  const isDeleted = Boolean(officer.deleted_at);

  return (
    <div className="flex items-center justify-end gap-1">
      <button
        type="button"
        onClick={() => onView(officer)}
        title="View details"
        className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
      >
        <Eye size={17} />
      </button>

      {!isDeleted && (
        <>
          <button
            type="button"
            onClick={() => onEdit(officer)}
            title="Edit officer"
            className="p-2 rounded-lg text-[#168348] hover:bg-[#e8f5ec]"
          >
            <Pencil size={17} />
          </button>

          <button
            type="button"
            onClick={() => onStatusChange(officer)}
            disabled={loading}
            title={officer.is_active ? 'Deactivate' : 'Activate'}
            className={`p-2 rounded-lg ${
              officer.is_active
                ? 'text-orange-600 hover:bg-orange-50'
                : 'text-green-600 hover:bg-green-50'
            } disabled:opacity-50`}
          >
            {loading ? (
              <Loader2 size={17} className="animate-spin" />
            ) : officer.is_active ? (
              <UserX size={17} />
            ) : (
              <UserCheck size={17} />
            )}
          </button>

          <button
            type="button"
            onClick={() => onDelete(officer)}
            disabled={loading}
            title="Delete officer"
            className="p-2 rounded-lg text-red-600 hover:bg-red-50 disabled:opacity-50"
          >
            <Trash2 size={17} />
          </button>
        </>
      )}
    </div>
  );
};

const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
    <div className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl">
      <div className="sticky top-0 bg-white flex items-center justify-between px-6 py-4 border-b border-[#edf2ee]">
        <h2 className="text-lg font-bold text-[#174b31]">{title}</h2>
        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-lg text-[#82958a] hover:bg-[#f3f8f4]"
          aria-label="Close modal"
        >
          <X size={20} />
        </button>
      </div>

      <div className="p-6">{children}</div>
    </div>
  </div>
);

const DetailRow = ({ label, value }) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-3 border-b border-[#edf2ee]">
    <span className="text-sm text-[#82958a]">{label}</span>
    <span className="text-sm font-semibold text-[#174b31] break-all">
      {value || '—'}
    </span>
  </div>
);

export default AdminExtensionOfficerPage;
