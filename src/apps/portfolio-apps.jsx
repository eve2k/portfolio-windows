import { useEffect, useRef, useState } from 'react';
import { Avatar, SettingsContent } from '../personalization';
import { profile, projects, skills, contact, resume, commands, terminalText } from '../data/content';
import { labels, themes, visualThemes } from '../data/settings';
import { dictionary } from '../data/i18n';
import { wallpapers } from '../data/wallpapers';
import { usePreferences } from '../preferences';
import { appRegistry } from './registry';

export function Projects({ request }) {
  const [tag, setTag] = useState('');
  const [selected, setSelected] = useState(null);
  useEffect(() => { if (request?.project) setSelected(request.project); }, [request]);
  const project = projects.find(item => item.id === selected);
  return <div className="content-app">
    {project ? <><button onClick={() => setSelected(null)}>← Projects</button><img className="project-cover" src={project.cover} alt="" /><h2>{project.title}</h2><p>{project.detail}</p><ProjectLinks project={project} /></> :
      <><label>Filter by tag <select value={tag} onChange={event => setTag(event.target.value)}><option value="">All</option>{[...new Set(projects.flatMap(item => item.tags))].map(item => <option key={item}>{item}</option>)}</select></label>
      <div className="project-grid">{projects.filter(item => !tag || item.tags.includes(tag)).map(item => <article className="project-card" key={item.id}><button onClick={() => setSelected(item.id)}><img className="project-cover" src={item.cover} alt="" /><h2>{item.title}</h2><p>{item.description}</p></button><Chips items={item.tags} /><ProjectLinks project={item} /></article>)}</div></>}
  </div>;
}
function ProjectLinks({ project }) { return <div className="about-links">{[['GitHub', project.github], ['Live demo', project.demo]].filter(([, url]) => url).map(([title, url]) => <a key={title} href={url} target="_blank" rel="noopener noreferrer">{title}</a>)}</div>; }
function Chips({ items }) { return <div className="content-chips">{items.map(item => <span key={item}>{item}</span>)}</div>; }
export function AboutMe({ avatarSrc }) { return <div className="content-app"><Avatar src={avatarSrc} /><h2>{profile.name}</h2><p>{profile.bio}</p><h3>Timeline</h3><ol>{profile.timeline.map((item, index) => <li key={index}><strong>{item.date} · {item.title}</strong><p>{item.description}</p></li>)}</ol><h3>Credits</h3><ul>{profile.credits.map(item => <li key={item}>{item}</li>)}</ul></div>; }
export function Skills({ request }) { return <div className="content-app">{Object.entries(skills).map(([category, items]) => <section key={category}><h2>{category}</h2><Chips items={items} /></section>)}{request?.skill && <p role="status">{request.skill}</p>}</div>; }
export function Resume() { return <div className="content-app"><h2>{resume.title}</h2><p>{resume.summary}</p><a className="settings-button" href={resume.pdf} download>Download PDF</a><object className="cv-preview" data={resume.pdf} type="application/pdf" aria-label="CV preview"><a href={resume.pdf}>Open PDF preview</a></object></div>; }
export function Contact() {
  const [toast, setToast] = useState('');
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() { try { await navigator.clipboard.writeText(contact.email); setToast('Email copied'); } catch { setToast('Copy unavailable. Select the email address to copy it.'); } clearTimeout(timer.current); timer.current = setTimeout(() => setToast(''), 4000); }
  return <div className="content-app"><a href={'mailto:' + contact.email}>{contact.email}</a><button onClick={copy}>Copy email</button><div className="about-links">{['github', 'discord', 'linkedin'].filter(name => contact[name]).map(name => <a key={name} href={contact[name]} target="_blank" rel="noopener noreferrer">{name}</a>)}</div><p role="status">{toast}</p></div>;
}
export function Settings(props) {
  const { values, update, storageError } = usePreferences();
  const text = labels[values.language];
  return <><div className="content-app"><h2>{text.settings}</h2><label>{dictionary[values.language].theme}<select value={values.theme} onChange={event => update('theme', event.target.value)}>{visualThemes.map(theme => <option key={theme} value={theme}>{theme[0].toUpperCase() + theme.slice(1)}</option>)}</select></label><label>{text.wallpaper}<select value={values.wallpaper} onChange={event => { update('wallpaper', event.target.value); props.onUpdate('wallpaper', { asset: null, animated: true }); }}>{wallpapers.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label><label>{text.accent}<select value={values.accent} onChange={event => update('accent', event.target.value)}>{Object.entries(themes).map(([name, color]) => <option key={name} value={color}>{name}</option>)}</select></label><label><input type="checkbox" checked={values.animations} onChange={event => update('animations', event.target.checked)} />{text.animations}</label><label>{text.language}<select value={values.language} onChange={event => update('language', event.target.value)}><option value="en">English</option><option value="vi">Tiếng Việt</option></select></label><label><input type="checkbox" checked={values.hour12} onChange={event => update('hour12', event.target.checked)} />{text.clock}</label>{storageError && <p role="status">Settings apply for this session. Browser storage is unavailable.</p>}</div><SettingsContent {...props} /></>;
}
export function Terminal({ openApp, request }) {
  const { update } = usePreferences();
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([]);
  const [cursor, setCursor] = useState(0);
  const [lines, setLines] = useState([]);
  const draft = useRef('');
  useEffect(() => { if (request?.command) setInput(request.command); }, [request]);
  function run(event) {
    event.preventDefault();
    const command = input.trim();
    if (!command) return;
    const [name, ...args] = command.toLowerCase().split(/\s+/);
    const argument = args.join(' ');
    const nextHistory = [...history, command];
    setHistory(nextHistory); setCursor(nextHistory.length); setInput(''); draft.current = '';
    if (name === 'clear') { setLines([]); return; }
    let output = terminalText.unknown;
    if (name === 'help') output = commands.join(', ');
    if (name === 'whoami' || name === 'about') output = profile.name + '\n' + profile.bio;
    if (name === 'skills') output = Object.entries(skills).map(([group, items]) => group + ': ' + items.join(', ')).join('\n');
    if (name === 'projects') output = projects.map(item => item.title).join('\n');
    if (name === 'contact') output = Object.values(contact).filter(Boolean).join('\n');
    if (name === 'history') output = nextHistory.join('\n');
    if (name === 'neofetch' || name === 'sudo') output = terminalText[name];
    if (name === 'theme') { output = terminalText.invalidTheme; if (themes[argument]) { update('accent', themes[argument]); output = terminalText.themed + argument; } }
    if (name === 'open') {
      const app = appRegistry.find(item => item.id === argument || item.title.toLowerCase() === argument);
      output = terminalText.invalidApp;
      if (app) { if (app.kind === 'link') window.open(app.href, '_blank', 'noopener,noreferrer'); else openApp(app.id); output = terminalText.opened + app.title; }
    }
    setLines(current => [...current, terminalText.prompt + ' ' + command, output]);
  }
  return <div className="terminal-session"><p>{terminalText.welcome}</p><div className="terminal-output" role="log">{lines.map((line, index) => <div key={index} style={{ whiteSpace: 'pre-wrap' }}>{line}</div>)}</div><form onSubmit={run}><label htmlFor="terminal-input">{terminalText.prompt}</label><input id="terminal-input" aria-label="Terminal command" value={input} autoComplete="off" spellCheck={false} onChange={event => setInput(event.target.value)} onKeyDown={event => {
    if (event.key === 'Tab') { event.preventDefault(); const options = input.startsWith('open ') ? appRegistry.map(app => 'open ' + app.id) : input.startsWith('theme ') ? Object.keys(themes).map(name => 'theme ' + name) : commands; const matches = options.filter(item => item.startsWith(input.toLowerCase())); if (matches.length === 1) setInput(matches[0]); else if (matches.length) setLines(current => [...current, matches.join('  ')]); }
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') { event.preventDefault(); if (cursor === history.length) draft.current = input; const next = Math.max(0, Math.min(history.length, cursor + (event.key === 'ArrowUp' ? -1 : 1))); setCursor(next); setInput(next === history.length ? draft.current : history[next]); }
  }} /></form></div>;
}
