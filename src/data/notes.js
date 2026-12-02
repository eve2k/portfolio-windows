import { profile } from './content';
import credits from '../../CREDITS.md?raw';

const profileDetails = [
  profile.bio,
  '## Timeline',
  ...profile.timeline.map(item => '- ' + item.date + ' · ' + item.title + ' — ' + item.description),
];

export const noteTemplates = [
  {
    id: 'intro',
    title: 'About Me',
    text: 'Hello World',
  },
  {
    id: 'guide',
    title: 'Getting Started',
    text: [
      '# Getting Started',
      '',
      '- Click **+** to create a note.',
      '- Reopen closed notes from the note picker.',
      '- Your notes and open tabs are saved in this browser.',
      '- Press **Ctrl+F** or **Command+F** to find and replace text.',
      '- Click **Preview** to see the rendered Markdown.',
      '- Use **Reset** to restore a sample note.',
    ].join('\n'),
  },
];

// Match the previous shipped templates exactly so migration preserves user edits.
const previousCredits = credits.trim().replace(
  'The preview image and Camellia favicons are original artwork',
  'The preview image and favicon-*.png files are original typography',
);
const flatCredits = previousCredits
  .replace(/public\/(?:images|wallpapers|icons)\//g, 'public/')
  .replace(' Inline interface icons', ' The placeholder PDF is generated for this project. Inline interface icons');
const legacyCredits = flatCredits.replace(
  '\n\nThe preview image',
  '\n| public/icon.png | Legacy supplied favicon. Original author and license need owner confirmation. New favicon set uses original typography. |\n\nThe preview image',
);
const legacyTemplates = {
  intro: [
    ['# Giới thiệu', 'Chào bạn, mình là ' + profile.name + '. Đây là portfolio cá nhân của mình.', ...profileDetails, legacyCredits].join('\n\n'),
    ...[previousCredits, flatCredits, legacyCredits].map(creditsText =>
      ['# About Me', 'Hi, I’m ' + profile.name + '. This is my personal portfolio.', ...profileDetails, creditsText].join('\n\n'),
    ),
  ],
  guide: ['# Hướng dẫn sử dụng\n\n- Bấm **+** để tạo ghi chú.\n- Mở lại ghi chú đã đóng từ danh sách ghi chú.\n- Nội dung và các tab tự lưu trên trình duyệt này.\n- Dùng **Ctrl+F** để tìm và thay thế.\n- Bấm **Preview** để xem Markdown.\n- Dùng **Reset** để khôi phục ghi chú mẫu.'],
};

export function migrateNoteTemplate(note) {
  const template = noteTemplates.find(item => item.id === note.id);
  if (!template) return note;
  return { ...note, title: template.title, text: legacyTemplates[note.id].includes(note.text) ? template.text : note.text };
}
