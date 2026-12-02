export const profile = {
  name: 'eve2k',
  bio: 'Welcome to my desktop. Replace this bio with your introduction, interests, and what you are building.',
  timeline: [{ date: '[YEAR]', title: '[EDUCATION]', description: 'Replace with your education.' }, { date: '[YEAR]', title: '[EXPERIENCE]', description: 'Replace with your experience.' }],
  credits: ['Camellya wallpaper and avatar — source attribution to be added by owner.', 'Mortal With You — source attribution to be added by owner.', 'Uchiagehanabi — source attribution to be added by owner.'],
};
export const projects = [1, 2, 3].map((number) => ({
  id: 'project-' + number, title: '[PROJECT ' + number + ']', description: 'Replace this description with your project summary.',
  detail: 'Describe the problem, your approach, and the result here.', tags: number === 2 ? ['JavaScript', 'Backend'] : ['React', 'Frontend'],
  cover: '/camellya-wallpaper.webp', github: '', demo: '',
}));
export const skills = {
  Languages: ['JavaScript', 'TypeScript'],
  Frontend: ['React', 'HTML', 'CSS'],
  Backend: ['Node.js'],
  Tools: ['Git', 'Vite'],
};
export const contact = { email: 'replace-me@example.com', github: 'https://github.com/eve2k', discord: 'https://discord.gg/cGdxUmAC4', linkedin: '' };
export const resume = { title: 'eve2k — Resume', summary: 'Placeholder CV. Replace public/cv.pdf with your own resume.', pdf: '/cv.pdf' };
export const commands = ['help', 'whoami', 'about', 'skills', 'projects', 'open', 'theme', 'clear', 'history', 'neofetch', 'contact', 'sudo'];
export const terminalText = {
  welcome: 'Type help for commands.', prompt: 'guest@eve2k:~$',
  unknown: 'Unknown command. Type help for available commands.',
  sudo: 'Nice try. The desktop cat has kept the administrator password.',
  invalidApp: 'App not found. Use open followed by an app name.',
  invalidTheme: 'Available themes: rose, ocean, forest.',
  opened: 'Opened ', themed: 'Theme changed to ', neofetch: 'eve2k OS\nShell: browser\nDesktop: React\nGuest session',
};
