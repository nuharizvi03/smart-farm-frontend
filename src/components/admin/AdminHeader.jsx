
import { Search, Bell, Menu, ChevronDown } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const AdminHeader = ({ onMobileMenuClick }) => {
  const { user } = useAuth();

  const adminName = user?.name || 'System Administrator';
  const adminInitial = adminName.charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-30 h-[76px] bg-white/95 backdrop-blur border-b border-[#e5eee8]">
      <div className="h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">

        {/* Mobile menu and page heading */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onMobileMenuClick}
            className="lg:hidden p-2 rounded-lg text-[#52675a] hover:bg-[#f2f8f4]"
            aria-label="Open navigation menu"
          >
            <Menu size={22} />
          </button>

          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-[#174b31] truncate">
              Admin Operations & Command Center
            </h2>
            <p className="hidden sm:block text-xs text-[#82958a]">
              Platform overview and system monitoring
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="hidden md:flex items-center w-full max-w-[280px] h-10 px-3 gap-2 bg-[#f5f8f5] border border-[#e8eee9] rounded-xl">
          <Search size={17} className="text-[#82958a] shrink-0" />

          <input
            type="text"
            placeholder="Search anything..."
            className="w-full bg-transparent outline-none text-sm text-[#174b31] placeholder:text-[#9aaa9f]"
          />

          <span className="text-[10px] text-[#9aaa9f] border border-[#dce6df] rounded px-1.5 py-0.5">
            /
          </span>
        </div>

        {/* Admin actions */}
        <div className="flex items-center gap-2 sm:gap-4">

          <button
            type="button"
            className="relative p-2 rounded-xl text-[#687b70] hover:bg-[#f2f8f4]"
            aria-label="Notifications"
          >
            <Bell size={20} />

            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#e65d5d] rounded-full border-2 border-white" />
          </button>

          <div className="h-8 w-px bg-[#e5eee8] hidden sm:block" />

          {/* Admin profile */}
          <button
            type="button"
            className="flex items-center gap-2 sm:gap-3"
          >
            <div className="w-9 h-9 rounded-full bg-[#e8f5ec] border border-[#cfe8d7] flex items-center justify-center text-sm font-bold text-[#168348]">
              {adminInitial}
            </div>

            <div className="hidden sm:block text-left">
              <p className="text-xs font-bold text-[#174b31]">
                {adminName}
              </p>
              <p className="text-[10px] text-[#82958a]">
                Administrator
              </p>
            </div>

            <ChevronDown
              size={15}
              className="hidden sm:block text-[#82958a]"
            />
          </button>

        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
