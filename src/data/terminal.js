export const terminalUsername = 'guest@eve2k-desktop';

export const commandHelp = {
  help: 'List available commands',
  about: 'Read the portfolio introduction',
  whoami: 'Show the guest identity and portfolio introduction',
  projects: 'List projects and their available links',
  skills: 'Show the tech stack',
  contact: 'Show email and social links',
  socials: 'Show email and social links',
  clear: 'Clear the terminal output',
  cls: 'Clear the terminal output',
  history: 'List commands entered in this window',
  ls: 'List files in this directory or at a path',
  cd: 'Change directory. Try cd notes or cd ..',
  cat: 'Read a file. Try cat bio.md',
  pwd: 'Print the current directory',
  open: 'Open an app or link. Try open notepad',
  theme: 'Change the desktop theme. Try theme dark',
  wallpaper: 'Cycle wallpapers, or select a preset by name',
  neofetch: 'Show simulated desktop information',
  date: 'Show the current date and time',
  echo: 'Print the supplied text',
  sudo: 'Ask the desktop cat for administrator access',
  matrix: 'Toggle the Matrix animation',
};

export const commands = Object.keys(commandHelp);
export const terminalText = {
  welcome: 'Type help for commands. Try ls to explore the virtual files.',
  sudo: 'Permission denied. The desktop cat is the only administrator.',
  secret: 'You found the secret file. The desktop cat says hello.',
  neofetch: ['   ╭──────╮    eve2k Desktop', '   │ >_   │    OS       Browser sandbox', '   ╰──────╯    Shell    Portfolio Terminal', '      ──       User     guest'].join('\n'),
};
