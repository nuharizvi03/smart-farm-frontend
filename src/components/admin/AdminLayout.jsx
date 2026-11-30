
import { useState } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { X, LayoutDashboard, Users, Sprout, ClipboardList, Settings } from 'lucide-react';

import AdminSidebar from './AdminSidebar';
import AdminHeader from './AdminHeader';
import AdminMobileNav from './AdminMobileNav';

const mobileMenuItems = [
  { title: 'Overview', path: '/admin/dashboard', icon: LayoutDashboard },
  { title: 'Farmers & Tenants', path: '/admin/users', icon: Users },
  { title: 'Crop Library', path: '/admin/crops', icon: Sprout },
  { title: 'Extension Officers', path: '/admin/extension-officers', icon: Users },
  { title: 'Audit Logs', path: '/admin/audit-logs', icon: ClipboardList },
  { title: 'Settings', path: '/admin/settings', icon: Settings },
];

const AdminLayout = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f2f9f5]">
      {/* Desktop Sidebar */}
      <AdminSidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((previous) => !previous)}
      />

      {/* Main Content Area */}
      <div
        className={`min-h-screen transition-all duration-300 ${
          sidebarCollapsed ? 'lg:ml-[88px]' : 'lg:ml-[260px]'
        }`}
      >
        <AdminHeader
          onMobileMenuClick={() => setMobileMenuOpen(true)}
        />

        <main className="min-h-[calc(100vh-76px)] px-4 py-5 sm:px-6 lg:px-8 pb-24 lg:pb-8">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <AdminMobileNav />

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileMenuOpen(false)}
            className="absolute inset-0 bg-black/40"
          />

          <aside className="absolute left-0 top-0 bottom-0 w-[280px] max-w-[85vw] bg-white shadow-xl">
            <div className="h-[76px] px-5 flex items-center justify-between border-b border-[#e5eee8]">
              <div>
                <h2 className="text-lg font-extrabold text-[#174b31]">FarmWise</h2>
                <p className="text-[10px] font-semibold tracking-[2px] text-[#82958a]">
                  ADMIN CONSOLE
                </p>
              </div>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg text-[#687b70] hover:bg-[#f2f8f4]"
                aria-label="Close menu"
              >
                <X size={20} />
              </button>
            </div>

            <nav className="p-4 space-y-2">
              {mobileMenuItems.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    end={item.path === '/admin/dashboard'}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold ${
                        isActive
                          ? 'bg-[#e8f5ec] text-[#168348]'
                          : 'text-[#687b70] hover:bg-[#f3f8f4]'
                      }`
                    }
                  >
                    <Icon size={19} />
                    <span>{item.title}</span>
                  </NavLink>
                );
              })}
            </nav>
          </aside>
        </div>
      )}
    </div>
  );
};

export default AdminLayout;
