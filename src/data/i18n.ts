export const dictionary = {
  en: { start: 'Start', search: 'Search apps', pinned: 'Pinned', signout: 'Back to sign-in', loading: 'Loading desktop…', calendar: 'Calendar', previous: 'Previous month', next: 'Next month', theme: 'Theme', terminal: 'Terminal', settings: 'Settings' },
  vi: { start: 'Bắt đầu', search: 'Tìm ứng dụng', pinned: 'Đã ghim', signout: 'Về màn hình đăng nhập', loading: 'Đang tải desktop…', calendar: 'Lịch', previous: 'Tháng trước', next: 'Tháng sau', theme: 'Giao diện', terminal: 'Dòng lệnh', settings: 'Cài đặt' },
};
export const browserLanguage = navigator.language.toLowerCase().startsWith('vi') ? 'vi' : 'en';
