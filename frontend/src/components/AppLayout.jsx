import { useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Ticket,
  PlusCircle,
  ShieldCheck,
  Activity,
  LogOut,
  Menu,
  X,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import BrandLogo from './BrandLogo';

export default function AppLayout() {
  const { user, isAdmin, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const userLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/tickets', label: 'My Tickets', icon: Ticket },
    { to: '/tickets/new', label: 'Create Ticket', icon: PlusCircle },
  ];

  const adminLinks = [
    { to: '/admin/dashboard', label: 'Admin Dashboard', icon: LayoutDashboard },
    { to: '/admin/tickets', label: 'All Tickets', icon: ShieldCheck },
    { to: '/admin/activity-logs', label: 'Activity Logs', icon: Activity },
  ];

  const links = isAdmin ? adminLinks : userLinks;

  const handleLogout = async () => {
    await logout();
    toast.info('You have been signed out.');
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
      isActive
        ? 'bg-[#7657E8] text-white shadow-md shadow-[#7657E8]/30'
        : 'text-[#C8C3E6] hover:bg-white/8 hover:text-white'
    }`;

  const getInitials = (name = '') =>
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || 'U';

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-[#17143A] text-white">
      <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
        <BrandLogo dark />
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-[#C8C3E6] hover:bg-white/10 lg:hidden"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <nav aria-label="Main navigation" className="flex-1 space-y-1.5 px-3.5 py-6">
        <p className="px-3.5 pb-2 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#8E89B4]">
          {isAdmin ? 'Admin Console' : 'Support Portal'}
        </p>
        {links.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={navLinkClass}
            >
              <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}

        {!isAdmin && (
          <div className="mt-6 pt-5 border-t border-white/10">
            <div className="rounded-2xl bg-gradient-to-br from-[#231E54] to-[#17143A] p-4 ring-1 ring-white/10">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#20BFA9]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Fast-Track Support
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#B8B3D8]">
                Need help with billing, access, or technical bugs? Raise a ticket anytime.
              </p>
              <NavLink
                to="/tickets/new"
                onClick={() => setMobileOpen(false)}
                className="mt-3 inline-flex w-full items-center justify-center rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#7657E8] transition-colors"
              >
                + New Ticket
              </NavLink>
            </div>
          </div>
        )}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="mb-3 flex items-center gap-3 rounded-2xl bg-white/6 px-3 py-2.5 ring-1 ring-white/8">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#7657E8] to-[#FF8B70] text-xs font-bold text-white">
            {getInitials(user?.name)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
            <p className="truncate text-xs text-[#A5A0C9]">{user?.email}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/5 px-3 py-2 text-sm font-medium text-[#E3DFF5] hover:bg-[#FF8B70]/15 hover:text-[#FFB19E] hover:border-[#FF8B70]/40 transition-colors"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F6F4FA]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64 shadow-xl shadow-[#17143A]/10">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#17143A]/65 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-50 w-72 max-w-[85vw] shadow-2xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col lg:pl-64 min-w-0">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#E9E5F1] bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-xl border border-[#E9E5F1] bg-white p-2 text-[#25233D] hover:bg-[#F6F4FA] lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="lg:hidden">
              <BrandLogo dark={false} compact />
            </div>
            <span className="hidden lg:inline-flex items-center gap-2 text-xs font-medium text-[#77758E]">
              <span className="h-2 w-2 rounded-full bg-[#20BFA9]" aria-hidden="true" />
              HUMANLI HELPDESK Workspace
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-block text-xs font-medium text-[#77758E]">
              Signed in as <strong className="font-semibold text-[#25233D]">{user?.name}</strong>
            </span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold tracking-wide ${
                isAdmin
                  ? 'bg-[#17143A] text-white'
                  : 'bg-[#EFEBFD] text-[#7657E8] ring-1 ring-[#D9CFF8]'
              }`}
            >
              {isAdmin ? 'Administrator' : 'User'}
            </span>
          </div>
        </header>

        <main
          key={location.pathname}
          className="animate-page-enter flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
