import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Building2, Save } from 'lucide-react';

export default function Settings() {
  const { user, addToast } = useApp();
  const [buildingName, setBuildingName] = useState('Yeşil Vadi Sitesi');
  const [buildingAddress, setBuildingAddress] = useState('Atatürk Cad. No:123, Kadıköy/İstanbul');
  const [buildingPhone, setBuildingPhone] = useState('0216 123 45 67');
  const [monthlyDue, setMonthlyDue] = useState('500');
  const [saving, setSaving] = useState(false);

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      addToast({ type: 'success', title: 'Başarılı', message: 'Ayarlar kaydedildi.' });
    }, 600);
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className="space-y-7 max-w-3xl">
      <div>
        <h1 className="font-dm font-semibold text-[28px] text-[#2D2926]">Ayarlar</h1>
        <p className="font-inter text-sm text-[#6B6560] mt-1">Site ve sistem ayarlarını yönetin</p>
      </div>

      {/* Profile Card */}
      <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(45,41,38,0.06)] p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-[#4A6741] flex items-center justify-center text-white font-dm font-semibold text-xl">
            {getInitials(user?.name || 'U')}
          </div>
          <div>
            <h3 className="font-dm font-semibold text-lg text-[#2D2926]">{user?.name}</h3>
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#4A6741]/10 text-[#4A6741] font-inter font-semibold text-xs">
              Yönetici
            </span>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-inter font-medium text-[13px] text-[#6B6560] mb-1.5">Ad Soyad</label>
            <div className="h-11 bg-[#F7F9F6] border border-[#D9D4CC] rounded-[10px] px-4 flex items-center font-inter text-sm text-[#2D2926]">
              {user?.name}
            </div>
          </div>
          <div>
            <label className="block font-inter font-medium text-[13px] text-[#6B6560] mb-1.5">E-posta</label>
            <div className="h-11 bg-[#F7F9F6] border border-[#D9D4CC] rounded-[10px] px-4 flex items-center font-inter text-sm text-[#2D2926]">
              {user?.email}
            </div>
          </div>
        </div>
      </div>

      {/* Building Settings */}
      <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(45,41,38,0.06)] p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-[#4A6741]/10 flex items-center justify-center">
            <Building2 size={20} className="text-[#4A6741]" />
          </div>
          <h3 className="font-dm font-semibold text-base text-[#2D2926]">Site Bilgileri</h3>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block font-inter font-medium text-[13px] text-[#6B6560] mb-1.5">Site Adı</label>
            <input
              value={buildingName}
              onChange={e => setBuildingName(e.target.value)}
              className="w-full h-11 border-[1.5px] border-[#D9D4CC] rounded-[10px] px-4 font-inter text-sm text-[#2D2926] focus:outline-none focus:border-[#4A6741]"
            />
          </div>
          <div>
            <label className="block font-inter font-medium text-[13px] text-[#6B6560] mb-1.5">Adres</label>
            <textarea
              value={buildingAddress}
              onChange={e => setBuildingAddress(e.target.value)}
              rows={2}
              className="w-full border-[1.5px] border-[#D9D4CC] rounded-[10px] px-4 py-3 font-inter text-sm text-[#2D2926] focus:outline-none focus:border-[#4A6741] resize-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-inter font-medium text-[13px] text-[#6B6560] mb-1.5">Telefon</label>
              <input
                value={buildingPhone}
                onChange={e => setBuildingPhone(e.target.value)}
                className="w-full h-11 border-[1.5px] border-[#D9D4CC] rounded-[10px] px-4 font-inter text-sm text-[#2D2926] focus:outline-none focus:border-[#4A6741]"
              />
            </div>
            <div>
              <label className="block font-inter font-medium text-[13px] text-[#6B6560] mb-1.5">Aylık Aidat (₺)</label>
              <input
                type="number"
                value={monthlyDue}
                onChange={e => setMonthlyDue(e.target.value)}
                className="w-full h-11 border-[1.5px] border-[#D9D4CC] rounded-[10px] px-4 font-inter text-sm text-[#2D2926] focus:outline-none focus:border-[#4A6741]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 h-11 px-6 bg-[#4A6741] text-white rounded-[10px] font-inter font-medium text-sm hover:bg-[#3d5636] hover:shadow-[0_2px_8px_rgba(74,103,65,0.25)] transition-all disabled:opacity-70"
        >
          <Save size={16} />
          {saving ? 'Kaydediliyor...' : 'Kaydet'}
        </button>
      </div>
    </div>
  );
}
