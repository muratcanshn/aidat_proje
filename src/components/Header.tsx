import { useState } from 'react';
import { useLocation } from 'react-router';
import { Bell, Search, Menu, X } from 'lucide-react';

const pageTitles: Record<string, string> = {
  '/admin': 'Gösterge Paneli',
  '/admin/residents': 'Sakinler',
  '/admin/dues': 'Aidat Yönetimi',
  '/admin/announcements': 'Duyurular',
  '/admin/reports': 'Raporlar',
  '/admin/settings': 'Ayarlar',
  '/dashboard': 'Gösterge Paneli',
  '/dashboard/dues': 'Aidatlarım',
  '/dashboard/announcements': 'Duyurular',
};

export default function Header() {
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const pageTitle = pageTitles[location.pathname] || 'Gösterge Paneli';

  return (
    <header className="fixed top-0 right-0 left-0 lg:left-[260px] h-16 bg-white border-b border-[#D9D4CC] z-30 flex items-center justify-between px-4 lg:px-8">
      {/* Mobile Menu Button */}
      <button
        className="lg:hidden p-2 text-[#6B6560] hover:text-[#2D2926]"
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
      >
        {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Page Title */}
      <h1 className="font-dm font-semibold text-[22px] text-[#2D2926] hidden lg:block">
        {pageTitle}
      </h1>

      {/* Center - Search */}
      <div className="hidden md:flex items-center">
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9A9590]" />
          <input
            type="text"
            placeholder="Ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-[320px] h-10 bg-[#F7F9F6] border border-[#D9D4CC] rounded-full pl-10 pr-4 font-inter text-sm text-[#2D2926] placeholder:text-[#9A9590] focus:outline-none focus:border-[#4A6741] focus:shadow-[0_0_0_3px_rgba(74,103,65,0.1)] transition-all"
          />
        </div>
      </div>

      {/* Right - Notifications */}
      <div className="flex items-center gap-3">
        <button className="relative p-2 text-[#6B6560] hover:text-[#2D2926] transition-colors">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#B85C38] rounded-full" />
        </button>
      </div>
    </header>
  );
}
