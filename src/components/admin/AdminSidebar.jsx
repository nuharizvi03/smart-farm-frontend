
import {
  LayoutDashboard,
  Users,
  Sprout,
  ClipboardList,
  ShieldCheck,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  Leaf,
} from 'lucide-react';

import { NavLink } from 'react-router-dom';

const navigationItems = [
  {
    title: 'Overview',
    path: '/admin/dashboard',
    icon: LayoutDashboard,
  },
  {
    title: 'Farmers & Tenants',
    path: '/admin/users',
    icon: Users,
  },
  {
    title: 'Crop Library',
    path: '/admin/crops',
    icon: Sprout,
  },
  {
    title: 'Extension Officers',
    path: '/admin/extension-officers',
    icon: Users,
  },
  {
    title: 'Audit Logs',
    path: '/admin/audit-logs',
    icon: ClipboardList,
  },
];

const AdminSidebar = ({ collapsed = false, onToggle }) => {
  return (
    <aside
      className={`
        fixed left-0 top-0 z-40
        hidden lg:flex flex-col
        h-screen
        bg-white border-r border-[#e5eee8]
        transition-all duration-300
        ${collapsed ? 'w-[88px]' : 'w-[260px]'}
      `}
    >
      {/* Logo */}
      <div className="h-[76px] flex items-center px-6 border-b border-[#edf2ee]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#e8f5ec] flex items-center justify-center">
            <Leaf size={23} className="text-[#168348]" />
          </div>

          {!collapsed && (
            <div>
              <h1 className="text-xl font-extrabold text-[#174b31]">
                FarmWise
              </h1>
              <p className="text-[10px] font-semibold tracking-[2px] text-[#82958a]">
                ADMIN CONSOLE
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-4 py-6">
        <p
          className={`text-[10px] font-bold tracking-[1.5px] text-[#9aaa9f] mb-4 px-3 ${
            collapsed ? 'hidden' : ''
          }`}
        >
          MAIN MENU
        </p>

        <div className="space-y-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                title={collapsed ? item.title : undefined}
                end={item.path === '/admin/dashboard'}
                className={({ isActive }) =>
                  `
                  flex items-center gap-3 px-3 py-3 rounded-xl
                  text-sm font-semibold transition-all duration-200
                  ${
                    isActive
                      ? 'bg-[#e8f5ec] text-[#168348]'
                      : 'text-[#687b70] hover:bg-[#f3f8f4] hover:text-[#174b31]'
                  }
                  ${collapsed ? 'justify-center' : ''}
                  `
                }
              >
                <Icon size={20} strokeWidth={2} />

                {!collapsed && <span>{item.title}</span>}
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Settings */}
      <div className="px-4 py-4 border-t border-[#edf2ee]">
        <NavLink
          to="/admin/settings"
          title={collapsed ? 'Settings' : undefined}
          className={({ isActive }) =>
            `
            flex items-center gap-3 px-3 py-3 rounded-xl
            text-sm font-semibold
            ${
              isActive
                ? 'bg-[#e8f5ec] text-[#168348]'
                : 'text-[#687b70] hover:bg-[#f3f8f4]'
            }
            ${collapsed ? 'justify-center' : ''}
            `
          }
        >
          <Settings size={20} />
          {!collapsed && <span>Settings</span>}
        </NavLink>

        <button
          type="button"
          onClick={onToggle}
          className="hidden lg:flex w-full items-center justify-center gap-2 mt-3 py-2 rounded-lg text-xs font-semibold text-[#82958a] hover:bg-[#f3f8f4]"
        >
          {collapsed ? (
            <ChevronRight size={17} />
          ) : (
            <>
              <ChevronLeft size={17} />
              Collapse Sidebar
            </>
          )}
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
