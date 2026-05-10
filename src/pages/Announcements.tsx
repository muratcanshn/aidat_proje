import { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { announcementStore, generateId } from '@/data/store';
import type { Announcement, AnnouncementPriority } from '@/types';
import { Plus, X, Pin, Pencil, Trash2, Megaphone } from 'lucide-react';

export default function Announcements() {
  const { addToast, isAdmin } = useApp();
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    priority: 'normal' as AnnouncementPriority,
    isPinned: false,
  });

  const announcements = useMemo(() => {
    return announcementStore.getAll().sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, []);

  const resetForm = () => {
    setFormData({ title: '', content: '', priority: 'normal', isPinned: false });
  };

  const handleAdd = () => {
    if (!formData.title || !formData.content) {
      addToast({ type: 'error', title: 'Hata', message: 'Lütfen başlık ve içerik alanlarını doldurun.' });
      return;
    }
    const newAnnouncement: Announcement = {
      id: generateId('A'),
      title: formData.title,
      content: formData.content,
      priority: formData.priority,
      isPinned: formData.isPinned,
      authorId: 'U001',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    announcementStore.create(newAnnouncement);
    setShowAddModal(false);
    resetForm();
    addToast({ type: 'success', title: 'Başarılı', message: 'Duyuru yayınlandı.' });
  };

  const handleEdit = () => {
    if (!selectedAnnouncement || !formData.title || !formData.content) return;
    announcementStore.update(selectedAnnouncement.id, {
      title: formData.title,
      content: formData.content,
      priority: formData.priority,
      isPinned: formData.isPinned,
      updatedAt: new Date().toISOString(),
    });
    setShowEditModal(false);
    setSelectedAnnouncement(null);
    addToast({ type: 'success', title: 'Başarılı', message: 'Duyuru güncellendi.' });
  };

  const handleDelete = () => {
    if (!selectedAnnouncement) return;
    announcementStore.delete(selectedAnnouncement.id);
    setShowDeleteModal(false);
    setSelectedAnnouncement(null);
    addToast({ type: 'success', title: 'Başarılı', message: 'Duyuru silindi.' });
  };

  const openEdit = (announcement: Announcement) => {
    setSelectedAnnouncement(announcement);
    setFormData({
      title: announcement.title,
      content: announcement.content,
      priority: announcement.priority,
      isPinned: announcement.isPinned,
    });
    setShowEditModal(true);
  };

  const openDelete = (announcement: Announcement) => {
    setSelectedAnnouncement(announcement);
    setShowDeleteModal(true);
  };

  const openDetail = (announcement: Announcement) => {
    setSelectedAnnouncement(announcement);
    setShowDetailModal(true);
  };

  const getPriorityColor = (priority: AnnouncementPriority) => {
    switch (priority) {
      case 'high': return '#B85C38';
      case 'normal': return '#4A6741';
      case 'low': return '#A69C8A';
    }
  };

  const getPriorityLabel = (priority: AnnouncementPriority) => {
    switch (priority) {
      case 'high': return 'Yüksek';
      case 'normal': return 'Normal';
      case 'low': return 'Düşük';
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <h1 className="font-dm font-semibold text-[28px] text-[#2D2926]">Duyurular</h1>
        {isAdmin && (
          <button
            onClick={() => { resetForm(); setShowAddModal(true); }}
            className="flex items-center gap-2 h-10 px-4 bg-[#4A6741] text-white rounded-[10px] font-inter font-medium text-sm hover:bg-[#3d5636] hover:shadow-[0_2px_8px_rgba(74,103,65,0.25)] transition-all"
          >
            <Plus size={16} />
            Yeni Duyuru
          </button>
        )}
      </div>

      {/* Announcements List */}
      {announcements.length > 0 ? (
        <div className="space-y-4">
          {announcements.map(announcement => (
            <div
              key={announcement.id}
              className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(45,41,38,0.06)] p-6 relative overflow-hidden cursor-pointer hover:shadow-[0_8px_24px_rgba(45,41,38,0.10)] transition-all"
              onClick={() => openDetail(announcement)}
              style={{ borderLeft: `3px solid ${getPriorityColor(announcement.priority)}` }}
            >
              {announcement.isPinned && (
                <div className="absolute top-4 right-4">
                  <Pin size={16} className="text-[#C4953A]" />
                </div>
              )}
              <div className="flex items-center gap-3 mb-2">
                <span
                  className="inline-block px-2.5 py-1 rounded-full font-inter font-semibold text-xs"
                  style={{ backgroundColor: `${getPriorityColor(announcement.priority)}15`, color: getPriorityColor(announcement.priority) }}
                >
                  {getPriorityLabel(announcement.priority)}
                </span>
                <span className="font-inter text-xs text-[#9A9590]">
                  {new Date(announcement.createdAt).toLocaleDateString('tr-TR')}
                </span>
              </div>
              <h3 className="font-inter font-semibold text-base text-[#2D2926] mb-2">{announcement.title}</h3>
              <p className="font-inter text-sm text-[#6B6560] line-clamp-2 mb-4">{announcement.content}</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-[#4A6741] flex items-center justify-center text-white font-dm font-semibold text-[8px]">
                    {getInitials('Ali Can')}
                  </div>
                  <span className="font-inter font-medium text-xs text-[#6B6560]">Yönetici</span>
                </div>
                {isAdmin && (
                  <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
                    <button
                      onClick={() => openEdit(announcement)}
                      className="p-2 text-[#6B6560] hover:text-[#4A6741] hover:bg-[#4A6741]/10 rounded-lg transition-colors"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => openDelete(announcement)}
                      className="p-2 text-[#6B6560] hover:text-[#B85C38] hover:bg-[#B85C38]/10 rounded-lg transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(45,41,38,0.06)] p-16 flex flex-col items-center text-center">
          <Megaphone size={64} className="text-[#D9D4CC] mb-4" />
          <p className="font-inter font-medium text-base text-[#6B6560]">Henüz duyuru bulunmuyor</p>
          <p className="font-inter text-sm text-[#9A9590] mt-1">İlk duyuruyu oluşturarak başlayın</p>
          {isAdmin && (
            <button
              onClick={() => { resetForm(); setShowAddModal(true); }}
              className="mt-4 h-10 px-5 bg-[#4A6741] text-white rounded-[10px] font-inter font-medium text-sm hover:bg-[#3d5636] transition-colors"
            >
              + Duyuru Ekle
            </button>
          )}
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[rgba(45,41,38,0.4)] backdrop-blur-sm" onClick={() => setShowAddModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-[0_16px_48px_rgba(45,41,38,0.18)] w-full max-w-[480px] animate-scale-in">
            <div className="flex items-center justify-between p-6 border-b border-[#D9D4CC]">
              <h2 className="font-dm font-semibold text-xl text-[#2D2926]">Yeni Duyuru</h2>
              <button onClick={() => setShowAddModal(false)} className="p-1.5 text-[#6B6560] hover:text-[#2D2926]"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block font-inter font-medium text-[13px] text-[#6B6560] mb-1.5">Başlık *</label>
                <input
                  value={formData.title}
                  onChange={e => setFormData(p => ({ ...p, title: e.target.value }))}
                  className="w-full h-11 border-[1.5px] border-[#D9D4CC] rounded-[10px] px-4 font-inter text-sm text-[#2D2926] focus:outline-none focus:border-[#4A6741]"
                  placeholder="Duyuru başlığı"
                />
              </div>
              <div>
                <label className="block font-inter font-medium text-[13px] text-[#6B6560] mb-1.5">İçerik *</label>
                <textarea
                  value={formData.content}
                  onChange={e => setFormData(p => ({ ...p, content: e.target.value }))}
                  rows={5}
                  className="w-full border-[1.5px] border-[#D9D4CC] rounded-[10px] px-4 py-3 font-inter text-sm text-[#2D2926] focus:outline-none focus:border-[#4A6741] resize-none"
                  placeholder="Duyuru içeriği..."
                />
              </div>
              <div>
                <label className="block font-inter font-medium text-[13px] text-[#6B6560] mb-1.5">Öncelik</label>
                <div className="flex gap-3">
                  {(['low', 'normal', 'high'] as AnnouncementPriority[]).map(priority => (
                    <button
                      key={priority}
                      onClick={() => setFormData(p => ({ ...p, priority }))}
                      className={`flex-1 h-10 rounded-[10px] border-2 font-inter text-sm font-medium transition-colors ${
                        formData.priority === priority
                          ? 'border-[#4A6741] bg-[#4A6741]/5 text-[#4A6741]'
                          : 'border-[#D9D4CC] text-[#6B6560] hover:border-[#A69C8A]'
                      }`}
                    >
                      {getPriorityLabel(priority)}
                    </button>
                  ))}
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <div
                  onClick={() => setFormData(p => ({ ...p, isPinned: !p.isPinned }))}
                  className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                    formData.isPinned ? 'bg-[#4A6741] border-[#4A6741]' : 'border-[#D9D4CC]'
                  }`}
                >
                  {formData.isPinned && (
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path d="M2.5 6L5 8.5L9.5 3.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
                <span className="font-inter text-sm text-[#6B6560]">Sabitle</span>
              </label>
            </div>
            <div className="flex gap-3 p-6 border-t border-[#D9D4CC]">
              <button onClick={() => setShowAddModal(false)} className="flex-1 h-10 rounded-[10px] border border-[#D9D4CC] text-[#6B6560] font-inter font-medium text-sm hover:bg-[#EDE9E0]">İptal</button>
              <button onClick={handleAdd} className="flex-1 h-10 rounded-[10px] bg-[#4A6741] text-white font-inter font-medium text-sm hover:bg-[#3d5636]">Yayınla</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && selectedAnnouncement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[rgba(45,41,38,0.4)] backdrop-blur-sm" onClick={() => setShowEditModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-[0_16px_48px_rgba(45,41,38,0.18)] w-full max-w-[480px] animate-scale-in">
            <div className="flex items-center justify-between p-6 border-b border-[#D9D4CC]">
              <h2 className="font-dm font-semibold text-xl text-[#2D2926]">Duyuru Düzenle</h2>
              <button onClick={() => setShowEditModal(false)} className="p-1.5 text-[#6B6560] hover:text-[#2D2926]"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block font-inter font-medium text-[13px] text-[#6B6560] mb-1.5">Başlık</label>
                <input value={formData.title} onChange={e => setFormData(p => ({ ...p, title: e.target.value }))} className="w-full h-11 border-[1.5px] border-[#D9D4CC] rounded-[10px] px-4 font-inter text-sm focus:outline-none focus:border-[#4A6741]" />
              </div>
              <div>
                <label className="block font-inter font-medium text-[13px] text-[#6B6560] mb-1.5">İçerik</label>
                <textarea value={formData.content} onChange={e => setFormData(p => ({ ...p, content: e.target.value }))} rows={5} className="w-full border-[1.5px] border-[#D9D4CC] rounded-[10px] px-4 py-3 font-inter text-sm focus:outline-none focus:border-[#4A6741] resize-none" />
              </div>
              <div>
                <label className="block font-inter font-medium text-[13px] text-[#6B6560] mb-1.5">Öncelik</label>
                <div className="flex gap-3">
                  {(['low', 'normal', 'high'] as AnnouncementPriority[]).map(priority => (
                    <button
                      key={priority}
                      onClick={() => setFormData(p => ({ ...p, priority }))}
                      className={`flex-1 h-10 rounded-[10px] border-2 font-inter text-sm font-medium transition-colors ${
                        formData.priority === priority ? 'border-[#4A6741] bg-[#4A6741]/5 text-[#4A6741]' : 'border-[#D9D4CC] text-[#6B6560]'
                      }`}
                    >
                      {getPriorityLabel(priority)}
                    </button>
                  ))}
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <div onClick={() => setFormData(p => ({ ...p, isPinned: !p.isPinned }))} className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${formData.isPinned ? 'bg-[#4A6741] border-[#4A6741]' : 'border-[#D9D4CC]'}`}>
                  {formData.isPinned && <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2.5 6L5 8.5L9.5 3.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                </div>
                <span className="font-inter text-sm text-[#6B6560]">Sabitle</span>
              </label>
            </div>
            <div className="flex gap-3 p-6 border-t border-[#D9D4CC]">
              <button onClick={() => setShowEditModal(false)} className="flex-1 h-10 rounded-[10px] border border-[#D9D4CC] text-[#6B6560] font-inter font-medium text-sm hover:bg-[#EDE9E0]">İptal</button>
              <button onClick={handleEdit} className="flex-1 h-10 rounded-[10px] bg-[#4A6741] text-white font-inter font-medium text-sm hover:bg-[#3d5636]">Güncelle</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {showDeleteModal && selectedAnnouncement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[rgba(45,41,38,0.4)] backdrop-blur-sm" onClick={() => setShowDeleteModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-[0_16px_48px_rgba(45,41,38,0.18)] w-full max-w-[400px] animate-scale-in text-center p-6">
            <div className="w-12 h-12 rounded-full bg-[#C4953A]/10 flex items-center justify-center mx-auto mb-4">
              <Trash2 size={24} className="text-[#C4953A]" />
            </div>
            <h3 className="font-dm font-semibold text-lg text-[#2D2926]">Duyuruyu Sil</h3>
            <p className="font-inter text-sm text-[#6B6560] mt-2">
              <strong>{selectedAnnouncement.title}</strong> başlıklı duyuruyu silmek istediğinize emin misiniz?
            </p>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowDeleteModal(false)} className="flex-1 h-10 rounded-[10px] border border-[#D9D4CC] text-[#6B6560] font-inter font-medium text-sm hover:bg-[#EDE9E0]">İptal</button>
              <button onClick={handleDelete} className="flex-1 h-10 rounded-[10px] bg-[#B85C38] text-white font-inter font-medium text-sm hover:bg-[#9A4A2E]">Sil</button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {showDetailModal && selectedAnnouncement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[rgba(45,41,38,0.4)] backdrop-blur-sm" onClick={() => setShowDetailModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-[0_16px_48px_rgba(45,41,38,0.18)] w-full max-w-[640px] animate-scale-in">
            <div className="flex items-center justify-between p-6 border-b border-[#D9D4CC]">
              <div className="flex items-center gap-3">
                <span
                  className="inline-block px-2.5 py-1 rounded-full font-inter font-semibold text-xs"
                  style={{ backgroundColor: `${getPriorityColor(selectedAnnouncement.priority)}15`, color: getPriorityColor(selectedAnnouncement.priority) }}
                >
                  {getPriorityLabel(selectedAnnouncement.priority)}
                </span>
                {selectedAnnouncement.isPinned && <Pin size={16} className="text-[#C4953A]" />}
              </div>
              <button onClick={() => setShowDetailModal(false)} className="p-1.5 text-[#6B6560] hover:text-[#2D2926]"><X size={20} /></button>
            </div>
            <div className="p-6">
              <p className="font-inter text-xs text-[#9A9590] mb-2">{new Date(selectedAnnouncement.createdAt).toLocaleDateString('tr-TR')}</p>
              <h2 className="font-dm font-semibold text-xl text-[#2D2926] mb-4">{selectedAnnouncement.title}</h2>
              <p className="font-inter text-sm text-[#6B6560] leading-relaxed whitespace-pre-wrap">{selectedAnnouncement.content}</p>
              <div className="flex items-center gap-2 mt-6 pt-4 border-t border-[#D9D4CC]">
                <div className="w-8 h-8 rounded-full bg-[#4A6741] flex items-center justify-center text-white font-dm font-semibold text-xs">
                  {getInitials('Ali Can')}
                </div>
                <div>
                  <p className="font-inter font-medium text-sm text-[#2D2926]">Yönetici</p>
                  <p className="font-inter text-xs text-[#9A9590]">Yayınlayan</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
