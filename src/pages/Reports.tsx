import { useMemo } from 'react';
import { debtStore, paymentStore, userStore } from '@/data/store';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Users, Wallet, Banknote } from 'lucide-react';

export default function Reports() {
  const stats = useMemo(() => {
    const allDebts = debtStore.getAll();
    const allPayments = paymentStore.getAll();
    const residents = userStore.getResidents();
    const totalDebt = allDebts.filter(d => d.status === 'unpaid').reduce((sum, d) => sum + d.amount, 0);
    const totalCollected = allPayments.reduce((sum, p) => sum + p.amount, 0);
    const collectionRate = allDebts.length > 0
      ? Math.round((allDebts.filter(d => d.status === 'paid').length / allDebts.length) * 100)
      : 0;
    return { totalDebt, totalCollected, collectionRate, residentCount: residents.filter(r => r.status === 'active').length };
  }, []);

  const monthlyData = useMemo(() => {
    const payments = paymentStore.getAll();
    const months = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
    const allDebts = debtStore.getAll();
    return months.map((month, i) => ({
      month,
      tahsilat: payments.filter(p => new Date(p.paymentDate).getMonth() === i).reduce((s, p) => s + p.amount, 0),
      borc: allDebts.filter(d => d.status === 'unpaid').reduce((s, d) => s + d.amount, 0) / 12,
    }));
  }, []);

  const residentDebts = useMemo(() => {
    const residents = userStore.getResidents().filter(r => r.status === 'active');
    return residents.map(r => ({
      name: r.name,
      apartment: r.apartmentNumber,
      debt: debtStore.getByResident(r.id).filter(d => d.status === 'unpaid').reduce((s, d) => s + d.amount, 0),
    })).filter(r => r.debt > 0).sort((a, b) => b.debt - a.debt);
  }, []);

  const pieData = [
    { name: 'Ödendi', value: debtStore.getAll().filter(d => d.status === 'paid').length, color: '#4A6741' },
    { name: 'Ödenmedi', value: debtStore.getAll().filter(d => d.status === 'unpaid').length, color: '#B85C38' },
  ];

  const COLORS = ['#4A6741', '#B85C38'];

  return (
    <div className="space-y-7">
      {/* Page Header */}
      <div>
        <h1 className="font-dm font-semibold text-[28px] text-[#2D2926]">Raporlar</h1>
        <p className="font-inter text-sm text-[#6B6560] mt-1">Finansal durum özeti ve analizler</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { label: 'Toplam Tahsilat', value: `₺${stats.totalCollected.toLocaleString('tr-TR')}`, icon: Banknote, color: '#4A6741' },
          { label: 'Bekleyen Borç', value: `₺${stats.totalDebt.toLocaleString('tr-TR')}`, icon: Wallet, color: '#B85C38' },
          { label: 'Tahsilat Oranı', value: `%${stats.collectionRate}`, icon: TrendingUp, color: '#4A6741' },
          { label: 'Aktif Sakin', value: stats.residentCount.toString(), icon: Users, color: '#8B7355' },
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(45,41,38,0.06)] p-6">
              <div className="w-10 h-10 rounded-full flex items-center justify-center mb-3" style={{ backgroundColor: `${stat.color}15` }}>
                <Icon size={20} style={{ color: stat.color }} />
              </div>
              <p className="font-dm font-bold text-2xl text-[#2D2926]">{stat.value}</p>
              <p className="font-inter text-xs text-[#6B6560] uppercase mt-1">{stat.label}</p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Monthly Overview */}
        <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(45,41,38,0.06)] p-6">
          <h3 className="font-dm font-semibold text-base text-[#2D2926] mb-6">Aylık Genel Bakış</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#D9D4CC" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#6B6560', fontFamily: 'Inter' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9A9590', fontFamily: 'Inter' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#fff', borderRadius: 8, border: '1px solid #D9D4CC', boxShadow: '0 8px 32px rgba(45,41,38,0.12)', padding: 12, fontFamily: 'Inter', fontSize: 13 }} formatter={(value: number) => [`₺${value.toLocaleString('tr-TR')}`, '']} />
              <Bar dataKey="tahsilat" fill="#4A6741" radius={[8, 8, 0, 0]} name="Tahsilat" />
              <Bar dataKey="borc" fill="#B85C38" radius={[8, 8, 0, 0]} name="Borç" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Payment Distribution */}
        <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(45,41,38,0.06)] p-6">
          <h3 className="font-dm font-semibold text-base text-[#2D2926] mb-6">Ödeme Dağılımı</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius="60%" outerRadius="80%" paddingAngle={4} dataKey="value">
                {pieData.map((_entry, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: '#fff', borderRadius: 8, border: '1px solid #D9D4CC', boxShadow: '0 8px 32px rgba(45,41,38,0.12)', padding: 12, fontFamily: 'Inter', fontSize: 13 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-6">
            {pieData.map((item, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="font-inter text-sm text-[#6B6560]">{item.name} ({item.value})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Resident Debt Table */}
      <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(45,41,38,0.06)] p-6">
        <h3 className="font-dm font-semibold text-base text-[#2D2926] mb-4">Borçlu Sakinler</h3>
        {residentDebts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-[#EDE9E0]">
                  <th className="text-left font-inter font-semibold text-xs text-[#6B6560] uppercase px-4 py-3">Sakin</th>
                  <th className="text-left font-inter font-semibold text-xs text-[#6B6560] uppercase px-4 py-3">Daire</th>
                  <th className="text-right font-inter font-semibold text-xs text-[#6B6560] uppercase px-4 py-3">Borç Tutarı</th>
                </tr>
              </thead>
              <tbody>
                {residentDebts.map((rd, i) => (
                  <tr key={i} className="border-b border-[#D9D4CC] hover:bg-[rgba(237,233,224,0.3)]">
                    <td className="px-4 py-3 font-inter font-medium text-sm text-[#2D2926]">{rd.name}</td>
                    <td className="px-4 py-3 font-inter text-sm text-[#6B6560]">{rd.apartment}</td>
                    <td className="px-4 py-3 text-right font-inter font-semibold text-sm text-[#B85C38]">₺{rd.debt.toLocaleString('tr-TR')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="font-inter text-sm text-[#9A9590] text-center py-8">Borçlu sakin bulunmuyor.</p>
        )}
      </div>
    </div>
  );
}
