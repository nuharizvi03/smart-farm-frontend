
import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  RefreshCw,
  Sprout,
  Plus,
  Pencil,
  CheckCircle2,
  XCircle,
  X,
  LoaderCircle,
  AlertCircle,
  Tags,
  Leaf,
} from 'lucide-react';
import api from '../../services/api';

const emptyCropForm = {
  crop_name: '',
  variety: '',
  category: '',
};

const emptyCategoryForm = {
  name: '',
  description: '',
};

const AdminCropLibraryPage = () => {
  const [activeTab, setActiveTab] = useState('crops');

  const [crops, setCrops] = useState([]);
  const [categories, setCategories] = useState([]);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(emptyCropForm);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const isCropTab = activeTab === 'crops';

  const loadData = async () => {
    setLoading(true);
    setError('');

    try {
      const [cropResponse, categoryResponse] = await Promise.all([
        api.get('/admin/crop-library'),
        api.get('/admin/expense-categories'),
      ]);

      setCrops(cropResponse.data?.data || []);
      setCategories(categoryResponse.data?.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load management records. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const records = isCropTab ? crops : categories;

  const filteredRecords = useMemo(() => {
    const term = search.trim().toLowerCase();

    return records.filter((item) => {
      const matchesSearch = isCropTab
        ? (
            !term ||
            item.crop_name?.toLowerCase().includes(term) ||
            item.variety?.toLowerCase().includes(term) ||
            item.category?.toLowerCase().includes(term)
          )
        : (
            !term ||
            item.name?.toLowerCase().includes(term) ||
            item.description?.toLowerCase().includes(term)
          );

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && item.is_active) ||
        (statusFilter === 'inactive' && !item.is_active);

      return matchesSearch && matchesStatus;
    });
  }, [records, search, statusFilter, isCropTab]);

  const activeCount = records.filter((item) => item.is_active).length;
  const inactiveCount = records.length - activeCount;

  const showSuccess = (message) => {
    setSuccess(message);
    setError('');
  };

  const openAddModal = () => {
    setEditingItem(null);
    setForm(isCropTab ? { ...emptyCropForm } : { ...emptyCategoryForm });
    setFormError('');
    setError('');
    setSuccess('');
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);

    if (isCropTab) {
      setForm({
        crop_name: item.crop_name || '',
        variety: item.variety || '',
        category: item.category || '',
      });
    } else {
      setForm({
        name: item.name || '',
        description: item.description || '',
      });
    }

    setFormError('');
    setError('');
    setSuccess('');
    setModalOpen(true);
  };

  const closeModal = () => {
    if (formLoading) return;
    setModalOpen(false);
    setEditingItem(null);
    setFormError('');
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');

    if (isCropTab && !form.crop_name.trim()) {
      setFormError('Please enter a crop name.');
      return;
    }

    if (!isCropTab && !form.name.trim()) {
      setFormError('Please enter an expense category name.');
      return;
    }

    const endpoint = isCropTab
      ? '/admin/crop-library'
      : '/admin/expense-categories';

    const payload = isCropTab
      ? {
          crop_name: form.crop_name.trim(),
          variety: form.variety.trim() || null,
          category: form.category.trim() || null,
        }
      : {
          name: form.name.trim(),
          description: form.description.trim() || null,
        };

    setFormLoading(true);

    try {
      let response;

      if (editingItem) {
        response = await api.put(`${endpoint}/${editingItem.id}`, payload);
      } else {
        response = await api.post(endpoint, payload);
      }

      setModalOpen(false);
      setEditingItem(null);

      showSuccess(
        response.data?.message ||
        (editingItem ? 'Record updated successfully.' : 'Record created successfully.')
      );

      await loadData();
    } catch (err) {
      const data = err.response?.data;

      const validationMessage = data?.errors
        ? Object.values(data.errors).flat()[0]
        : null;

      setFormError(
        validationMessage ||
        data?.message ||
        'Unable to save this record. Please try again.'
      );
    } finally {
      setFormLoading(false);
    }
  };

  const handleStatusChange = async (item) => {
    const action = item.is_active ? 'deactivate' : 'activate';

    const itemName = isCropTab
      ? `${item.crop_name}${item.variety ? ` (${item.variety})` : ''}`
      : item.name;

    const confirmed = window.confirm(
      `Are you sure you want to ${action} "${itemName}"?`
    );

    if (!confirmed) return;

    const endpoint = isCropTab
      ? `/admin/crop-library/${item.id}/${action}`
      : `/admin/expense-categories/${item.id}/${action}`;

    setActionLoading(item.id);
    setError('');
    setSuccess('');

    try {
      const response = await api.put(endpoint);

      showSuccess(
        response.data?.message ||
        `Record ${action}d successfully.`
      );

      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        `Unable to ${action} this record.`
      );
    } finally {
      setActionLoading(null);
    }
  };

  const switchTab = (tab) => {
    setActiveTab(tab);
    setSearch('');
    setStatusFilter('all');
    setError('');
    setSuccess('');
  };

  const getStatusBadge = (isActive) => (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
        isActive
          ? 'bg-[#e8f5ec] text-[#168348]'
          : 'bg-gray-100 text-gray-600'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isActive ? 'bg-[#168348]' : 'bg-gray-400'
        }`}
      />
      {isActive ? 'Active' : 'Inactive'}
    </span>
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#168348]">
            <Sprout size={17} />
            ADMINISTRATION
          </div>

          <h1 className="text-2xl font-extrabold text-[#174b31] sm:text-3xl">
            Crop & Expense Management
          </h1>

          <p className="mt-2 text-sm text-[#74867b]">
            Manage the global crop library and expense categories used across FarmWise.
          </p>
        </div>

        <button
          type="button"
          onClick={loadData}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#dce9df] bg-white px-4 py-2.5 text-sm font-semibold text-[#456451] shadow-sm transition hover:bg-[#f4faf5] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#e4eee6] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#7b8c81]">
                Total {isCropTab ? 'Crops' : 'Categories'}
              </p>
              <p className="mt-2 text-3xl font-extrabold text-[#174b31]">
                {records.length}
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#e8f5ec] text-[#168348]">
              {isCropTab ? <Sprout size={23} /> : <Tags size={23} />}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#e4eee6] bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-[#7b8c81]">Active</p>
          <p className="mt-2 text-3xl font-extrabold text-[#168348]">
            {activeCount}
          </p>
          <p className="mt-1 text-xs text-[#82958a]">
            Available for use
          </p>
        </div>

        <div className="rounded-2xl border border-[#e4eee6] bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-[#7b8c81]">Inactive</p>
          <p className="mt-2 text-3xl font-extrabold text-gray-500">
            {inactiveCount}
          </p>
          <p className="mt-1 text-xs text-[#82958a]">
            Currently disabled
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 rounded-xl border border-[#e4eee6] bg-white p-2 shadow-sm">
        <button
          type="button"
          onClick={() => switchTab('crops')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition ${
            isCropTab
              ? 'bg-[#e8f5ec] text-[#168348]'
              : 'text-[#718278] hover:bg-[#f5f9f6]'
          }`}
        >
          <Sprout size={17} />
          Crop Library
        </button>

        <button
          type="button"
          onClick={() => switchTab('categories')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition ${
            !isCropTab
              ? 'bg-[#e8f5ec] text-[#168348]'
              : 'text-[#718278] hover:bg-[#f5f9f6]'
          }`}
        >
          <Tags size={17} />
          Expense Categories
        </button>
      </div>

      {/* Notifications */}
      {success && (
        <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
          <p>{success}</p>
          <button
            type="button"
            onClick={() => setSuccess('')}
            className="ml-auto"
            aria-label="Dismiss success message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <p>{error}</p>
          <button
            type="button"
            onClick={() => setError('')}
            className="ml-auto"
            aria-label="Dismiss error message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Management panel */}
      <section className="overflow-hidden rounded-2xl border border-[#e4eee6] bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-[#edf2ee] p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#174b31]">
              {isCropTab ? 'Global Crop Library' : 'Expense Categories'}
            </h2>
            <p className="mt-1 text-sm text-[#82958a]">
              {isCropTab
                ? 'Add and maintain crops and varieties available to farmers.'
                : 'Manage the expense types available when recording farm expenses.'}
            </p>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#168348] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#126b3a]"
          >
            <Plus size={17} />
            Add {isCropTab ? 'Crop' : 'Category'}
          </button>
        </div>

        {/* Search and filters */}
        <div className="flex flex-col gap-3 border-b border-[#edf2ee] p-5 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#91a096]"
            />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={
                isCropTab
                  ? 'Search crop name, variety or category...'
                  : 'Search category name or description...'
              }
              className="w-full rounded-xl border border-[#dfe9e1] bg-white py-3 pl-10 pr-4 text-sm text-[#294b36] outline-none transition placeholder:text-[#a0aea5] focus:border-[#168348] focus:ring-2 focus:ring-[#168348]/10"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-xl border border-[#dfe9e1] bg-white px-4 py-3 text-sm font-medium text-[#456451] outline-none focus:border-[#168348]"
          >
            <option value="all">All statuses</option>
            <option value="active">Active only</option>
            <option value="inactive">Inactive only</option>
          </select>
        </div>

        {/* Records */}
        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-8">
            <LoaderCircle size={30} className="animate-spin text-[#168348]" />
            <p className="text-sm text-[#82958a]">Loading records...</p>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 py-12 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f0f7f1] text-[#168348]">
              {isCropTab ? <Leaf size={27} /> : <Tags size={27} />}
            </div>

            <h3 className="font-bold text-[#294b36]">
              {records.length === 0
                ? `No ${isCropTab ? 'crops' : 'expense categories'} found`
                : 'No matching records'}
            </h3>

            <p className="mt-2 max-w-md text-sm text-[#82958a]">
              {records.length === 0
                ? `Add your first ${isCropTab ? 'crop' : 'expense category'} to get started.`
                : 'Try changing your search term or status filter.'}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[700px] text-left">
                <thead className="bg-[#f7faf7]">
                  <tr className="text-xs font-bold uppercase tracking-wide text-[#82958a]">
                    <th className="px-6 py-4">
                      {isCropTab ? 'Crop Name' : 'Category Name'}
                    </th>
                    {isCropTab ? (
                      <>
                        <th className="px-6 py-4">Variety</th>
                        <th className="px-6 py-4">Crop Category</th>
                      </>
                    ) : (
                      <th className="px-6 py-4">Description</th>
                    )}
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#edf2ee]">
                  {filteredRecords.map((item) => (
                    <tr key={item.id} className="transition hover:bg-[#fbfdfb]">
                      <td className="px-6 py-4">
                        <div className="font-semibold text-[#294b36]">
                          {isCropTab ? item.crop_name : item.name}
                        </div>
                        <div className="mt-1 text-xs text-[#9aaa9f]">
                          ID: {item.id}
                        </div>
                      </td>

                      {isCropTab ? (
                        <>
                          <td className="px-6 py-4 text-sm text-[#64786b]">
                            {item.variety || '—'}
                          </td>
                          <td className="px-6 py-4 text-sm text-[#64786b]">
                            {item.category || '—'}
                          </td>
                        </>
                      ) : (
                        <td className="max-w-xs px-6 py-4 text-sm text-[#64786b]">
                          {item.description || '—'}
                        </td>
                      )}

                      <td className="px-6 py-4">
                        {getStatusBadge(item.is_active)}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#dfe9e1] px-3 py-2 text-xs font-semibold text-[#456451] transition hover:bg-[#f0f7f1]"
                          >
                            <Pencil size={14} />
                            Edit
                          </button>

                          <button
                            type="button"
                            disabled={actionLoading === item.id}
                            onClick={() => handleStatusChange(item)}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition disabled:opacity-50 ${
                              item.is_active
                                ? 'bg-red-50 text-red-600 hover:bg-red-100'
                                : 'bg-[#e8f5ec] text-[#168348] hover:bg-[#d9efdf]'
                            }`}
                          >
                            {actionLoading === item.id ? (
                              <LoaderCircle size={14} className="animate-spin" />
                            ) : item.is_active ? (
                              <XCircle size={14} />
                            ) : (
                              <CheckCircle2 size={14} />
                            )}
                            {item.is_active ? 'Deactivate' : 'Activate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="space-y-3 p-4 md:hidden">
              {filteredRecords.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-[#e4eee6] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-[#294b36]">
                        {isCropTab ? item.crop_name : item.name}
                      </h3>
                      <p className="mt-1 text-xs text-[#91a096]">
                        ID: {item.id}
                      </p>
                    </div>
                    {getStatusBadge(item.is_active)}
                  </div>

                  <div className="mt-3 space-y-1 text-sm text-[#718278]">
                    {isCropTab ? (
                      <>
                        <p>Variety: {item.variety || '—'}</p>
                        <p>Category: {item.category || '—'}</p>
                      </>
                    ) : (
                      <p>Description: {item.description || '—'}</p>
                    )}
                  </div>

                  <div className="mt-4 flex gap-2 border-t border-[#edf2ee] pt-3">
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#dfe9e1] px-3 py-2.5 text-xs font-semibold text-[#456451]"
                    >
                      <Pencil size={14} />
                      Edit
                    </button>

                    <button
                      type="button"
                      disabled={actionLoading === item.id}
                      onClick={() => handleStatusChange(item)}
                      className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold disabled:opacity-50 ${
                        item.is_active
                          ? 'bg-red-50 text-red-600'
                          : 'bg-[#e8f5ec] text-[#168348]'
                      }`}
                    >
                      {actionLoading === item.id ? (
                        <LoaderCircle size={14} className="animate-spin" />
                      ) : item.is_active ? (
                        <XCircle size={14} />
                      ) : (
                        <CheckCircle2 size={14} />
                      )}
                      {item.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {!loading && filteredRecords.length > 0 && (
          <div className="border-t border-[#edf2ee] px-5 py-4 text-xs text-[#82958a]">
            Showing {filteredRecords.length} of {records.length} records
          </div>
        )}
      </section>

      {/* Add/Edit modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#edf2ee] px-6 py-5">
              <div>
                <h2 className="text-lg font-extrabold text-[#174b31]">
                  {editingItem ? 'Edit' : 'Add'} {isCropTab ? 'Crop' : 'Expense Category'}
                </h2>
                <p className="mt-1 text-xs text-[#82958a]">
                  Enter the information below.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={formLoading}
                className="rounded-lg p-2 text-[#82958a] hover:bg-[#f2f8f4]"
                aria-label="Close dialog"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {isCropTab ? (
                <>
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#456451]">
                      Crop Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      name="crop_name"
                      value={form.crop_name}
                      onChange={handleFormChange}
                      maxLength={255}
                      required
                      placeholder="e.g. Tomato"
                      className="w-full rounded-xl border border-[#dfe9e1] px-4 py-3 text-sm outline-none focus:border-[#168348] focus:ring-2 focus:ring-[#168348]/10"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#456451]">
                      Variety
                    </label>
                    <input
                      name="variety"
                      value={form.variety}
                      onChange={handleFormChange}
                      maxLength={255}
                      placeholder="e.g. Cherry Tomato"
                      className="w-full rounded-xl border border-[#dfe9e1] px-4 py-3 text-sm outline-none focus:border-[#168348] focus:ring-2 focus:ring-[#168348]/10"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#456451]">
                      Crop Category
                    </label>
                    <input
                      name="category"
                      value={form.category}
                      onChange={handleFormChange}
                      maxLength={255}
                      placeholder="e.g. Vegetable"
                      className="w-full rounded-xl border border-[#dfe9e1] px-4 py-3 text-sm outline-none focus:border-[#168348] focus:ring-2 focus:ring-[#168348]/10"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#456451]">
                      Category Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      name="name"
                      value={form.name}
                      onChange={handleFormChange}
                      maxLength={255}
                      required
                      placeholder="e.g. Fertilizer"
                      className="w-full rounded-xl border border-[#dfe9e1] px-4 py-3 text-sm outline-none focus:border-[#168348] focus:ring-2 focus:ring-[#168348]/10"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#456451]">
                      Description
                    </label>
                    <textarea
                      name="description"
                      value={form.description}
                      onChange={handleFormChange}
                      maxLength={1000}
                      rows={4}
                      placeholder="Describe this expense category..."
                      className="w-full resize-y rounded-xl border border-[#dfe9e1] px-4 py-3 text-sm outline-none focus:border-[#168348] focus:ring-2 focus:ring-[#168348]/10"
                    />
                  </div>
                </>
              )}

              {formError && (
                <div className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  <p>{formError}</p>
                </div>
              )}

              <div className="flex flex-col-reverse gap-3 border-t border-[#edf2ee] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={formLoading}
                  className="rounded-xl border border-[#dfe9e1] px-5 py-3 text-sm font-semibold text-[#64786b] hover:bg-[#f7faf7] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={formLoading}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#168348] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#126b3a] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {formLoading && (
                    <LoaderCircle size={16} className="animate-spin" />
                  )}
                  {formLoading
                    ? 'Saving...'
                    : editingItem
                      ? 'Save Changes'
                      : 'Create Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCropLibraryPage;
