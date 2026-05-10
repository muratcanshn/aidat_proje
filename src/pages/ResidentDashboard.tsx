import { useMemo } from 'react';
import { useNavigate } from 'react-router';
import { useApp } from '@/context/AppContext';
import { debtStore, paymentStore, announcementStore } from '@/data/store';
import {
  Calendar, CheckCircle
} from 'lucide-react';

export default function ResidentDashboard() {
  const { user } = useApp();
  const navigate = useNavigate();

  const myDebts = useMemo(() => {
    if (!user) return [];
    return debtStore.getByResident(user.id).filter(d => d.status === 'unpaid');
  }, [user]);

  const myPayments = useMemo(() => {
    if (!user) return [];
    return paymentStore.getByResident(user.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  }, [user]);

  const announcements = useMemo(() => {
    return announcementStore.getAll()
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 3);
  }, []);

  const totalDebt = myDebts.reduce((sum, d) => sum + d.amount, 0);

  const getPaymentMethodLabel = (method: string) => {
    switch (method) {
      case 'cash': return 'Nakit';
      case 'transfer': return 'Banka Transferi';
      case 'card': return 'Kredi Kartı';
      default: return method;
    }
  };

  return (
    <div className="space-y-7">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-br from-[#4A6741] to-[#5a7d52] rounded-2xl p-8 shadow-[0_4px_16px_rgba(74,103,65,0.25)] relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="font-dm font-semibold text-2xl text-white">Hoş Geldiniz, {user?.name.split(' ')[0]}</h2>
          <p className="font-inter text-sm text-white/80 mt-2">
            {myDebts.length > 0
              ? `${myDebts.length} adet ödenmemiş aidatınız bulunuyor.`
              : 'Tüm aidatlarınız ödenmiş durumda. Teşekkürler!'}
          </p>
        </div>
        <Calendar size={48} className="absolute right-8 top-1/2 -translate-y-1/2 text-white/20" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* My Debt Card */}
        <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(45,41,38,0.06)] p-6">
          <h3 className="font-dm font-semibold text-base text-[#2D2926] mb-4">Mevcut Borcunuz</h3>
          {totalDebt > 0 ? (
            <>
              <p className="font-dm font-bold text-5xl text-[#B85C38]">₺{totalDebt.toLocaleString('tr-TR')}</p>
              <div className="mt-4 space-y-2">
                {myDebts.slice(0, 3).map(debt => (
                  <div key={debt.id} className="flex items-center justify-between py-2 border-b border-[#D9D4CC] last:border-0">
                    <span className="font-inter text-sm text-[#6B6560]">{debt.description}</span>
                    <span className="font-inter font-medium text-sm text-[#B85C38]">₺{debt.amount.toLocaleString('tr-TR')}</span>
                  </div>
                ))}
              </div>
              <button
                onClick={() => navigate('/dashboard/dues')}
                className="w-full mt-4 h-12 bg-[#4A6741] text-white rounded-[10px] font-inter font-medium text-sm hover:bg-[#3d5636] transition-colors"
              >
                Ödeme Yap
              </button>
            </>
          ) : (
            <div className="text-center py-8">
              <CheckCircle size={48} className="text-[#4A6741] mx-auto mb-3" />
              <p className="font-inter font-medium text-base text-[#4A6741]">Borcunuz bulunmuyor!</p>
              <p className="font-inter text-sm text-[#6B6560] mt-1">Tüm aidatlarınızı ödediniz.</p>
            </div>
          )}
        </div>

        {/* Payment History */}
        <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(45,41,38,0.06)] p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-dm font-semibold text-base text-[#2D2926]">Ödeme Geçmişim</h3>
            <button
              onClick={() => navigate('/dashboard/dues')}
              className="font-inter text-[13px] text-[#4A6741] hover:underline"
            >
              Tümünü Gör
            </button>
          </div>
          {myPayments.length > 0 ? (
            <div className="space-y-0">
              {myPayments.map((payment, i) => (
                <div key={payment.id} className={`flex items-center gap-3 py-3 ${i < myPayments.length - 1 ? 'border-b border-[#D9D4CC]' : ''}`}>
                  <div className="w-8 h-8 rounded-full bg-[#4A6741]/10 flex items-center justify-center shrink-0">
                    <CheckCircle size={16} className="text-[#4A6741]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-inter font-medium text-sm text-[#2D2926] truncate">{payment.description}</p>
                    <p className="font-inter text-xs text-[#9A9590]">{getPaymentMethodLabel(payment.paymentMethod)}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-inter font-semibold text-sm text-[#4A6741]">₺{payment.amount.toLocaleString('tr-TR')}</p>
                    <p className="font-inter text-xs text-[#9A9590]">{new Date(payment.paymentDate).toLocaleDateString('tr-TR')}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="font-inter text-sm text-[#9A9590]">Henüz ödeme kaydınız bulunmuyor.</p>
            </div>
          )}
        </div>
      </div>

      {/* Announcements Preview */}
      <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(45,41,38,0.06)] p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-dm font-semibold text-base text-[#2D2926]">Son Duyurular</h3>
          <button
            onClick={() => navigate('/dashboard/announcements')}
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
              </div>
              <h4 className="font-inter font-semibold text-sm text-[#2D2926] line-clamp-1">{announcement.title}</h4>
              <p className="font-inter text-xs text-[#6B6560] line-clamp-2 mt-1">{announcement.content}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
