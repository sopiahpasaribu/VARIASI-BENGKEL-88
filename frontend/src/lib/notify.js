import { useNotificationStore } from '../store/useNotificationStore';

// Helper ringan agar bisa dipanggil di luar komponen React (mis. useStore.js)
// tanpa perlu hook, sebagai pengganti alert() bawaan browser.
export const notify = {
  success: (message) => useNotificationStore.getState().show('success', message),
  error: (message) => useNotificationStore.getState().show('error', message),
  warning: (message) => useNotificationStore.getState().show('warning', message),
};
