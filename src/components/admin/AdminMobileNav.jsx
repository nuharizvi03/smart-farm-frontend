
import {
  LayoutDashboard,
  Users,
  Activity,
  ShieldCheck,
  Settings,
} from 'lucide-react';

import { NavLink } from 'react-router-dom';

const mobileNavigationItems = [
  {
    title: 'Overview',
    path: '/admin/dashboard',
    icon: LayoutDashboard,
  },
  {
    title: 'Farmers',
    path: '/admin/users',
    icon: Users,
  },
  {
    title: 'Operations',
    path: '/admin/operations',
    icon: Activity,
  },
  {
    title: 'Compliance',
    path: '/admin/audit-logs',
    icon: ShieldCheck,
  },
  {
    title: 'System',
    path: '/admin/settings',
    icon: Settings,
  },
];

const AdminMobileNav = () => {
  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#e5eee8] shadow-[0_-4px_15px_rgba(20,60,35,0.05)]">
      <div className="grid grid-cols-5 h-[68px] items-center px-1">
        {mobileNavigationItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/admin/dashboard'}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 h-full transition-colors ${
                  isActive
                    ? 'text-[#168348]'
                    : 'text-[#91a198] hover:text-[#52675a]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={20}
                    strokeWidth={isActive ? 2.5 : 1.8}
                  />

                  <span className="text-[10px] font-semibold">
                    {item.title}
                  </span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};

export default AdminMobileNav;
