export const dictionary = {
  en: { start: 'Start', search: 'Search apps', pinned: 'Pinned', signout: 'Back to sign-in', loading: 'Loading desktop…', calendar: 'Calendar', previous: 'Previous month', next: 'Next month', terminal: 'Terminal', guestbook: 'Guestbook', visits: 'Visits today', autoHideTaskbar: 'Auto-hide taskbar', showTaskbar: 'Show taskbar' },
  vi: { start: 'Bắt đầu', search: 'Tìm ứng dụng', pinned: 'Đã ghim', signout: 'Về màn hình đăng nhập', loading: 'Đang tải desktop…', calendar: 'Lịch', previous: 'Tháng trước', next: 'Tháng sau', terminal: 'Dòng lệnh', guestbook: 'Sổ lưu bút', visits: 'Lượt ghé hôm nay', autoHideTaskbar: 'Tự động ẩn taskbar', showTaskbar: 'Hiện taskbar' },
};

export const gameLabels = {
  en: {
    games: 'Games', sections: 'Profile sections', overview: 'Overview', characters: 'Agents',
    profile: 'Showcase profile', inGameName: 'In-game name', refresh: 'Refresh data',
    level: 'Level', interKnot: 'Inter-Knot Level', rarity: 'Rarity',
    badges: 'Badges', noBadges: 'No badges listed.', noTitle: 'No title listed.',
    badgeNames: { 1: 'Shiyu Defense', 2: 'Simulated Battle Tower', 3: 'Deadly Assault', 4: 'Simulated Battle Tower — Last Stand' },
    gear: 'Drive Discs', slot: 'Slot', unknown: 'Unknown', unnamed: 'Unnamed Agent',
    backToAgents: 'Back to Agents', promotion: 'Promotion', modification: 'Modification', phase: 'Phase',
    skills: 'Skill levels', locked: 'Not unlocked',
    skillNames: { 0: 'Basic Attack', 1: 'Special Attack', 2: 'Dash', 3: 'Ultimate', 5: 'Core Skill level', 6: 'Assist' },
    sets: 'Set bonuses', noSets: 'No set bonus active', mainStat: 'Main stat (approx.)', subStats: 'Substats', increases: 'Upgrades',
    emptyGames: 'No game profiles are enabled.', emptyCharacters: 'No Agents are on display.',
    emptyWeapon: 'No W-Engine listed.', emptyGear: 'Empty slot',
    loading: 'Checking for live data…', fallback: 'Live data is unavailable. Showing the manual profile.',
    error: 'Could not load the live profile. Showing the manual profile.',
    api: 'Live showcase', manual: 'Manual data', updated: 'Updated', noDate: 'Update date not set',
    disclaimer: 'Non-commercial fan site. Not affiliated with HoYoverse or other game companies. Each game belongs to its respective owner.',
  },
  vi: {
    games: 'Trò chơi', sections: 'Mục hồ sơ', overview: 'Tổng quan', characters: 'Agent',
    profile: 'Hồ sơ trưng bày', inGameName: 'Tên trong game', refresh: 'Tải lại dữ liệu',
    level: 'Cấp', interKnot: 'Cấp Inter-Knot', rarity: 'Độ hiếm',
    badges: 'Huy hiệu', noBadges: 'Chưa có huy hiệu.', noTitle: 'Chưa có danh hiệu.',
    badgeNames: { 1: 'Phòng Thủ Shiyu', 2: 'Tháp Chiến Đấu Mô Phỏng', 3: 'Tập Kích Nguy Hiểm', 4: 'Tháp Chiến Đấu Mô Phỏng — Tử Thủ' },
    gear: 'Đĩa Nhạc', slot: 'Vị trí', unknown: 'Chưa rõ', unnamed: 'Agent chưa rõ tên',
    backToAgents: 'Về danh sách Agent', promotion: 'Đột phá', modification: 'Cải tạo', phase: 'Tinh chỉnh',
    skills: 'Cấp kỹ năng', locked: 'Chưa mở khóa',
    skillNames: { 0: 'Tấn công thường', 1: 'Chiến kỹ', 2: 'Lướt', 3: 'Tuyệt kỹ', 5: 'Cấp Kỹ Năng Cốt Lõi', 6: 'Hỗ trợ' },
    sets: 'Hiệu ứng bộ', noSets: 'Chưa kích hoạt hiệu ứng bộ', mainStat: 'Chỉ số chính (xấp xỉ)', subStats: 'Chỉ số phụ', increases: 'Tăng',
    emptyGames: 'Chưa có hồ sơ game nào được bật.', emptyCharacters: 'Chưa có Agent nào được trưng bày.',
    emptyWeapon: 'Chưa có W-Engine.', emptyGear: 'Vị trí trống',
    loading: 'Đang kiểm tra dữ liệu trực tiếp…', fallback: 'Dữ liệu trực tiếp chưa có. Đang hiển thị hồ sơ nhập tay.',
    error: 'Không tải được hồ sơ trực tiếp. Đang hiển thị hồ sơ nhập tay.',
    api: 'Trưng bày trực tiếp', manual: 'Dữ liệu nhập tay', updated: 'Cập nhật lúc', noDate: 'Chưa có ngày cập nhật',
    disclaimer: 'Fan site phi thương mại. Không liên kết với HoYoverse hay các hãng game khác. Các tựa game thuộc sở hữu của chủ sở hữu tương ứng.',
  },
};

export const browserLanguage = navigator.language.toLowerCase().startsWith('vi') ? 'vi' : 'en';
