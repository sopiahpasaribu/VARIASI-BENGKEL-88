import { create } from 'zustand';

// Store terpisah untuk popup notifikasi bertema, agar bisa dipanggil
// dari mana saja (termasuk luar komponen React, seperti useStore.js)
// lewat helper di lib/notify.js.
export const useNotificationStore = create((set) => ({
  isOpen: false,
  type: 'success', // 'success' | 'error' | 'warning'
  message: '',
  show: (type, message) => set({ isOpen: true, type, message }),
  close: () => set({ isOpen: false }),
}));
