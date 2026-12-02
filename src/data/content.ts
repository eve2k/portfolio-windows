export const profile = {
  name: 'eve2k',
  bio: 'Welcome to my desktop. Replace this bio with your introduction, interests, and what you are building.',
  timeline: [{ date: '[YEAR]', title: '[EDUCATION]', description: 'Replace with your education.' }, { date: '[YEAR]', title: '[EXPERIENCE]', description: 'Replace with your experience.' }],
};
export const projects = [1, 2, 3].map((number) => ({
  id: 'project-' + number, title: '[PROJECT ' + number + ']', description: 'Replace this description with your project summary.',
  tags: number === 2 ? ['JavaScript', 'Backend'] : ['React', 'Frontend'],
  cover: '/wallpapers/camellya-wallpaper.webp', github: '', demo: '',
}));
export const skills = {
  Languages: ['JavaScript', 'TypeScript'],
  Frontend: ['React', 'HTML', 'CSS'],
  Backend: ['Node.js'],
  Tools: ['Git', 'Vite'],
};
export const contact = { email: 'replace-me@example.com', github: 'https://github.com/eve2k', discord: 'https://discord.gg/cGdxUmAC4', linkedin: '' };
