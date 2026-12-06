import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { noteTemplates } from '../data/notes';
import { findMatches, readNotebook, saveNotebook } from './notepad-state';
import { usePreferences } from '../preferences';
import { dictionary } from '../data/i18n';
import Guestbook from './guestbook';

function inline(text) {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, index) => {
    if (part.startsWith('**')) return <strong key={index}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('`')) return <code key={index}>{part.slice(1, -1)}</code>;
    return part;
  });
}

function Markdown({ text }) {
  return <div className="notepad-preview" aria-label="Markdown preview" tabIndex={0}>
    {text.split(/^\s*```[^\n]*\n|^\s*```\s*$/m).map((block, index) => {
      if (index % 2) return <pre key={index}><code>{block}</code></pre>;
      const lines = block.split('\n');
      const output = [];
      for (let row = 0; row < lines.length; row++) {
        const line = lines[row];
        if (!line.trim()) continue;
        const heading = /^(#{1,3}) (.+)$/.exec(line);
        if (heading) {
          const Heading = ['h2', 'h3', 'h4'][heading[1].length - 1];
          output.push(<Heading key={row}>{inline(heading[2])}</Heading>);
        } else if (/^[-*] /.test(line)) {
          const start = row;
          const items = [];
          while (row < lines.length && /^[-*] /.test(lines[row])) {
            items.push(<li key={row}>{inline(lines[row].slice(2))}</li>);
            row++;
          }
          output.push(<ul key={start}>{items}</ul>);
          row--;
        } else output.push(<p key={row}>{inline(line)}</p>);
      }
      return <div key={index}>{output}</div>;
    })}
  </div>;
}

function Menu({ label, triggerRef, children }) {
  return <details name="notepad-menu">
    <summary ref={triggerRef}>{label}</summary>
    <div className="notepad-menu" onClick={event => {
      if (event.target.closest('button')) event.currentTarget.parentElement.open = false;
    }}>{children}</div>
  </details>;
}

export default function Notepad({ request }) {
  const { values: { language } } = usePreferences();
  const [guestbook, setGuestbook] = useState(false);
  const [book, setBook] = useState(readNotebook);
  const [saved, setSaved] = useState(false);
  const [message, setMessage] = useState('');
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState('');
  const [replacement, setReplacement] = useState('');
  const [preview, setPreview] = useState(false);
  const [wrap, setWrap] = useState(true);
  const [mono, setMono] = useState(true);
  const [zoom, setZoom] = useState(100);
  const [status, setStatus] = useState(true);
  const [cursor, setCursor] = useState(0);
  const editor = useRef(null);
  const findInput = useRef(null);
  const picker = useRef(null);
  const fileMenu = useRef(null);
  const histories = useRef(new Map());
  const composing = useRef(null);
  const note = book.notes.find(item => item.id === book.active);
  const text = note?.text ?? '';
  const matches = note ? findMatches(text, query) : [];
  const template = noteTemplates.find(item => item.id === note?.id);
  const history = note ? histories.current.get(note.id) : undefined;

  useLayoutEffect(() => {
    setSaved(saveNotebook(book));
  }, [book]);

  useEffect(() => {
    if (search) findInput.current?.focus();
  }, [search]);

  useEffect(() => {
    if (request?.note) {
      setGuestbook(false);
      setBook(current => current.notes.some(item => item.id === request.note)
        ? { ...current, active: request.note, tabs: [...new Set([...current.tabs, request.note])] }
        : current);
      setCursor(0);
    }
  }, [request]);

  function open(id) {
    setBook(current => ({ ...current, tabs: [...new Set([...current.tabs, id])], active: id }));
    setCursor(0);
    setMessage('');
  }

  function create() {
    const id = crypto.randomUUID();
    const number = book.notes.filter(item => item.title.startsWith('Untitled')).length + 1;
    setBook(current => ({ notes: [...current.notes, { id, title: 'Untitled ' + number, text: '' }], tabs: [...current.tabs, id], active: id }));
    setPreview(false);
    setCursor(0);
    setMessage('');
    requestAnimationFrame(() => editor.current?.focus());
  }

  function close(id, remove = false) {
    setBook(current => {
      const index = current.tabs.indexOf(id);
      const tabs = current.tabs.filter(tab => tab !== id);
      return { notes: remove ? current.notes.filter(item => item.id !== id) : current.notes, tabs, active: current.active === id ? tabs[index] ?? tabs[index - 1] ?? null : current.active };
    });
    if (remove) histories.current.delete(id);
    setCursor(0);
    setMessage('');
    requestAnimationFrame(() => (editor.current ?? picker.current)?.focus());
  }

  function write(value) {
    const id = note.id;
    setBook(current => ({ ...current, notes: current.notes.map(item => item.id === id ? { ...item, text: value } : item) }));
  }

  function remember(before, after) {
    if (before === after) return;
    const stack = histories.current.get(note.id) ?? { undo: [], redo: [] };
    stack.undo.push(before);
    if (stack.undo.length > 100) stack.undo.shift();
    stack.redo = [];
    histories.current.set(note.id, stack);
  }

  function edit(value, position) {
    if (composing.current === null) remember(text, value);
    write(value);
    setCursor(position);
  }

  function replay(direction) {
    const source = history?.[direction];
    if (!source?.length) return;
    const previous = source.pop();
    history[direction === 'undo' ? 'redo' : 'undo'].push(text);
    write(previous);
    setCursor(previous.length);
    requestAnimationFrame(() => {
      editor.current?.focus();
      editor.current?.setSelectionRange(previous.length, previous.length);
    });
  }

  function reset() {
    if (!note) return;
    if (template) edit(template.text, 0);
    else if (window.confirm('Delete this note?')) close(note.id, true);
  }

  function nextMatch() {
    if (!matches.length) return;
    const end = editor.current?.selectionEnd ?? cursor;
    const start = matches.find(index => index >= end) ?? matches[0];
    setPreview(false);
    requestAnimationFrame(() => {
      editor.current?.focus();
      editor.current?.setSelectionRange(start, start + query.length);
      setCursor(start + query.length);
    });
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setMessage('Copied all text.');
    } catch {
      setPreview(false);
      requestAnimationFrame(() => { editor.current?.focus(); editor.current?.select(); });
      setMessage('Text selected. Press Ctrl+C or Command+C to copy.');
    }
  }

  const beforeCursor = text.slice(0, cursor).split('\n');
  if (guestbook) return <Guestbook language={language} onBack={() => {
    setGuestbook(false);
    requestAnimationFrame(() => fileMenu.current?.focus());
  }} />;
  return <div className="notepad" onKeyDown={event => {
    if (event.key === 'Escape' && search) {
      event.preventDefault();
      setSearch(false);
      editor.current?.focus();
    }
    if (!(event.ctrlKey || event.metaKey) || event.nativeEvent.isComposing || composing.current !== null) return;
    const key = event.key.toLowerCase();
    if (key === 's') { event.preventDefault(); setMessage(saved ? 'Changes are saved in this browser.' : 'Browser storage is unavailable.'); }
    if (key === 'f') { event.preventDefault(); setSearch(true); findInput.current?.focus(); }
    if (event.target === editor.current && (key === 'z' || key === 'y')) {
      event.preventDefault();
      replay(key === 'y' || event.shiftKey ? 'redo' : 'undo');
    }
  }}>
    <div className="notepad-tabs" aria-label="Open notes">
      {book.tabs.map(id => {
        const tab = book.notes.find(item => item.id === id);
        return <div className="notepad-tab" key={id} data-active={id === book.active}>
          <button type="button" aria-pressed={id === book.active} onClick={() => open(id)}>{tab.title}</button>
          <button type="button" aria-label={'Close ' + tab.title} onClick={() => close(id)}>×</button>
        </div>;
      })}
      <button type="button" aria-label="New note" onClick={create}>+</button>
    </div>
    <div className="notepad-toolbar">
      <Menu label="File" triggerRef={fileMenu}>
        <button onClick={create}>New Note</button>
        <button disabled={!note} onClick={reset}>{template ? 'Reset' : 'Delete note'}</button>
        <button type="button" onClick={() => setGuestbook(true)}>{dictionary[language].guestbook}</button>
      </Menu>
      <Menu label="Edit"><button disabled={!history?.undo.length} onClick={() => replay('undo')}>Undo</button><button disabled={!history?.redo.length} onClick={() => replay('redo')}>Redo</button><button disabled={!note} onClick={copy}>Copy All</button><button onClick={() => setSearch(true)}>Find &amp; Replace</button></Menu>
      <Menu label="Format"><button aria-pressed={wrap} onClick={() => setWrap(!wrap)}>Word Wrap {wrap ? '✓' : ''}</button><button onClick={() => setMono(!mono)}>Font: {mono ? 'Monospace' : 'Sans-serif'}</button></Menu>
      <Menu label="View"><button disabled={zoom >= 200} onClick={() => setZoom(zoom + 10)}>Zoom In</button><button disabled={zoom <= 60} onClick={() => setZoom(zoom - 10)}>Zoom Out</button><button aria-pressed={status} onClick={() => setStatus(!status)}>Status Bar {status ? '✓' : ''}</button></Menu>
      <button type="button" disabled={!note} aria-pressed={preview} onClick={() => setPreview(!preview)}>{preview ? 'Edit text' : 'Preview'}</button>
      <select ref={picker} aria-label="Open saved note" value="" onChange={event => open(event.target.value)}>
        <option value="" disabled>Open note…</option>
        {book.notes.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
      </select>
    </div>
    {search && <div className="notepad-find">
      <input ref={findInput} aria-label="Find text" placeholder="Find (case-sensitive)" value={query} onChange={event => setQuery(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') nextMatch(); }} />
      <input aria-label="Replacement text" placeholder="Replace with" value={replacement} onChange={event => setReplacement(event.target.value)} />
      <span role="status">{matches.length} matches</span>
      <button disabled={!matches.length} onClick={nextMatch}>Next</button>
      <button disabled={!matches.length} onClick={() => edit(text.replaceAll(query, () => replacement), 0)}>Replace all</button>
      <button aria-label="Close find bar" onClick={() => { setSearch(false); editor.current?.focus(); }}>×</button>
    </div>}
    <div className="notepad-page" style={{ fontSize: zoom / 100 + 'rem' }}>
      {!note ? <p>Open a saved note or create a new one.</p> : preview ? <Markdown text={text} /> :
        <textarea key={note.id} ref={editor} aria-label="Note text" value={text} wrap={wrap ? 'soft' : 'off'} spellCheck={false}
          className={mono ? 'notepad-monospace' : undefined}
          onSelect={event => setCursor(event.currentTarget.selectionStart)}
          onCompositionStart={() => { composing.current = text; }}
          onCompositionEnd={event => {
            if (composing.current !== null) remember(composing.current, event.currentTarget.value);
            composing.current = null;
          }}
          onChange={event => edit(event.currentTarget.value, event.currentTarget.selectionStart)} />}
    </div>
    {status && <div className="notepad-status"><span>Ln {beforeCursor.length}, Col {beforeCursor.at(-1).length + 1}</span><span>{[...text].length} characters</span><span>{zoom}%</span><span>{saved ? 'Auto-saved' : 'Session only'}</span></div>}
    <span className="sr-only" role="status">{message}</span>
  </div>;
}
