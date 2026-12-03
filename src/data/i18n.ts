export const dictionary = {
  en: { start: 'Start', search: 'Search apps', pinned: 'Pinned', signout: 'Back to sign-in', loading: 'Loading desktop…', calendar: 'Calendar', previous: 'Previous month', next: 'Next month', theme: 'Theme', terminal: 'Terminal', settings: 'Settings', games: 'Games' },
  vi: { start: 'Bắt đầu', search: 'Tìm ứng dụng', pinned: 'Đã ghim', signout: 'Về màn hình đăng nhập', loading: 'Đang tải desktop…', calendar: 'Lịch', previous: 'Tháng trước', next: 'Tháng sau', theme: 'Giao diện', terminal: 'Dòng lệnh', settings: 'Cài đặt', games: 'Trò chơi' },
};

export const gameLabels = {
  en: {
    games: 'Games', sections: 'Profile sections', overview: 'Overview', characters: 'Characters', builds: 'Builds',
    profile: 'Profile', level: 'Level', rank: 'Rank', server: 'Server', rarity: 'Rarity', weapon: 'Weapon',
    gear: 'Gear', slot: 'Slot', stats: 'Stats', unknown: 'Unknown', unnamed: 'Unnamed character',
    emptyGames: 'No game profiles are enabled.', emptyCharacters: 'No characters are on display.',
    emptyWeapon: 'No weapon listed.', emptyGear: 'No gear listed.',
    check: 'Checking for live data…', fallback: 'Live data unavailable. Showing the manual profile.',
    api: 'Live showcase', manual: 'Manual profile', updated: 'Updated', noDate: 'Update date not set',
    disclaimer: 'Non-commercial fan site. Not affiliated with HoYoverse or other game companies. Each game belongs to its respective owner.',
  },
  vi: {
    games: 'Trò chơi', sections: 'Mục hồ sơ', overview: 'Tổng quan', characters: 'Nhân vật', builds: 'Build',
    profile: 'Hồ sơ', level: 'Cấp', rank: 'Hạng', server: 'Máy chủ', rarity: 'Độ hiếm', weapon: 'Vũ khí',
    gear: 'Trang bị', slot: 'Vị trí', stats: 'Chỉ số', unknown: 'Chưa rõ', unnamed: 'Nhân vật chưa rõ tên',
    emptyGames: 'Chưa có hồ sơ game nào được bật.', emptyCharacters: 'Chưa có nhân vật nào được trưng bày.',
    emptyWeapon: 'Chưa có thông tin vũ khí.', emptyGear: 'Chưa có thông tin trang bị.',
    check: 'Đang kiểm tra dữ liệu trực tiếp…', fallback: 'Không tải được dữ liệu trực tiếp. Đang hiển thị hồ sơ nhập tay.',
    api: 'Showcase trực tiếp', manual: 'Hồ sơ nhập tay', updated: 'Cập nhật lúc', noDate: 'Chưa có ngày cập nhật',
    disclaimer: 'Fan site phi thương mại. Không liên kết với HoYoverse hay các hãng game khác. Các tựa game thuộc sở hữu của chủ sở hữu tương ứng.',
  },
};

export const browserLanguage = navigator.language.toLowerCase().startsWith('vi') ? 'vi' : 'en';
