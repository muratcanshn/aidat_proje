import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useApp } from '@/context/AppContext';
import {
  LayoutDashboard, Users, Receipt, Megaphone, BarChart3, Settings,
  Building2, ChevronLeft, ChevronRight, LogOut, AlertTriangle
} from 'lucide-react';

const adminNavItems = [
  { icon: LayoutDashboard, label: 'Gösterge Paneli', path: '/admin' },
  { icon: Users, label: 'Sakinler', path: '/admin/residents' },
  { icon: Receipt, label: 'Aidatlar', path: '/admin/dues' },
  { icon: Megaphone, label: 'Duyurular', path: '/admin/announcements' },
  { icon: BarChart3, label: 'Raporlar', path: '/admin/reports' },
  { icon: Settings, label: 'Ayarlar', path: '/admin/settings' },
];

const residentNavItems = [
  { icon: LayoutDashboard, label: 'Gösterge Paneli', path: '/dashboard' },
  { icon: Receipt, label: 'Aidatlarım', path: '/dashboard/dues' },
  { icon: Megaphone, label: 'Duyurular', path: '/dashboard/announcements' },
];

export default function Sidebar() {
  const { user, isAdmin, logout } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const navItems = isAdmin ? adminNavItems : residentNavItems;

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside
      className={`fixed left-0 top-0 h-full bg-[#EDE9E0] shadow-[2px_0_12px_rgba(45,41,38,0.04)] z-40 flex flex-col transition-all duration-250 ${collapsed ? 'w-[72px]' : 'w-[260px]'}`}
      style={{ transitionTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)' }}
    >
      {/* Brand */}
      <div className={`flex items-center gap-3 px-6 h-[64px] border-b border-[#D9D4CC] ${collapsed ? 'justify-center px-2' : ''}`}>
        <Building2 size={24} className="text-[#4A6741] shrink-0" />
        {!collapsed && (
          <span className="font-dm font-semibold text-base text-[#2D2926]">Aidat Takip</span>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 space-y-1">
        {navItems.map(item => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 h-10 rounded-[10px] px-3 transition-all duration-150 ${collapsed ? 'justify-center px-2' : ''} ${
                isActive
                  ? 'bg-white text-[#4A6741] font-medium shadow-[0_2px_12px_rgba(45,41,38,0.06)]'
                  : 'text-[#6B6560] hover:bg-white/50'
              }`}
              title={collapsed ? item.label : undefined}
            >
              <Icon size={20} className="shrink-0" />
              {!collapsed && (
                <span className="font-inter text-sm truncate">{item.label}</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* User Card */}
      <div className={`px-4 py-4 border-t border-[#D9D4CC] ${collapsed ? 'px-2' : ''}`}>
        <div className={`flex items-center gap-3 ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-9 h-9 rounded-full bg-[#4A6741] flex items-center justify-center text-white font-dm font-semibold text-sm shrink-0">
            {getInitials(user?.name || 'U')}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="font-inter font-medium text-sm text-[#2D2926] truncate">{user?.name}</p>
              <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-inter font-semibold ${
                isAdmin ? 'bg-[#4A6741]/10 text-[#4A6741]' : 'bg-[#8B7355]/10 text-[#8B7355]'
              }`}>
                {isAdmin ? 'Yönetici' : 'Sakin'}
              </span>
            </div>
          )}
        </div>
        <button
          onClick={() => setShowLogoutConfirm(true)}
          className={`mt-3 flex items-center gap-2 text-[#B85C38] hover:text-[#9A4A2E] transition-colors text-sm font-inter ${collapsed ? 'justify-center w-full' : ''}`}
          title="Çıkış Yap"
        >
          <LogOut size={16} />
          {!collapsed && <span>Çıkış Yap</span>}
        </button>
      </div>

      {/* Collapse Toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-1/2 w-6 h-6 bg-white rounded-full shadow-md flex items-center justify-center text-[#6B6560] hover:text-[#2D2926] transition-colors border border-[#D9D4CC]"
      >
        {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>

      {/* Logout Confirm Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
          <div className="absolute inset-0 bg-[rgba(45,41,38,0.4)] backdrop-blur-sm" onClick={() => setShowLogoutConfirm(false)} />
          <div className="relative bg-white rounded-2xl shadow-[0_16px_48px_rgba(45,41,38,0.18)] p-6 max-w-[400px] w-full mx-4 animate-scale-in">
            <div className="flex flex-col items-center text-center">
              <AlertTriangle size={32} className="text-[#C4953A] mb-3" />
              <h3 className="font-dm font-semibold text-lg text-[#2D2926]">Çıkış Yap</h3>
              <p className="font-inter text-sm text-[#6B6560] mt-1">Çıkış yapmak istediğinize emin misiniz?</p>
              <div className="flex gap-3 mt-5 w-full">
                <button
                  onClick={() => setShowLogoutConfirm(false)}
                  className="flex-1 h-10 rounded-[10px] border border-[#D9D4CC] text-[#6B6560] font-inter font-medium text-sm hover:bg-[#EDE9E0] transition-colors"
                >
                  İptal
                </button>
                <button
                  onClick={handleLogout}
                  className="flex-1 h-10 rounded-[10px] bg-[#B85C38] text-white font-inter font-medium text-sm hover:bg-[#9A4A2E] transition-colors"
                >
                  Çıkış Yap
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
