import { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { userStore, debtStore, generateId } from '@/data/store';
import type { User } from '@/types';
import {
  Search, Download, UserPlus, Pencil, Eye, Trash2,
  MoreVertical, X, ChevronLeft, ChevronRight, Users
} from 'lucide-react';

export default function Residents() {
  const { addToast } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedResident, setSelectedResident] = useState<User | null>(null);
  const [menuOpen, setMenuOpen] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', apartmentNumber: '', status: 'active' as 'active' | 'inactive',
  });

  const residents = useMemo(() => {
    let data = userStore.getResidents();
    if (search) {
      const q = search.toLowerCase();
      data = data.filter(r =>
        r.name.toLowerCase().includes(q) ||
        r.apartmentNumber.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q)
      );
    }
    if (statusFilter !== 'all') {
      data = data.filter(r => r.status === statusFilter);
    }
    return data;
  }, [search, statusFilter]);

  const totalPages = Math.ceil(residents.length / itemsPerPage);
  const paginatedResidents = residents.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const getDebtAmount = (residentId: string) => {
    return debtStore.getByResident(residentId)
      .filter(d => d.status === 'unpaid')
      .reduce((sum, d) => sum + d.amount, 0);
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const resetForm = () => {
    setFormData({ name: '', email: '', phone: '', apartmentNumber: '', status: 'active' });
  };

  const handleAdd = () => {
    if (!formData.name || !formData.email || !formData.apartmentNumber) {
      addToast({ type: 'error', title: 'Hata', message: 'Lütfen zorunlu alanları doldurun.' });
      return;
    }
    const newUser: User = {
      id: generateId('U'),
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      apartmentNumber: formData.apartmentNumber,
      role: 'resident',
      password: '123456',
      status: formData.status,
      createdAt: new Date().toISOString(),
    };
    userStore.create(newUser);
    setShowAddModal(false);
    resetForm();
    addToast({ type: 'success', title: 'Başarılı', message: 'Sakin başarıyla eklendi.' });
  };

  const handleEdit = () => {
    if (!selectedResident || !formData.name || !formData.email) return;
    userStore.update(selectedResident.id, {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      apartmentNumber: formData.apartmentNumber,
      status: formData.status,
    });
    setShowEditModal(false);
    setSelectedResident(null);
    addToast({ type: 'success', title: 'Başarılı', message: 'Sakin bilgileri güncellendi.' });
  };

  const handleDelete = () => {
    if (!selectedResident) return;
    userStore.update(selectedResident.id, { status: 'inactive' });
    setShowDeleteModal(false);
    setSelectedResident(null);
    addToast({ type: 'success', title: 'Başarılı', message: 'Sakin pasif duruma getirildi.' });
  };

  const openEdit = (resident: User) => {
    setSelectedResident(resident);
    setFormData({
      name: resident.name,
      email: resident.email,
      phone: resident.phone,
      apartmentNumber: resident.apartmentNumber,
      status: resident.status,
    });
    setShowEditModal(true);
    setMenuOpen(null);
  };

  const openDelete = (resident: User) => {
    setSelectedResident(resident);
    setShowDeleteModal(true);
    setMenuOpen(null);
  };

  const openDetail = (resident: User) => {
    setSelectedResident(resident);
    setShowDetailModal(true);
    setMenuOpen(null);
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="font-dm font-semibold text-[28px] text-[#2D2926]">Sakinler</h1>
          <span className="bg-[#EDE9E0] text-[#6B6560] font-inter font-semibold text-[11px] px-3 py-1 rounded-full">
            {residents.length} sakin
          </span>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => addToast({ type: 'info', title: 'Bilgi', message: 'Dışa aktarma özelliği yakında geliyor.' })}
            className="flex items-center gap-2 h-10 px-4 border border-[#D9D4CC] rounded-[10px] text-[#6B6560] font-inter font-medium text-sm hover:bg-[#EDE9E0] transition-colors"
          >
            <Download size={16} />
            Dışa Aktar
          </button>
          <button
            onClick={() => { resetForm(); setShowAddModal(true); }}
            className="flex items-center gap-2 h-10 px-4 bg-[#4A6741] text-white rounded-[10px] font-inter font-medium text-sm hover:bg-[#3d5636] hover:shadow-[0_2px_8px_rgba(74,103,65,0.25)] transition-all"
          >
            <UserPlus size={16} />
            Yeni Sakin
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(45,41,38,0.06)] p-4 lg:px-6 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9A9590]" />
          <input
            type="text"
            placeholder="İsim veya daire no ara..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 bg-[#F7F9F6] border border-[#D9D4CC] rounded-[10px] pl-10 pr-4 font-inter text-sm text-[#2D2926] placeholder:text-[#9A9590] focus:outline-none focus:border-[#4A6741] focus:shadow-[0_0_0_3px_rgba(74,103,65,0.1)] transition-all"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')}
          className="h-10 bg-[#F7F9F6] border border-[#D9D4CC] rounded-[10px] px-4 font-inter text-sm text-[#2D2926] focus:outline-none focus:border-[#4A6741]"
        >
          <option value="all">Tümü</option>
          <option value="active">Aktif</option>
          <option value="inactive">Pasif</option>
        </select>
      </div>

      {/* Table */}
      {residents.length > 0 ? (
        <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(45,41,38,0.06)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-[#EDE9E0]">
                  <th className="text-left font-inter font-semibold text-xs text-[#6B6560] uppercase px-6 py-3">İsim</th>
                  <th className="text-left font-inter font-semibold text-xs text-[#6B6560] uppercase px-6 py-3">Daire No</th>
                  <th className="text-left font-inter font-semibold text-xs text-[#6B6560] uppercase px-6 py-3">Telefon</th>
                  <th className="text-left font-inter font-semibold text-xs text-[#6B6560] uppercase px-6 py-3">Borç Durumu</th>
                  <th className="text-left font-inter font-semibold text-xs text-[#6B6560] uppercase px-6 py-3">Durum</th>
                  <th className="text-right font-inter font-semibold text-xs text-[#6B6560] uppercase px-6 py-3">İşlemler</th>
                </tr>
              </thead>
              <tbody>
                {paginatedResidents.map((resident) => {
                  const debtAmount = getDebtAmount(resident.id);
                  return (
                    <tr
                      key={resident.id}
                      className="border-b border-[#D9D4CC] hover:bg-[rgba(237,233,224,0.3)] transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-[#4A6741] flex items-center justify-center text-white font-dm font-semibold text-xs shrink-0">
                            {getInitials(resident.name)}
                          </div>
                          <div>
                            <p className="font-inter font-medium text-sm text-[#2D2926]">{resident.name}</p>
                            <p className="font-inter text-xs text-[#9A9590]">{resident.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-inter font-medium text-sm text-[#2D2926]">{resident.apartmentNumber}</td>
                      <td className="px-6 py-4 font-inter text-sm text-[#6B6560]">{resident.phone}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-block px-2.5 py-1 rounded-full font-inter font-semibold text-xs ${
                          debtAmount === 0 ? 'bg-[#4A6741]/10 text-[#4A6741]' :
                          debtAmount <= 500 ? 'bg-[#C4953A]/10 text-[#C4953A]' :
                          'bg-[#B85C38]/10 text-[#B85C38]'
                        }`}>
                          ₺{debtAmount.toLocaleString('tr-TR')}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-block px-2.5 py-1 rounded-full font-inter font-semibold text-xs ${
                          resident.status === 'active' ? 'bg-[#4A6741]/10 text-[#4A6741]' : 'bg-[#D9D4CC] text-[#6B6560]'
                        }`}>
                          {resident.status === 'active' ? 'Aktif' : 'Pasif'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right relative">
                        <button
                          onClick={() => setMenuOpen(menuOpen === resident.id ? null : resident.id)}
                          className="p-1.5 text-[#6B6560] hover:text-[#2D2926] hover:bg-[#EDE9E0] rounded-lg transition-colors"
                        >
                          <MoreVertical size={16} />
                        </button>
                        {menuOpen === resident.id && (
                          <>
                            <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(null)} />
                            <div className="absolute right-4 top-10 w-40 bg-white rounded-xl shadow-[0_8px_32px_rgba(45,41,38,0.12)] border border-[#D9D4CC] z-20 overflow-hidden">
                              <button onClick={() => openDetail(resident)} className="w-full flex items-center gap-2 px-4 py-2.5 font-inter text-sm text-[#2D2926] hover:bg-[#F7F9F6] transition-colors">
                                <Eye size={14} /> Detay
                              </button>
                              <button onClick={() => openEdit(resident)} className="w-full flex items-center gap-2 px-4 py-2.5 font-inter text-sm text-[#2D2926] hover:bg-[#F7F9F6] transition-colors">
                                <Pencil size={14} /> Düzenle
                              </button>
                              <button onClick={() => openDelete(resident)} className="w-full flex items-center gap-2 px-4 py-2.5 font-inter text-sm text-[#B85C38] hover:bg-[#F7F9F6] transition-colors">
                                <Trash2 size={14} /> Pasif Yap
                              </button>
                            </div>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-[#D9D4CC]">
              <p className="font-inter text-sm text-[#6B6560]">
                {(currentPage - 1) * itemsPerPage + 1}-{Math.min(currentPage * itemsPerPage, residents.length)} / {residents.length} sakin
              </p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-2 text-[#6B6560] hover:text-[#2D2926] hover:bg-[#EDE9E0] rounded-lg disabled:opacity-40 transition-colors"
                >
                  <ChevronLeft size={16} />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-8 h-8 rounded-lg font-inter text-sm font-medium transition-colors ${
                      page === currentPage ? 'bg-[#4A6741] text-white' : 'text-[#6B6560] hover:bg-[#EDE9E0]'
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="p-2 text-[#6B6560] hover:text-[#2D2926] hover:bg-[#EDE9E0] rounded-lg disabled:opacity-40 transition-colors"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Empty State */
        <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(45,41,38,0.06)] p-16 flex flex-col items-center text-center">
          <Users size={64} className="text-[#D9D4CC] mb-4" />
          <p className="font-inter font-medium text-base text-[#6B6560]">Henüz sakin kaydı bulunmuyor</p>
          <p className="font-inter text-sm text-[#9A9590] mt-1">İlk sakin kaydını ekleyerek başlayın</p>
          <button
            onClick={() => { resetForm(); setShowAddModal(true); }}
            className="mt-4 h-10 px-5 bg-[#4A6741] text-white rounded-[10px] font-inter font-medium text-sm hover:bg-[#3d5636] transition-colors"
          >
            + Sakin Ekle
          </button>
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[rgba(45,41,38,0.4)] backdrop-blur-sm" onClick={() => setShowAddModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-[0_16px_48px_rgba(45,41,38,0.18)] w-full max-w-[480px] animate-scale-in">
            <div className="flex items-center justify-between p-6 border-b border-[#D9D4CC]">
              <h2 className="font-dm font-semibold text-xl text-[#2D2926]">Yeni Sakin Ekle</h2>
              <button onClick={() => setShowAddModal(false)} className="p-1.5 text-[#6B6560] hover:text-[#2D2926]">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block font-inter font-medium text-[13px] text-[#6B6560] mb-1.5">Ad Soyad *</label>
                <input
                  value={formData.name}
                  onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
                  className="w-full h-11 bg-white border-[1.5px] border-[#D9D4CC] rounded-[10px] px-4 font-inter text-sm text-[#2D2926] focus:outline-none focus:border-[#4A6741] focus:shadow-[0_0_0_3px_rgba(74,103,65,0.1)] transition-all"
                  placeholder="Ad Soyad"
                />
              </div>
              <div>
                <label className="block font-inter font-medium text-[13px] text-[#6B6560] mb-1.5">E-posta *</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={e => setFormData(p => ({ ...p, email: e.target.value }))}
                  className="w-full h-11 bg-white border-[1.5px] border-[#D9D4CC] rounded-[10px] px-4 font-inter text-sm text-[#2D2926] focus:outline-none focus:border-[#4A6741] focus:shadow-[0_0_0_3px_rgba(74,103,65,0.1)] transition-all"
                  placeholder="E-posta"
                />
              </div>
              <div>
                <label className="block font-inter font-medium text-[13px] text-[#6B6560] mb-1.5">Telefon</label>
                <input
                  value={formData.phone}
                  onChange={e => setFormData(p => ({ ...p, phone: e.target.value }))}
                  className="w-full h-11 bg-white border-[1.5px] border-[#D9D4CC] rounded-[10px] px-4 font-inter text-sm text-[#2D2926] focus:outline-none focus:border-[#4A6741] focus:shadow-[0_0_0_3px_rgba(74,103,65,0.1)] transition-all"
                  placeholder="Telefon"
                />
              </div>
              <div>
                <label className="block font-inter font-medium text-[13px] text-[#6B6560] mb-1.5">Daire No *</label>
                <input
                  value={formData.apartmentNumber}
                  onChange={e => setFormData(p => ({ ...p, apartmentNumber: e.target.value }))}
                  className="w-full h-11 bg-white border-[1.5px] border-[#D9D4CC] rounded-[10px] px-4 font-inter text-sm text-[#2D2926] focus:outline-none focus:border-[#4A6741] focus:shadow-[0_0_0_3px_rgba(74,103,65,0.1)] transition-all"
                  placeholder="Örn: A-101"
                />
              </div>
            </div>
            <div className="flex gap-3 p-6 border-t border-[#D9D4CC]">
              <button onClick={() => setShowAddModal(false)} className="flex-1 h-10 rounded-[10px] border border-[#D9D4CC] text-[#6B6560] font-inter font-medium text-sm hover:bg-[#EDE9E0] transition-colors">İptal</button>
              <button onClick={handleAdd} className="flex-1 h-10 rounded-[10px] bg-[#4A6741] text-white font-inter font-medium text-sm hover:bg-[#3d5636] transition-colors">Kaydet</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && selectedResident && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[rgba(45,41,38,0.4)] backdrop-blur-sm" onClick={() => setShowEditModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-[0_16px_48px_rgba(45,41,38,0.18)] w-full max-w-[480px] animate-scale-in">
            <div className="flex items-center justify-between p-6 border-b border-[#D9D4CC]">
              <h2 className="font-dm font-semibold text-xl text-[#2D2926]">Sakin Düzenle</h2>
              <button onClick={() => setShowEditModal(false)} className="p-1.5 text-[#6B6560] hover:text-[#2D2926]"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block font-inter font-medium text-[13px] text-[#6B6560] mb-1.5">Ad Soyad</label>
                <input value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} className="w-full h-11 border-[1.5px] border-[#D9D4CC] rounded-[10px] px-4 font-inter text-sm focus:outline-none focus:border-[#4A6741]" />
              </div>
              <div>
                <label className="block font-inter font-medium text-[13px] text-[#6B6560] mb-1.5">E-posta</label>
                <input type="email" value={formData.email} onChange={e => setFormData(p => ({ ...p, email: e.target.value }))} className="w-full h-11 border-[1.5px] border-[#D9D4CC] rounded-[10px] px-4 font-inter text-sm focus:outline-none focus:border-[#4A6741]" />
              </div>
              <div>
                <label className="block font-inter font-medium text-[13px] text-[#6B6560] mb-1.5">Telefon</label>
                <input value={formData.phone} onChange={e => setFormData(p => ({ ...p, phone: e.target.value }))} className="w-full h-11 border-[1.5px] border-[#D9D4CC] rounded-[10px] px-4 font-inter text-sm focus:outline-none focus:border-[#4A6741]" />
              </div>
              <div>
                <label className="block font-inter font-medium text-[13px] text-[#6B6560] mb-1.5">Daire No</label>
                <input value={formData.apartmentNumber} onChange={e => setFormData(p => ({ ...p, apartmentNumber: e.target.value }))} className="w-full h-11 border-[1.5px] border-[#D9D4CC] rounded-[10px] px-4 font-inter text-sm focus:outline-none focus:border-[#4A6741]" />
              </div>
              <div>
                <label className="block font-inter font-medium text-[13px] text-[#6B6560] mb-1.5">Durum</label>
                <select value={formData.status} onChange={e => setFormData(p => ({ ...p, status: e.target.value as 'active' | 'inactive' }))} className="w-full h-11 border-[1.5px] border-[#D9D4CC] rounded-[10px] px-4 font-inter text-sm focus:outline-none focus:border-[#4A6741]">
                  <option value="active">Aktif</option>
                  <option value="inactive">Pasif</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 p-6 border-t border-[#D9D4CC]">
              <button onClick={() => setShowEditModal(false)} className="flex-1 h-10 rounded-[10px] border border-[#D9D4CC] text-[#6B6560] font-inter font-medium text-sm hover:bg-[#EDE9E0]">İptal</button>
              <button onClick={handleEdit} className="flex-1 h-10 rounded-[10px] bg-[#4A6741] text-white font-inter font-medium text-sm hover:bg-[#3d5636]">Güncelle</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {showDeleteModal && selectedResident && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[rgba(45,41,38,0.4)] backdrop-blur-sm" onClick={() => setShowDeleteModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-[0_16px_48px_rgba(45,41,38,0.18)] w-full max-w-[400px] animate-scale-in text-center p-6">
            <div className="w-12 h-12 rounded-full bg-[#C4953A]/10 flex items-center justify-center mx-auto mb-4">
              <Trash2 size={24} className="text-[#C4953A]" />
            </div>
            <h3 className="font-dm font-semibold text-lg text-[#2D2926]">Sakini Pasif Yap</h3>
            <p className="font-inter text-sm text-[#6B6560] mt-2">
              <strong>{selectedResident.name}</strong> isimli sakini pasif duruma getirmek istediğinize emin misiniz?
            </p>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowDeleteModal(false)} className="flex-1 h-10 rounded-[10px] border border-[#D9D4CC] text-[#6B6560] font-inter font-medium text-sm hover:bg-[#EDE9E0]">İptal</button>
              <button onClick={handleDelete} className="flex-1 h-10 rounded-[10px] bg-[#B85C38] text-white font-inter font-medium text-sm hover:bg-[#9A4A2E]">Pasif Yap</button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {showDetailModal && selectedResident && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[rgba(45,41,38,0.4)] backdrop-blur-sm" onClick={() => setShowDetailModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-[0_16px_48px_rgba(45,41,38,0.18)] w-full max-w-[480px] animate-scale-in">
            <div className="flex items-center justify-between p-6 border-b border-[#D9D4CC]">
              <h2 className="font-dm font-semibold text-xl text-[#2D2926]">Sakin Detayı</h2>
              <button onClick={() => setShowDetailModal(false)} className="p-1.5 text-[#6B6560] hover:text-[#2D2926]"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-[#4A6741] flex items-center justify-center text-white font-dm font-semibold text-xl">
                  {getInitials(selectedResident.name)}
                </div>
                <div>
                  <h3 className="font-dm font-semibold text-lg text-[#2D2926]">{selectedResident.name}</h3>
                  <span className={`inline-block px-2.5 py-0.5 rounded-full font-inter font-semibold text-xs ${
                    selectedResident.status === 'active' ? 'bg-[#4A6741]/10 text-[#4A6741]' : 'bg-[#D9D4CC] text-[#6B6560]'
                  }`}>
                    {selectedResident.status === 'active' ? 'Aktif' : 'Pasif'}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[#D9D4CC]">
                <div>
                  <p className="font-inter text-xs text-[#9A9590]">Daire No</p>
                  <p className="font-inter font-medium text-sm text-[#2D2926]">{selectedResident.apartmentNumber}</p>
                </div>
                <div>
                  <p className="font-inter text-xs text-[#9A9590]">E-posta</p>
                  <p className="font-inter font-medium text-sm text-[#2D2926]">{selectedResident.email}</p>
                </div>
                <div>
                  <p className="font-inter text-xs text-[#9A9590]">Telefon</p>
                  <p className="font-inter font-medium text-sm text-[#2D2926]">{selectedResident.phone}</p>
                </div>
                <div>
                  <p className="font-inter text-xs text-[#9A9590]">Borç</p>
                  <p className="font-inter font-medium text-sm text-[#B85C38]">₺{getDebtAmount(selectedResident.id).toLocaleString('tr-TR')}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
