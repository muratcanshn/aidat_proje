import { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { dueStore, debtStore, paymentStore, userStore, generateId } from '@/data/store';
import type { Due, ResidentDebt } from '@/types';
import {
  Plus, X, Trash2, Banknote, Landmark, CreditCard,
  Clock
} from 'lucide-react';

const months = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

export default function Dues() {
  const { addToast } = useApp();
  const [activeTab, setActiveTab] = useState<'definitions' | 'debts' | 'payments'>('definitions');

  // Due definitions state
  const [showDueModal, setShowDueModal] = useState(false);
  const [dueForm, setDueForm] = useState({ period: '', amount: 500, dueDate: '' });

  // Payment modal state
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentForm, setPaymentForm] = useState({
    residentId: '', debtId: '', amount: 0, paymentDate: '', paymentMethod: 'cash' as 'cash' | 'transfer' | 'card', description: '',
  });

  const allDues = useMemo(() => dueStore.getAll().sort((a, b) => b.period.localeCompare(a.period)), []);
  const allDebts = useMemo(() => debtStore.getAll(), []);
  const allPayments = useMemo(() => paymentStore.getAll().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()), []);
  const residents = useMemo(() => userStore.getResidents().filter(r => r.status === 'active'), []);

  const handleAddDue = () => {
    if (!dueForm.period || !dueForm.dueDate) {
      addToast({ type: 'error', title: 'Hata', message: 'Lütfen tüm alanları doldurun.' });
      return;
    }
    const newDue: Due = {
      id: generateId('D'),
      period: dueForm.period,
      amount: dueForm.amount,
      dueDate: dueForm.dueDate,
      status: 'active',
      createdAt: new Date().toISOString(),
    };
    dueStore.create(newDue);
    // Auto-create debts for all active residents
    residents.forEach(resident => {
      const newDebt: ResidentDebt = {
        id: generateId('RD'),
        residentId: resident.id,
        dueId: newDue.id,
        amount: newDue.amount,
        status: 'unpaid',
        paymentDate: null,
        paymentMethod: null,
        description: `${dueForm.period} aidatı`,
        createdAt: new Date().toISOString(),
      };
      debtStore.create(newDebt);
    });
    setShowDueModal(false);
    setDueForm({ period: '', amount: 500, dueDate: '' });
    addToast({ type: 'success', title: 'Başarılı', message: 'Aidat dönemi tanımlandı ve tüm sakinler borçlandırıldı.' });
  };

  const handleDeleteDue = (id: string) => {
    dueStore.delete(id);
    addToast({ type: 'success', title: 'Başarılı', message: 'Aidat dönemi silindi.' });
  };

  const handleRecordPayment = () => {
    if (!paymentForm.residentId || !paymentForm.debtId || !paymentForm.paymentDate) {
      addToast({ type: 'error', title: 'Hata', message: 'Lütfen tüm alanları doldurun.' });
      return;
    }
    const newPayment = {
      id: generateId('P'),
      residentDebtId: paymentForm.debtId,
      residentId: paymentForm.residentId,
      amount: paymentForm.amount,
      paymentDate: paymentForm.paymentDate,
      paymentMethod: paymentForm.paymentMethod,
      description: paymentForm.description,
      receiptNumber: `F${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
    };
    paymentStore.create(newPayment);
    debtStore.update(paymentForm.debtId, {
      status: 'paid',
      paymentDate: paymentForm.paymentDate,
      paymentMethod: paymentForm.paymentMethod,
    });
    setShowPaymentModal(false);
    addToast({ type: 'success', title: 'Başarılı', message: 'Ödeme kaydedildi.' });
  };

  const getResidentName = (id: string) => userStore.getById(id)?.name || 'Bilinmiyor';
  const getDuePeriod = (id: string) => dueStore.getById(id)?.period || '';

  const openPaymentModal = (debt: ResidentDebt) => {
    setPaymentForm({
      residentId: debt.residentId,
      debtId: debt.id,
      amount: debt.amount,
      paymentDate: new Date().toISOString().split('T')[0],
      paymentMethod: 'cash',
      description: `${getDuePeriod(debt.dueId)} aidat ödemesi`,
    });
    setShowPaymentModal(true);
  };

  const unpaidDebts = allDebts.filter(d => d.status === 'unpaid');

  const getPaymentMethodLabel = (method: string) => {
    switch (method) {
      case 'cash': return 'Nakit';
      case 'transfer': return 'Banka Transferi';
      case 'card': return 'Kredi Kartı';
      default: return method;
    }
  };

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'cash': return <Banknote size={14} />;
      case 'transfer': return <Landmark size={14} />;
      case 'card': return <CreditCard size={14} />;
      default: return <Banknote size={14} />;
    }
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h1 className="font-dm font-semibold text-[28px] text-[#2D2926]">Aidat Yönetimi</h1>
        {activeTab === 'definitions' && (
          <button
            onClick={() => setShowDueModal(true)}
            className="flex items-center gap-2 h-10 px-4 bg-[#4A6741] text-white rounded-[10px] font-inter font-medium text-sm hover:bg-[#3d5636] hover:shadow-[0_2px_8px_rgba(74,103,65,0.25)] transition-all"
          >
            <Plus size={16} />
            Yeni Dönem
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#D9D4CC]">
        {[
          { key: 'definitions' as const, label: 'Aidat Tanımları' },
          { key: 'debts' as const, label: 'Borçlandırma' },
          { key: 'payments' as const, label: 'Ödeme Kayıtları' },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-6 py-3 font-inter text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.key
                ? 'border-[#4A6741] text-[#4A6741]'
                : 'border-transparent text-[#9A9590] hover:text-[#6B6560]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab: Aidat Tanımları */}
      {activeTab === 'definitions' && (
        <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(45,41,38,0.06)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-[#EDE9E0]">
                  <th className="text-left font-inter font-semibold text-xs text-[#6B6560] uppercase px-6 py-3">Dönem</th>
                  <th className="text-left font-inter font-semibold text-xs text-[#6B6560] uppercase px-6 py-3">Tutar</th>
                  <th className="text-left font-inter font-semibold text-xs text-[#6B6560] uppercase px-6 py-3">Son Ödeme Tarihi</th>
                  <th className="text-left font-inter font-semibold text-xs text-[#6B6560] uppercase px-6 py-3">Durum</th>
                  <th className="text-right font-inter font-semibold text-xs text-[#6B6560] uppercase px-6 py-3">İşlemler</th>
                </tr>
              </thead>
              <tbody>
                {allDues.map(due => (
                  <tr key={due.id} className="border-b border-[#D9D4CC] hover:bg-[rgba(237,233,224,0.3)] transition-colors">
                    <td className="px-6 py-4 font-inter font-medium text-sm text-[#2D2926]">
                      {(() => {
                        const [y, m] = due.period.split('-');
                        return `${months[parseInt(m) - 1]} ${y}`;
                      })()}
                    </td>
                    <td className="px-6 py-4 font-inter font-semibold text-sm text-[#2D2926]">₺{due.amount.toLocaleString('tr-TR')}</td>
                    <td className="px-6 py-4 font-inter text-sm text-[#6B6560]">{new Date(due.dueDate).toLocaleDateString('tr-TR')}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-block px-2.5 py-1 rounded-full font-inter font-semibold text-xs ${
                        due.status === 'active' ? 'bg-[#4A6741]/10 text-[#4A6741]' : 'bg-[#D9D4CC] text-[#6B6560]'
                      }`}>
                        {due.status === 'active' ? 'Aktif' : 'Pasif'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleDeleteDue(due.id)}
                        className="p-1.5 text-[#B85C38] hover:bg-[#B85C38]/10 rounded-lg transition-colors"
                        title="Sil"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Borçlandırma */}
      {activeTab === 'debts' && (
        <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(45,41,38,0.06)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-[#EDE9E0]">
                  <th className="text-left font-inter font-semibold text-xs text-[#6B6560] uppercase px-6 py-3">Sakin</th>
                  <th className="text-left font-inter font-semibold text-xs text-[#6B6560] uppercase px-6 py-3">Daire</th>
                  <th className="text-left font-inter font-semibold text-xs text-[#6B6560] uppercase px-6 py-3">Dönem</th>
                  <th className="text-left font-inter font-semibold text-xs text-[#6B6560] uppercase px-6 py-3">Tutar</th>
                  <th className="text-left font-inter font-semibold text-xs text-[#6B6560] uppercase px-6 py-3">Durum</th>
                  <th className="text-right font-inter font-semibold text-xs text-[#6B6560] uppercase px-6 py-3">İşlem</th>
                </tr>
              </thead>
              <tbody>
                {unpaidDebts.map(debt => {
                  const resident = userStore.getById(debt.residentId);
                  const due = dueStore.getById(debt.dueId);
                  return (
                    <tr key={debt.id} className="border-b border-[#D9D4CC] hover:bg-[rgba(237,233,224,0.3)] transition-colors">
                      <td className="px-6 py-4 font-inter font-medium text-sm text-[#2D2926]">{resident?.name || 'Bilinmiyor'}</td>
                      <td className="px-6 py-4 font-inter text-sm text-[#6B6560]">{resident?.apartmentNumber || '-'}</td>
                      <td className="px-6 py-4 font-inter text-sm text-[#6B6560]">
                        {due ? (() => { const [y, m] = due.period.split('-'); return `${months[parseInt(m) - 1]} ${y}`; })() : '-'}
                      </td>
                      <td className="px-6 py-4 font-inter font-semibold text-sm text-[#B85C38]">₺{debt.amount.toLocaleString('tr-TR')}</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#C4953A]/10 text-[#C4953A] font-inter font-semibold text-xs">
                          <Clock size={10} /> Bekliyor
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => openPaymentModal(debt)}
                          className="inline-flex items-center gap-1.5 h-8 px-3 bg-[#4A6741] text-white rounded-lg font-inter font-medium text-xs hover:bg-[#3d5636] transition-colors"
                        >
                          <Banknote size={12} /> Ödeme Al
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Ödeme Kayıtları */}
      {activeTab === 'payments' && (
        <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(45,41,38,0.06)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-[#EDE9E0]">
                  <th className="text-left font-inter font-semibold text-xs text-[#6B6560] uppercase px-6 py-3">Tarih</th>
                  <th className="text-left font-inter font-semibold text-xs text-[#6B6560] uppercase px-6 py-3">Sakin</th>
                  <th className="text-left font-inter font-semibold text-xs text-[#6B6560] uppercase px-6 py-3">Daire</th>
                  <th className="text-left font-inter font-semibold text-xs text-[#6B6560] uppercase px-6 py-3">Tutar</th>
                  <th className="text-left font-inter font-semibold text-xs text-[#6B6560] uppercase px-6 py-3">Ödeme Yöntemi</th>
                  <th className="text-left font-inter font-semibold text-xs text-[#6B6560] uppercase px-6 py-3">Fiş No</th>
                </tr>
              </thead>
              <tbody>
                {allPayments.map(payment => {
                  const resident = userStore.getById(payment.residentId);
                  return (
                    <tr key={payment.id} className="border-b border-[#D9D4CC] hover:bg-[rgba(237,233,224,0.3)] transition-colors">
                      <td className="px-6 py-4 font-inter text-sm text-[#6B6560]">{new Date(payment.paymentDate).toLocaleDateString('tr-TR')}</td>
                      <td className="px-6 py-4 font-inter font-medium text-sm text-[#2D2926]">{resident?.name || 'Bilinmiyor'}</td>
                      <td className="px-6 py-4 font-inter text-sm text-[#6B6560]">{resident?.apartmentNumber || '-'}</td>
                      <td className="px-6 py-4 font-inter font-semibold text-sm text-[#4A6741]">₺{payment.amount.toLocaleString('tr-TR')}</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1.5 font-inter text-sm text-[#6B6560]">
                          {getPaymentMethodIcon(payment.paymentMethod)}
                          {getPaymentMethodLabel(payment.paymentMethod)}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-inter text-sm text-[#9A9590]">{payment.receiptNumber}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Due Modal */}
      {showDueModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[rgba(45,41,38,0.4)] backdrop-blur-sm" onClick={() => setShowDueModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-[0_16px_48px_rgba(45,41,38,0.18)] w-full max-w-[480px] animate-scale-in">
            <div className="flex items-center justify-between p-6 border-b border-[#D9D4CC]">
              <h2 className="font-dm font-semibold text-xl text-[#2D2926]">Yeni Aidat Dönemi</h2>
              <button onClick={() => setShowDueModal(false)} className="p-1.5 text-[#6B6560] hover:text-[#2D2926]"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block font-inter font-medium text-[13px] text-[#6B6560] mb-1.5">Dönem (YYYY-AA) *</label>
                <input
                  value={dueForm.period}
                  onChange={e => setDueForm(p => ({ ...p, period: e.target.value }))}
                  placeholder="2025-01"
                  className="w-full h-11 border-[1.5px] border-[#D9D4CC] rounded-[10px] px-4 font-inter text-sm text-[#2D2926] focus:outline-none focus:border-[#4A6741]"
                />
              </div>
              <div>
                <label className="block font-inter font-medium text-[13px] text-[#6B6560] mb-1.5">Tutar (₺) *</label>
                <input
                  type="number"
                  value={dueForm.amount}
                  onChange={e => setDueForm(p => ({ ...p, amount: Number(e.target.value) }))}
                  className="w-full h-11 border-[1.5px] border-[#D9D4CC] rounded-[10px] px-4 font-inter text-sm text-[#2D2926] focus:outline-none focus:border-[#4A6741]"
                />
              </div>
              <div>
                <label className="block font-inter font-medium text-[13px] text-[#6B6560] mb-1.5">Son Ödeme Tarihi *</label>
                <input
                  type="date"
                  value={dueForm.dueDate}
                  onChange={e => setDueForm(p => ({ ...p, dueDate: e.target.value }))}
                  className="w-full h-11 border-[1.5px] border-[#D9D4CC] rounded-[10px] px-4 font-inter text-sm text-[#2D2926] focus:outline-none focus:border-[#4A6741]"
                />
              </div>
            </div>
            <div className="flex gap-3 p-6 border-t border-[#D9D4CC]">
              <button onClick={() => setShowDueModal(false)} className="flex-1 h-10 rounded-[10px] border border-[#D9D4CC] text-[#6B6560] font-inter font-medium text-sm hover:bg-[#EDE9E0]">İptal</button>
              <button onClick={handleAddDue} className="flex-1 h-10 rounded-[10px] bg-[#4A6741] text-white font-inter font-medium text-sm hover:bg-[#3d5636]">Kaydet</button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[rgba(45,41,38,0.4)] backdrop-blur-sm" onClick={() => setShowPaymentModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-[0_16px_48px_rgba(45,41,38,0.18)] w-full max-w-[480px] animate-scale-in">
            <div className="flex items-center justify-between p-6 border-b border-[#D9D4CC]">
              <h2 className="font-dm font-semibold text-xl text-[#2D2926]">Ödeme Kaydet</h2>
              <button onClick={() => setShowPaymentModal(false)} className="p-1.5 text-[#6B6560] hover:text-[#2D2926]"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block font-inter font-medium text-[13px] text-[#6B6560] mb-1.5">Sakin</label>
                <div className="w-full h-11 bg-[#F7F9F6] border border-[#D9D4CC] rounded-[10px] px-4 flex items-center font-inter text-sm text-[#2D2926]">
                  {getResidentName(paymentForm.residentId)}
                </div>
              </div>
              <div>
                <label className="block font-inter font-medium text-[13px] text-[#6B6560] mb-1.5">Tutar (₺)</label>
                <div className="w-full h-11 bg-[#F7F9F6] border border-[#D9D4CC] rounded-[10px] px-4 flex items-center font-inter font-semibold text-sm text-[#2D2926]">
                  ₺{paymentForm.amount.toLocaleString('tr-TR')}
                </div>
              </div>
              <div>
                <label className="block font-inter font-medium text-[13px] text-[#6B6560] mb-1.5">Ödeme Tarihi *</label>
                <input
                  type="date"
                  value={paymentForm.paymentDate}
                  onChange={e => setPaymentForm(p => ({ ...p, paymentDate: e.target.value }))}
                  className="w-full h-11 border-[1.5px] border-[#D9D4CC] rounded-[10px] px-4 font-inter text-sm text-[#2D2926] focus:outline-none focus:border-[#4A6741]"
                />
              </div>
              <div>
                <label className="block font-inter font-medium text-[13px] text-[#6B6560] mb-1.5">Ödeme Yöntemi</label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { key: 'cash', label: 'Nakit', icon: Banknote },
                    { key: 'transfer', label: 'Banka Transferi', icon: Landmark },
                    { key: 'card', label: 'Kredi Kartı', icon: CreditCard },
                  ].map(method => {
                    const Icon = method.icon;
                    return (
                      <button
                        key={method.key}
                        onClick={() => setPaymentForm(p => ({ ...p, paymentMethod: method.key as 'cash' | 'transfer' | 'card' }))}
                        className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-colors ${
                          paymentForm.paymentMethod === method.key
                            ? 'border-[#4A6741] bg-[#4A6741]/5'
                            : 'border-[#D9D4CC] hover:border-[#A69C8A]'
                        }`}
                      >
                        <Icon size={20} className={paymentForm.paymentMethod === method.key ? 'text-[#4A6741]' : 'text-[#6B6560]'} />
                        <span className={`font-inter text-xs font-medium ${paymentForm.paymentMethod === method.key ? 'text-[#4A6741]' : 'text-[#6B6560]'}`}>{method.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <label className="block font-inter font-medium text-[13px] text-[#6B6560] mb-1.5">Açıklama</label>
                <textarea
                  value={paymentForm.description}
                  onChange={e => setPaymentForm(p => ({ ...p, description: e.target.value }))}
                  rows={3}
                  className="w-full border-[1.5px] border-[#D9D4CC] rounded-[10px] px-4 py-3 font-inter text-sm text-[#2D2926] focus:outline-none focus:border-[#4A6741] resize-none"
                />
              </div>
            </div>
            <div className="flex gap-3 p-6 border-t border-[#D9D4CC]">
              <button onClick={() => setShowPaymentModal(false)} className="flex-1 h-10 rounded-[10px] border border-[#D9D4CC] text-[#6B6560] font-inter font-medium text-sm hover:bg-[#EDE9E0]">İptal</button>
              <button onClick={handleRecordPayment} className="flex-1 h-10 rounded-[10px] bg-[#4A6741] text-white font-inter font-medium text-sm hover:bg-[#3d5636]">Kaydet</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
