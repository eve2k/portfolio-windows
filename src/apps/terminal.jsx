import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { appRegistry } from './registry';
import { usePreferences } from '../preferences';
import { contact, profile, projects, skills } from '../data/content';
import { commandHelp, commands, terminalText } from '../data/terminal';
import { themes, visualThemes } from '../data/settings';
import { wallpapers } from '../data/wallpapers';
import { isDirectory, listPath, resolvePath, virtualFiles } from './terminal-files';
import { SyntaxHighlightedText, TerminalFrame, TerminalPrompt, useTerminalAudio } from '../components/ui/terminal';

const themeAliases = { dark: 'midnight', light: 'sakura' };
const themeNames = [...Object.keys(themeAliases), ...visualThemes, ...Object.keys(themes)];
const username = 'guest@eve2k-desktop';

function Link({ href, children }) {
  return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
}

export default function Terminal({ openApp, openMusic, onUpdate, request }) {
  const { values, update } = usePreferences();
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([]);
  const [cursor, setCursor] = useState(0);
  const [entries, setEntries] = useState([]);
  const [directory, setDirectory] = useState('/');
  const [matrix, setMatrix] = useState(false);
  const draft = useRef('');
  const inputRef = useRef(null);
  const outputRef = useRef(null);
  const prompt = directory === '/' ? '~' : '~' + directory;
  const keyboard = useTerminalAudio(values.soundEffects);

  useEffect(() => {
    if (request?.command) setInput(request.command);
    inputRef.current?.focus({ preventScroll: true });
  }, [request]);
  useLayoutEffect(() => {
    const output = outputRef.current;
    output.scrollTop = output.scrollHeight;
  }, [entries]);

  function execute(name, argument, nextHistory) {
    switch (name) {
      case 'help':
        return Object.entries(commandHelp).map(([key, description]) => key.padEnd(12) + description).join('\n');
      case 'whoami':
      case 'about':
        return profile.name + '\n' + profile.bio;
      case 'projects':
        return projects.map(project => <div key={project.id}>
          <strong>{project.title}</strong> — {project.description}
          {project.github && <> · <Link href={project.github}>GitHub</Link></>}
          {project.demo && <> · <Link href={project.demo}>Demo</Link></>}
        </div>);
      case 'skills':
        return <table><thead><tr><th scope="col">Category</th><th scope="col">Technologies</th></tr></thead>
          <tbody>{Object.entries(skills).map(([category, items]) => <tr key={category}><th scope="row">{category}</th><td>{items.join(', ')}</td></tr>)}</tbody>
        </table>;
      case 'contact':
      case 'socials':
        return <>{contact.email && <div>Email: <a href={'mailto:' + contact.email}>{contact.email}</a></div>}
          {['github', 'discord', 'linkedin'].filter(key => contact[key]).map(key => <div key={key}><Link href={contact[key]}>{contact[key]}</Link></div>)}</>;
      case 'history':
        return nextHistory.map((command, index) => (index + 1) + '  ' + command).join('\n');
      case 'pwd':
        return directory;
      case 'ls':
        return listPath(resolvePath(directory, argument), virtualFiles());
      case 'cd': {
        const path = argument === '~' ? '/' : resolvePath(directory, argument || '/');
        if (!isDirectory(path)) return 'Not a directory: ' + path;
        setDirectory(path);
        return '';
      }
      case 'cat': {
        if (!argument) return 'Usage: cat <file>';
        const path = resolvePath(directory, argument);
        if (isDirectory(path)) return 'Is a directory: ' + path;
        return virtualFiles().get(path) ?? 'File not found: ' + path;
      }
      case 'open': {
        const id = argument.toLowerCase();
        if (id === 'music') {
          openMusic();
          return 'Opened Music.';
        }
        const app = appRegistry.find(item => item.id === id || item.title.toLowerCase() === id);
        if (!app) return 'App not found. Try open notepad, open music, or open github.';
        if (app.kind === 'link') window.open(app.href, '_blank', 'noopener,noreferrer');
        else openApp(app.id);
        return 'Opened ' + app.title + '.';
      }
      case 'theme': {
        const key = argument.toLowerCase();
        if (!themeNames.includes(key)) return 'Available themes: ' + themeNames.join(', ');
        if (Object.hasOwn(themes, key)) update('accent', themes[key]);
        else update('theme', themeAliases[key] ?? key);
        return 'Theme changed to ' + key + '.';
      }
      case 'wallpaper': {
        const key = argument.toLowerCase();
        const current = wallpapers.findIndex(item => item.id === values.wallpaper);
        const wallpaper = !key || key === 'next'
          ? wallpapers[(current + 1) % wallpapers.length]
          : wallpapers.find(item => item.id === key || item.title.toLowerCase() === key);
        if (!wallpaper) return 'Available wallpapers: ' + wallpapers.map(item => item.id).join(', ');
        update('wallpaper', wallpaper.id);
        onUpdate('wallpaper', { asset: null, animated: true });
        return 'Wallpaper changed to ' + wallpaper.title + '.';
      }
      case 'matrix':
        setMatrix(!matrix);
        return matrix ? 'Matrix stopped.' : 'Matrix running. Press Esc to stop.';
      case 'date':
        return new Date().toLocaleString();
      case 'echo':
        return argument;
      case 'sudo':
      case 'neofetch':
        return terminalText[name];
      default:
        return 'Unknown command: ' + name + '. Type help for available commands.';
    }
  }

  function run(event) {
    event.preventDefault();
    const command = input.trim();
    if (!command) return;
    const [, rawName, argument = ''] = /^(\S+)(?:\s+([\s\S]*))?$/.exec(command);
    const name = rawName.toLowerCase();
    const nextHistory = [...history, command];
    setHistory(nextHistory);
    setCursor(nextHistory.length);
    setInput('');
    draft.current = '';
    if (name === 'clear' || name === 'cls') {
      setEntries([]);
      setMatrix(false);
      return;
    }
    const output = execute(name, argument, nextHistory);
    setEntries(current => [...current, { prompt, command, output }]);
  }

  function onKeyDown(event) {
    if (event.nativeEvent.isComposing) return;
    if (!event.ctrlKey && !event.metaKey && !event.altKey) keyboard.down(event.key);
    if (event.key === 'Escape' && matrix) {
      setMatrix(false);
      event.preventDefault();
    }
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      if (cursor === history.length) draft.current = input;
      const next = Math.max(0, Math.min(history.length, cursor + (event.key === 'ArrowUp' ? -1 : 1)));
      setCursor(next);
      setInput(next === history.length ? draft.current : history[next]);
    }
    if (event.key !== 'Tab' || event.shiftKey || !input.trim()) return;
    const [name, argument = ''] = input.toLowerCase().split(/\s+/, 2);
    let options = commands;
    if (input.includes(' ')) {
      if (name === 'open') options = [...appRegistry.map(app => app.id), 'music'];
      else if (name === 'theme') options = themeNames;
      else if (name === 'wallpaper') options = ['next', ...wallpapers.map(item => item.id)];
      else if (['ls', 'cd', 'cat'].includes(name)) {
        const slash = argument.lastIndexOf('/') + 1;
        const prefix = argument.slice(0, slash);
        const path = resolvePath(directory, prefix);
        options = isDirectory(path) && name !== 'cd' ? listPath(path, virtualFiles()).split(/\s+/).filter(Boolean) : [];
        if (path === '/' && name === 'cd') options = ['notes/'];
        options = options.map(option => prefix + option);
      } else return;
      options = options.map(option => name + ' ' + option);
    }
    const matches = options.filter(option => option.startsWith(input.toLowerCase()));
    if (!matches.length || (matches.length === 1 && matches[0] === input)) return;
    event.preventDefault();
    if (matches.length === 1) setInput(matches[0]);
    else if (entries.at(-1)?.output !== matches.join('  ')) setEntries(current => [...current, { output: matches.join('  ') }]);
  }

  return <TerminalFrame username={username} className="h-full max-w-none p-0"
    frameClassName="flex h-full flex-col rounded-none border-0">
    <div className="terminal-session relative isolate flex min-h-0 flex-1 flex-col text-neutral-300" onClick={event => {
    if (!event.target.closest('a, input, button') && !window.getSelection()?.toString()) inputRef.current?.focus();
  }}>
    {matrix && <div className="terminal-matrix" aria-hidden="true">{Array.from({ length: 16 }, (_, index) =>
      <span key={index} style={{ '--rain-delay': '-' + (index % 7) + 's', '--rain-duration': 3 + index % 5 + 's' }}>{'01 ｱ 0 1 ｷ 01 0 1'}</span>
    )}</div>}
    <div className="terminal-output no-visible-scrollbar min-h-0 flex-1 overflow-y-auto p-4 font-mono" ref={outputRef} role="log" aria-label="Terminal output">
      <p>{terminalText.welcome}</p>
      {entries.map(({ prompt: previousPrompt, command, output }, index) => <div className="mb-2 leading-relaxed whitespace-pre-wrap" key={index}>
        {command && <div><TerminalPrompt username={username} directory={previousPrompt} /><SyntaxHighlightedText text={command} /></div>}
        {output !== '' && <div className="text-neutral-400">{output}</div>}
      </div>)}
    </div>
    <form className="flex flex-wrap items-center gap-x-2 border-t border-neutral-800 px-4 py-2" onSubmit={run}>
      <label htmlFor="terminal-input"><TerminalPrompt username={username} directory={prompt} /></label>
      <input className="min-w-0 flex-1 border-0 bg-transparent text-neutral-300 outline-offset-2"
        id="terminal-input" ref={inputRef} aria-label="Terminal command" value={input} autoComplete="off" spellCheck={false}
        onChange={event => setInput(event.target.value)} onKeyDown={onKeyDown}
        onKeyUp={event => { if (!event.nativeEvent.isComposing && !event.ctrlKey && !event.metaKey && !event.altKey) keyboard.up(event.key); }} />
    </form>
    </div>
  </TerminalFrame>;
}
