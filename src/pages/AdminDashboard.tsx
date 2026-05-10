import { useMemo } from 'react';
import { useNavigate } from 'react-router';
import { userStore, debtStore, paymentStore, announcementStore } from '@/data/store';
import {
  Wallet, Banknote, Clock, Users, ArrowUpRight, ArrowDownRight,
  UserPlus, Receipt, Megaphone, CheckCircle
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = {
  paid: '#4A6741',
  unpaid: '#B85C38',
  partial: '#C4953A',
};

export default function AdminDashboard() {
  const navigate = useNavigate();

  const stats = useMemo(() => {
    const allDebts = debtStore.getAll();
    const allPayments = paymentStore.getAll();
    const residents = userStore.getResidents();

    const totalDebt = allDebts
      .filter(d => d.status === 'unpaid')
      .reduce((sum, d) => sum + d.amount, 0);
    const totalCollected = allPayments.reduce((sum, p) => sum + p.amount, 0);
    const pendingCount = allDebts.filter(d => d.status === 'unpaid').length;
    const residentCount = residents.filter(r => r.status === 'active').length;

    return { totalDebt, totalCollected, pendingCount, residentCount };
  }, []);

  const chartData = useMemo(() => {
    const payments = paymentStore.getAll();
    const months = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz'];
    return months.map((month, i) => ({
      month,
      amount: payments
        .filter(p => {
          const d = new Date(p.paymentDate);
          return d.getMonth() === i;
        })
        .reduce((sum, p) => sum + p.amount, 0),
    }));
  }, []);

  const pieData = useMemo(() => {
    const debts = debtStore.getAll();
    const paid = debts.filter(d => d.status === 'paid').reduce((s, d) => s + d.amount, 0);
    const unpaid = debts.filter(d => d.status === 'unpaid').reduce((s, d) => s + d.amount, 0);
    return [
      { name: 'Ödendi', value: paid, color: COLORS.paid },
      { name: 'Ödenmedi', value: unpaid, color: COLORS.unpaid },
    ];
  }, []);

  const recentPayments = useMemo(() => {
    return paymentStore.getAll()
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  }, []);

  const announcements = useMemo(() => {
    return announcementStore.getAll()
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 3);
  }, []);

  const getResidentName = (id: string) => {
    const user = userStore.getById(id);
    return user?.name || 'Bilinmiyor';
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const statCards = [
    {
      label: 'TOPLAM BORÇ',
      value: `₺${stats.totalDebt.toLocaleString('tr-TR')}`,
      icon: Wallet,
      iconBg: 'bg-[#B85C38]/10',
      iconColor: '#B85C38',
      trend: '+12%',
      trendUp: false,
    },
    {
      label: 'TAHSİLAT',
      value: `₺${stats.totalCollected.toLocaleString('tr-TR')}`,
      icon: Banknote,
      iconBg: 'bg-[#4A6741]/10',
      iconColor: '#4A6741',
      trend: '+8%',
      trendUp: true,
    },
    {
      label: 'BEKLEYEN',
      value: stats.pendingCount.toString(),
      icon: Clock,
      iconBg: 'bg-[#C4953A]/10',
      iconColor: '#C4953A',
      trend: '-3%',
      trendUp: true,
    },
    {
      label: 'SAKİN SAYISI',
      value: stats.residentCount.toString(),
      icon: Users,
      iconBg: 'bg-[#4A6741]/10',
      iconColor: '#4A6741',
      trend: '+2',
      trendUp: true,
    },
  ];

  const quickActions = [
    { icon: UserPlus, label: 'Sakin Ekle', desc: 'Yeni sakin kaydı', path: '/admin/residents', color: '#4A6741' },
    { icon: Receipt, label: 'Aidat Tanımla', desc: 'Yeni dönem ekle', path: '/admin/dues', color: '#8B7355' },
    { icon: Megaphone, label: 'Duyuru Yayınla', desc: 'Yeni duyuru oluştur', path: '/admin/announcements', color: '#4A6741' },
    { icon: Banknote, label: 'Ödeme Al', desc: 'Ödeme kaydet', path: '/admin/dues', color: '#8B7355' },
  ];

  return (
    <div className="space-y-7">
      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div
              key={i}
              className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(45,41,38,0.06)] p-6 hover:shadow-[0_8px_24px_rgba(45,41,38,0.10)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-10 h-10 rounded-full ${stat.iconBg} flex items-center justify-center`}>
                  <Icon size={20} style={{ color: stat.iconColor }} />
                </div>
                <span className={`inline-flex items-center gap-1 text-xs font-inter font-medium px-2 py-0.5 rounded-full ${
                  stat.trendUp ? 'bg-[#4A6741]/10 text-[#4A6741]' : 'bg-[#B85C38]/10 text-[#B85C38]'
                }`}>
                  {stat.trendUp ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                  {stat.trend}
                </span>
              </div>
              <p className="font-dm font-bold text-4xl text-[#2D2926]">{stat.value}</p>
              <p className="font-inter font-medium text-xs text-[#6B6560] uppercase mt-1">{stat.label}</p>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Monthly Collection */}
        <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(45,41,38,0.06)] p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-dm font-semibold text-base text-[#2D2926]">Aylık Tahsilat</h3>
            <span className="bg-[#EDE9E0] text-[#6B6560] font-inter font-medium text-[11px] px-3 py-1 rounded-full">Son 6 ay</span>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#D9D4CC" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#6B6560', fontFamily: 'Inter' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9A9590', fontFamily: 'Inter' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#fff', borderRadius: 8, border: '1px solid #D9D4CC', boxShadow: '0 8px 32px rgba(45,41,38,0.12)', padding: 12, fontFamily: 'Inter', fontSize: 13 }}
                formatter={(value: number) => [`₺${value.toLocaleString('tr-TR')}`, 'Tutar']}
              />
              <Bar dataKey="amount" fill="#4A6741" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Payment Status */}
        <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(45,41,38,0.06)] p-6">
          <h3 className="font-dm font-semibold text-base text-[#2D2926] mb-6">Ödeme Durumu</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius="60%"
                outerRadius="80%"
                paddingAngle={4}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: '#fff', borderRadius: 8, border: '1px solid #D9D4CC', boxShadow: '0 8px 32px rgba(45,41,38,0.12)', padding: 12, fontFamily: 'Inter', fontSize: 13 }}
                formatter={(value: number) => [`₺${value.toLocaleString('tr-TR')}`, '']}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-6 mt-2">
            {pieData.map((item, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="font-inter text-sm text-[#6B6560]">{item.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Payments + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Recent Payments */}
        <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(45,41,38,0.06)] p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-dm font-semibold text-base text-[#2D2926]">Son Ödemeler</h3>
            <button
              onClick={() => navigate('/admin/dues')}
              className="font-inter text-[13px] text-[#4A6741] hover:underline"
            >
              Tümünü Gör
            </button>
          </div>
          <div className="space-y-0">
            {recentPayments.map((payment, i) => {
              const residentName = getResidentName(payment.residentId);
              return (
                <div key={payment.id} className={`flex items-center gap-3 py-3 ${i < recentPayments.length - 1 ? 'border-b border-[#D9D4CC]' : ''}`}>
                  <div className="w-8 h-8 rounded-full bg-[#4A6741] flex items-center justify-center text-white font-dm font-semibold text-xs shrink-0">
                    {getInitials(residentName)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-inter font-medium text-sm text-[#2D2926] truncate">{residentName}</p>
                    <p className="font-inter text-xs text-[#9A9590]">{payment.receiptNumber}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-inter font-semibold text-sm text-[#4A6741]">₺{payment.amount.toLocaleString('tr-TR')}</p>
                    <p className="font-inter text-xs text-[#9A9590]">{new Date(payment.paymentDate).toLocaleDateString('tr-TR')}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#4A6741]/10 text-[#4A6741] font-inter font-semibold text-[11px] shrink-0">
                    <CheckCircle size={10} />
                    Ödendi
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(45,41,38,0.06)] p-6">
          <h3 className="font-dm font-semibold text-base text-[#2D2926] mb-4">Hızlı İşlemler</h3>
          <div className="grid grid-cols-2 gap-4">
            {quickActions.map((action, i) => {
              const Icon = action.icon;
              return (
                <button
                  key={i}
                  onClick={() => navigate(action.path)}
                  className="flex flex-col items-start gap-2 bg-[#EDE9E0] rounded-xl p-4 hover:bg-white hover:shadow-[0_2px_12px_rgba(45,41,38,0.06)] hover:border hover:border-[#D9D4CC] transition-all duration-200 text-left"
                >
                  <Icon size={24} style={{ color: action.color }} />
                  <div>
                    <p className="font-inter font-medium text-[13px] text-[#2D2926]">{action.label}</p>
                    <p className="font-inter text-[11px] text-[#9A9590]">{action.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Announcements Preview */}
      <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(45,41,38,0.06)] p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-dm font-semibold text-base text-[#2D2926]">Son Duyurular</h3>
          <button
            onClick={() => navigate('/admin/announcements')}
            className="font-inter text-[13px] text-[#4A6741] hover:underline"
          >
            Tümünü Gör
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {announcements.map(announcement => (
            <div key={announcement.id} className="bg-[#EDE9E0] rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                {announcement.isPinned && (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#C4953A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2L12 8" /><path d="M5 8L19 8" /><path d="M7 8L7 16L12 18L17 16L17 8" /><path d="M12 18L12 22" />
                  </svg>
                )}
                <span className={`inline-block px-2 py-0.5 rounded-full font-inter font-semibold text-[10px] ${
                  announcement.priority === 'high' ? 'bg-[#B85C38]/10 text-[#B85C38]' :
                  announcement.priority === 'normal' ? 'bg-[#4A6741]/10 text-[#4A6741]' :
                  'bg-[#A69C8A]/10 text-[#A69C8A]'
                }`}>
                  {announcement.priority === 'high' ? 'Yüksek' : announcement.priority === 'normal' ? 'Normal' : 'Düşük'}
                </span>
                <span className="font-inter text-[11px] text-[#9A9590] ml-auto">
                  {new Date(announcement.createdAt).toLocaleDateString('tr-TR')}
                </span>
              </div>
              <h4 className="font-inter font-semibold text-sm text-[#2D2926] line-clamp-1">{announcement.title}</h4>
              <p className="font-inter text-[13px] text-[#6B6560] line-clamp-2 mt-1">{announcement.content}</p>
              <div className="flex items-center gap-2 mt-3">
                <div className="w-5 h-5 rounded-full bg-[#4A6741] flex items-center justify-center text-white font-dm font-semibold text-[8px]">
                  {getInitials('Ali Can')}
                </div>
                <span className="font-inter font-medium text-xs text-[#6B6560]">Yönetici</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
