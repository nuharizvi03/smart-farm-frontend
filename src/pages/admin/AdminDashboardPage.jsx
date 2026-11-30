
import { useCallback, useEffect, useState } from 'react';
import { Activity, Users, Sprout, ShieldCheck, RefreshCw } from 'lucide-react';
import api from '../../services/api';

const AdminDashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardStats = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/admin/dashboard');

      if (response.data.success) {
        setStats(response.data.data);
      } else {
        setError('Unable to retrieve dashboard statistics.');
      }
    } catch (err) {
      console.error('Admin dashboard error:', err);

      setError(
        err.response?.data?.message ||
        'Failed to load dashboard statistics. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardStats();
  }, [fetchDashboardStats]);

  const overviewCards = [
    {
      title: 'Total Farmers',
      value: stats?.total_farmers ?? '-',
      description: 'Registered farmer accounts',
      icon: Users,
    },
    {
      title: 'Active Crop Plans',
      value: stats?.active_crop_plans ?? '-',
      description: 'Currently active crop plans',
      icon: Sprout,
    },
    {
      title: 'Active Sessions',
      value: stats?.active_sessions ?? '-',
      description: 'Valid Sanctum sessions/tokens',
      icon: Activity,
    },
    {
      title: 'System Alerts',
      value: stats?.system_errors?.total ?? '-',
      description: 'Failed background jobs',
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#174b31]">
            System Overview
          </h1>
          <p className="mt-1 text-sm text-[#82958a]">
            Monitor platform activity and manage your SmartFarm system.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchDashboardStats}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-[#e5eee8] bg-white px-4 py-2 text-sm font-semibold text-[#174b31] shadow-sm hover:bg-[#f2f8f4] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-700">{error}</p>
          <button
            type="button"
            onClick={fetchDashboardStats}
            className="text-sm font-semibold text-red-700 underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Overview Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {overviewCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-2xl border border-[#e5eee8] bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e8f5ec]">
                  <Icon size={21} className="text-[#168348]" />
                </div>
                <span className="text-xs font-medium text-[#91a198]">
                  Overview
                </span>
              </div>

              <h2 className="mt-5 text-sm font-semibold text-[#687b70]">
                {card.title}
              </h2>

              <p className="mt-1 text-3xl font-extrabold text-[#174b31]">
                {loading ? '...' : card.value}
              </p>

              <p className="mt-2 text-xs text-[#91a198]">
                {card.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Platform Monitoring */}
      <div className="rounded-2xl border border-[#e5eee8] bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-[#174b31]">
          Platform Monitoring
        </h2>

        <p className="mt-2 text-sm text-[#82958a]">
          Dashboard monitoring sections will be implemented using the
          supplied Admin Dashboard design.
        </p>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
