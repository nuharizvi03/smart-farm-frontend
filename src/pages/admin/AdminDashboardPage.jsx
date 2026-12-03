
import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Users,
  Sprout,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';

import api from '../../services/api';

import RevenueExpensesChart from '../../components/admin/analytics/RevenueExpensesChart';
import ExpenseDistributionChart from '../../components/admin/analytics/ExpenseDistributionChart';
import ProfitTrendChart from '../../components/admin/analytics/ProfitTrendChart';
import CropPerformanceChart from '../../components/admin/analytics/CropPerformanceChart';
import RecentActivity from '../../components/admin/analytics/RecentActivity';

const AdminDashboardPage = () => {
  // Dashboard statistics
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Analytics data
  const [analytics, setAnalytics] = useState({
    revenueExpenses: [],
    expenseDistribution: [],
    profitTrend: [],
    cropPerformance: [],
    recentActivity: [],
  });

  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [analyticsError, setAnalyticsError] = useState('');

  // Fetch existing dashboard statistics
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

  // Fetch all analytics data
  const fetchAnalyticsData = useCallback(async () => {
    try {
      setAnalyticsLoading(true);
      setAnalyticsError('');

      const endpoints = [
        '/admin/analytics/revenue-expenses',
        '/admin/analytics/expense-distribution',
        '/admin/analytics/profit-trend',
        '/admin/analytics/crop-performance',
        '/admin/audit-logs',
      ];

      // Execute all API requests independently
      const results = await Promise.allSettled(
        endpoints.map((endpoint) => api.get(endpoint))
      );

      // Extract successful API responses
      const getResponseData = (result) => {
        if (
          result.status === 'fulfilled' &&
          result.value.data?.success === true
        ) {
          return result.value.data.data;
        }

        return null;
      };

      const [
        revenueData,
        expenseData,
        profitData,
        cropData,
        activityData,
      ] = results.map(getResponseData);

      // Update analytics state
      setAnalytics({
        revenueExpenses: revenueData?.chart_data || [],
        expenseDistribution: expenseData?.chart_data || [],
        profitTrend: profitData?.chart_data || [],
        cropPerformance: cropData?.chart_data || [],
        recentActivity: Array.isArray(activityData)
          ? activityData
          : [],
      });

      // Detect failed or unsuccessful API responses
      const hasFailedRequest = results.some(
        (result) =>
          result.status === 'rejected' ||
          result.value?.data?.success !== true
      );

      if (hasFailedRequest) {
        setAnalyticsError(
          'Some dashboard analytics could not be loaded. Please refresh to try again.'
        );
      }
    } catch (err) {
      console.error('Admin analytics error:', err);

      setAnalyticsError(
        'Unable to load dashboard analytics. Please try again.'
      );
    } finally {
      setAnalyticsLoading(false);
    }
  }, []);

  // Initial dashboard loading
  useEffect(() => {
    fetchDashboardStats();
    fetchAnalyticsData();
  }, [fetchDashboardStats, fetchAnalyticsData]);

  // Refresh both dashboard statistics and analytics
  const handleRefresh = () => {
    fetchDashboardStats();
    fetchAnalyticsData();
  };

  // Existing overview cards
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

  const isRefreshing = loading || analyticsLoading;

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
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="inline-flex items-center gap-2 rounded-xl border border-[#e5eee8] bg-white px-4 py-2 text-sm font-semibold text-[#174b31] shadow-sm hover:bg-[#f2f8f4] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={isRefreshing ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </div>

      {/* Dashboard Error Message */}
      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-700">{error}</p>

          <button
            type="button"
            onClick={handleRefresh}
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

      {/* Platform Monitoring - Existing Section Preserved */}
      <div className="rounded-2xl border border-[#e5eee8] bg-white p-6 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-[#174b31]">
            Platform Monitoring
          </h2>

          <p className="mt-1 text-sm text-[#82958a]">
            Monitor the availability and operational health of the platform.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">

          {/* API Status */}
          <div className="rounded-xl border border-[#e5eee8] bg-[#fbfdfb] p-4">
            <p className="text-sm font-semibold text-[#687b70]">
              API Status
            </p>

            <div className="mt-3 flex items-center gap-2">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  stats?.system_health?.api_status === 'online'
                    ? 'bg-green-500'
                    : 'bg-red-500'
                }`}
              />

              <span className="text-lg font-bold text-[#174b31]">
                {loading
                  ? 'Checking...'
                  : stats?.system_health?.api_status === 'online'
                    ? 'Online'
                    : 'Unavailable'}
              </span>
            </div>

            <p className="mt-2 text-xs text-[#91a198]">
              API service availability
            </p>
          </div>

          {/* Database Status */}
          <div className="rounded-xl border border-[#e5eee8] bg-[#fbfdfb] p-4">
            <p className="text-sm font-semibold text-[#687b70]">
              Database Status
            </p>

            <div className="mt-3 flex items-center gap-2">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  stats?.system_health?.database_status === 'connected'
                    ? 'bg-green-500'
                    : 'bg-red-500'
                }`}
              />

              <span className="text-lg font-bold text-[#174b31]">
                {loading
                  ? 'Checking...'
                  : stats?.system_health?.database_status === 'connected'
                    ? 'Connected'
                    : 'Disconnected'}
              </span>
            </div>

            <p className="mt-2 text-xs text-[#91a198]">
              Database connection status
            </p>
          </div>

          {/* Overall System Health */}
          <div className="rounded-xl border border-[#e5eee8] bg-[#fbfdfb] p-4">
            <p className="text-sm font-semibold text-[#687b70]">
              Overall System Health
            </p>

            <div className="mt-3 flex items-center gap-2">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  stats?.system_health?.overall_status === 'operational'
                    ? 'bg-green-500'
                    : 'bg-amber-500'
                }`}
              />

              <span className="text-lg font-bold text-[#174b31]">
                {loading
                  ? 'Checking...'
                  : stats?.system_health?.overall_status === 'operational'
                    ? 'Operational'
                    : 'Attention Required'}
              </span>
            </div>

            <p className="mt-2 text-xs text-[#91a198]">
              Overall platform operational status
            </p>
          </div>

        </div>
      </div>

      {/* Analytics Error Message */}
      {analyticsError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm text-amber-800">
            {analyticsError}
          </p>

          <button
            type="button"
            onClick={fetchAnalyticsData}
            disabled={analyticsLoading}
            className="text-sm font-semibold text-amber-800 underline disabled:opacity-60"
          >
            Retry analytics
          </button>
        </div>
      )}

      {/* Revenue vs Expenses and Expense Distribution */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <RevenueExpensesChart
          data={analytics.revenueExpenses}
          loading={analyticsLoading}
        />

        <ExpenseDistributionChart
          data={analytics.expenseDistribution}
          loading={analyticsLoading}
        />
      </div>

      {/* Monthly Profit Trend */}
      <ProfitTrendChart
        data={analytics.profitTrend}
        loading={analyticsLoading}
      />

      {/* Crop Performance */}
      <CropPerformanceChart
        data={analytics.cropPerformance}
        loading={analyticsLoading}
      />

      {/* Recent Activity */}
      <RecentActivity
        data={analytics.recentActivity}
        loading={analyticsLoading}
      />

    </div>
  );
};

export default AdminDashboardPage;
