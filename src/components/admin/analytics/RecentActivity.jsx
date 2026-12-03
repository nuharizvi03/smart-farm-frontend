
import { Activity, User, Clock } from 'lucide-react';

const formatDate = (date) => {
  if (!date) return 'Date unavailable';

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Date unavailable';
  }

  return parsedDate.toLocaleString('en-LK', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
};

const RecentActivity = ({ data = [], loading = false }) => {
  const activities = [...data]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 8);

  return (
    <div className="rounded-2xl border border-[#e5eee8] bg-white p-5 shadow-sm">
      <div className="mb-5">
        <h2 className="text-base font-bold text-[#174b31]">
          Recent Activity
        </h2>
        <p className="mt-1 text-sm text-[#82958a]">
          Latest recorded activities across the platform
        </p>
      </div>

      {loading ? (
        <p className="py-10 text-center text-sm text-[#82958a]">
          Loading recent activities...
        </p>
      ) : activities.length === 0 ? (
        <div className="py-10 text-center">
          <Activity className="mx-auto text-[#91a198]" size={28} />
          <p className="mt-3 text-sm text-[#82958a]">
            No recent activities recorded.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#f0f4f1]">
          {activities.map((item) => (
            <div
              key={item.id}
              className="flex items-start gap-3 py-4 first:pt-0 last:pb-0"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e8f5ec]">
                <Activity size={18} className="text-[#168348]" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[#174b31]">
                  {(item.action_type || 'ACTIVITY').replaceAll('_', ' ')}
                </p>

                <p className="mt-1 text-sm text-[#687b70]">
                  {item.description || 'Activity recorded'}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#91a198]">
                  <span className="inline-flex items-center gap-1">
                    <User size={13} />
                    {item.user?.full_name || 'System / Unknown user'}
                  </span>

                  <span className="inline-flex items-center gap-1">
                    <Clock size={13} />
                    {formatDate(item.created_at)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RecentActivity;
