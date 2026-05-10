import { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { debtStore, dueStore, paymentStore, generateId } from '@/data/store';
import { CheckCircle, Clock, XCircle, Calendar, Banknote, Landmark, CreditCard, X } from 'lucide-react';

const months = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

export default function ResidentDues() {
  const { user, addToast } = useApp();
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedDebt, setSelectedDebt] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'transfer' | 'card'>('cash');
  const [confirmPayment, setConfirmPayment] = useState(false);

  const myDebts = useMemo(() => {
    if (!user) return [];
    return debtStore.getByResident(user.id)
      .sort((a, b) => {
        const dueA = dueStore.getById(a.dueId);
        const dueB = dueStore.getById(b.dueId);
        if (!dueA || !dueB) return 0;
        return dueB.period.localeCompare(dueA.period);
      });
  }, [user]);

  const openPaymentModal = (debtId: string) => {
    setSelectedDebt(debtId);
    setPaymentMethod('cash');
    setConfirmPayment(false);
    setShowPaymentModal(true);
  };

  const handlePayment = () => {
    if (!selectedDebt || !user || !confirmPayment) return;
    const debt = debtStore.getById(selectedDebt);
    if (!debt) return;

    const newPayment = {
      id: generateId('P'),
      residentDebtId: selectedDebt,
      residentId: user.id,
      amount: debt.amount,
      paymentDate: new Date().toISOString().split('T')[0],
      paymentMethod,
      description: debt.description,
      receiptNumber: `F${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
    };
    paymentStore.create(newPayment);
    debtStore.update(selectedDebt, {
      status: 'paid',
      paymentDate: newPayment.paymentDate,
      paymentMethod,
    });
    setShowPaymentModal(false);
    setSelectedDebt(null);
    addToast({ type: 'success', title: 'Başarılı', message: 'Ödemeniz kaydedildi.' });
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'paid':
        return { icon: CheckCircle, color: '#4A6741', bg: 'bg-[#4A6741]/10', label: 'Ödendi' };
      case 'unpaid':
        return { icon: XCircle, color: '#B85C38', bg: 'bg-[#B85C38]/10', label: 'Ödenmedi' };
      case 'partial':
        return { icon: Clock, color: '#C4953A', bg: 'bg-[#C4953A]/10', label: 'Kısmi' };
      default:
        return { icon: Clock, color: '#6B6560', bg: 'bg-[#D9D4CC]', label: status };
    }
  };

  const selectedDebtData = selectedDebt ? debtStore.getById(selectedDebt) : null;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-dm font-semibold text-[28px] text-[#2D2926]">Aidatlarım</h1>
        <p className="font-inter text-sm text-[#6B6560] mt-1">Tüm aidat ve ödeme bilgileriniz</p>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Timeline line */}
        <div className="absolute left-4 lg:left-1/2 top-0 bottom-0 w-0.5 bg-[#D9D4CC] lg:-translate-x-px" />

        <div className="space-y-6">
          {myDebts.map(debt => {
            const due = dueStore.getById(debt.dueId);
            const status = getStatusConfig(debt.status);
            const StatusIcon = status.icon;
            const [year, month] = (due?.period || '').split('-');
            const monthName = month ? months[parseInt(month) - 1] : '';

            return (
              <div key={debt.id} className="relative flex items-start gap-4 lg:gap-0">
                {/* Timeline dot */}
                <div
                  className="absolute left-4 lg:left-1/2 w-4 h-4 rounded-full border-2 border-white z-10 -translate-x-1/2 mt-5"
                  style={{ backgroundColor: status.color }}
                />

                {/* Card - alternating sides on large screens */}
                <div className="ml-10 lg:ml-0 lg:w-[calc(50%-24px)] lg:mr-auto flex-1">
                  <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(45,41,38,0.06)] p-5 hover:shadow-[0_8px_24px_rgba(45,41,38,0.10)] transition-all">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-inter font-semibold text-sm text-[#2D2926]">{monthName} {year}</span>
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full ${status.bg} font-inter font-semibold text-xs`} style={{ color: status.color }}>
                        <StatusIcon size={12} />
                        {status.label}
                      </span>
                    </div>
                    <p className="font-dm font-bold text-2xl text-[#2D2926] mb-3">₺{debt.amount.toLocaleString('tr-TR')}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-[#9A9590]">
                        <Calendar size={14} />
                        <span className="font-inter text-xs">
                          {due ? `Son ödeme: ${new Date(due.dueDate).toLocaleDateString('tr-TR')}` : '-'}
                        </span>
                      </div>
                      {debt.status === 'unpaid' && (
                        <button
                          onClick={() => openPaymentModal(debt.id)}
                          className="h-8 px-4 bg-[#4A6741] text-white rounded-lg font-inter font-medium text-xs hover:bg-[#3d5636] transition-colors"
                        >
                          Öde
                        </button>
                      )}
                      {debt.status === 'paid' && debt.paymentDate && (
                        <span className="font-inter text-xs text-[#4A6741]">
                          {new Date(debt.paymentDate).toLocaleDateString('tr-TR')}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && selectedDebtData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[rgba(45,41,38,0.4)] backdrop-blur-sm" onClick={() => setShowPaymentModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-[0_16px_48px_rgba(45,41,38,0.18)] w-full max-w-[420px] animate-scale-in">
            <div className="flex items-center justify-between p-6 border-b border-[#D9D4CC]">
              <h2 className="font-dm font-semibold text-xl text-[#2D2926]">Ödeme Yap</h2>
              <button onClick={() => setShowPaymentModal(false)} className="p-1.5 text-[#6B6560] hover:text-[#2D2926]"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-5">
              <div className="text-center">
                <p className="font-inter text-sm text-[#6B6560]">Ödenecek Tutar</p>
                <p className="font-dm font-bold text-[28px] text-[#2D2926] mt-1">₺{selectedDebtData.amount.toLocaleString('tr-TR')}</p>
                <p className="font-inter text-xs text-[#9A9590] mt-1">{selectedDebtData.description}</p>
              </div>

              <div>
                <label className="block font-inter font-medium text-[13px] text-[#6B6560] mb-2">Ödeme Yöntemi</label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { key: 'cash' as const, label: 'Nakit', icon: Banknote },
                    { key: 'transfer' as const, label: 'Banka', icon: Landmark },
                    { key: 'card' as const, label: 'Kredi Kartı', icon: CreditCard },
                  ].map(method => {
                    const Icon = method.icon;
                    return (
                      <button
                        key={method.key}
                        onClick={() => setPaymentMethod(method.key)}
                        className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-colors ${
                          paymentMethod === method.key
                            ? 'border-[#4A6741] bg-[#4A6741]/5'
                            : 'border-[#D9D4CC] hover:border-[#A69C8A]'
                        }`}
                      >
                        <Icon size={18} className={paymentMethod === method.key ? 'text-[#4A6741]' : 'text-[#6B6560]'} />
                        <span className={`font-inter text-xs font-medium ${paymentMethod === method.key ? 'text-[#4A6741]' : 'text-[#6B6560]'}`}>{method.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <div
                  onClick={() => setConfirmPayment(!confirmPayment)}
                  className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                    confirmPayment ? 'bg-[#4A6741] border-[#4A6741]' : 'border-[#D9D4CC]'
                  }`}
                >
                  {confirmPayment && (
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path d="M2.5 6L5 8.5L9.5 3.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
                <span className="font-inter text-sm text-[#6B6560]">Ödemeyi onaylıyorum</span>
              </label>
            </div>
            <div className="flex gap-3 p-6 border-t border-[#D9D4CC]">
              <button onClick={() => setShowPaymentModal(false)} className="flex-1 h-10 rounded-[10px] border border-[#D9D4CC] text-[#6B6560] font-inter font-medium text-sm hover:bg-[#EDE9E0]">İptal</button>
              <button
                onClick={handlePayment}
                disabled={!confirmPayment}
                className="flex-1 h-10 rounded-[10px] bg-[#4A6741] text-white font-inter font-medium text-sm hover:bg-[#3d5636] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Ödemeyi Tamamla
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
