import { useEffect, useRef, useState } from 'react';
import { driveLabels } from '../data/i18n';
import { usePreferences } from '../preferences';
import { nextSort, sortEntries, unsorted } from './drive-sort';
import './drive.css';

const glyphs = {
  folder: 'M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18',
  image: 'M4 4h16v16H4zM4 17l5-5 4 4 3-3 4 4M15.8 8h.2',
  video: 'M3 5h18v14H3zM10 9l5 3-5 3z',
  archive: 'M5 3h9l5 5v13H5zM12 3v3h2v3h-2v3h2v3h-2M11 17h4v4',
  pdf: 'M5 3h9l5 5v13H5zM14 3v5h5M8 16c2-4 3-7 4-6 1 1-2 6-3 7m1-3c3-1 7 0 6 1-1 1-3 0-4-1',
  docs: 'M5 3h9l5 5v13H5zM14 3v5h5M8 11h8m-8 3h8m-8 3h5',
  sheets: 'M4 4h16v16H4zm0 5h16M4 14h16M12 4v16',
  slides: 'M3 5h18v14H3zM7 15l4-5 3 3 2-2 2 4M8 9h.2',
  file: 'M5 3h9l5 5v13H5zM14 3v5h5M8 12h8m-8 4h6',
  back: 'M20 12H4m6-6-6 6 6 6',
  up: 'M12 20V4m-6 6 6-6 6 6',
  search: 'M16 16l4 4m-2-9a7 7 0 1 1-14 0 7 7 0 0 1 14 0z',
  list: 'M4 6h2m3 0h11M4 12h2m3 0h11M4 18h2m3 0h11',
  grid: 'M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z',
  more: 'M5 12h.1m6.9 0h.1m6.9 0h.1',
  close: 'm6 6 12 12M6 18 18 6',
  download: 'M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4',
};

function Icon({ name }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"
    strokeWidth={name === 'more' ? 3 : 1.65} strokeLinecap="round" strokeLinejoin="round"><path d={glyphs[name === 'docx' ? 'docs' : name] ?? glyphs.file} /></svg>;
}

function Artwork({ file, grid }) {
  const [failed, setFailed] = useState(false);
  return <span className="drive-art" data-kind={file.kind}>
    <Icon name={file.kind} />
    {grid && file.thumbnail && !failed && <img src={file.thumbnail} alt="" loading="lazy"
      referrerPolicy="no-referrer" onError={() => setFailed(true)} />}
  </span>;
}

function FileName({ name, folder }) {
  const characters = Array.from(name);
  if (folder || characters.length <= 12) return <span className="drive-filename">{name}</span>;
  const dot = name.lastIndexOf('.');
  const suffixLength = Math.min(16, dot > 0 ? Array.from(name.slice(dot)).length + 5 : 8, characters.length - 1);
  return <span className="drive-filename">
    <span className="drive-filename-start">{characters.slice(0, -suffixLength).join('')}</span>
    <span className="drive-filename-end"><bdi>{characters.slice(-suffixLength).join('')}</bdi></span>
  </span>;
}

function sizeLabel(size, locale) {
  if (size === null) return '—';
  const exponent = Math.min(4, Math.floor(Math.log(Math.max(1, size)) / Math.log(1024)));
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: exponent ? 1 : 0 }).format(size / 1024 ** exponent)} ${['B', 'KB', 'MB', 'GB', 'TB'][exponent]}`;
}

const searchable = text => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase().replaceAll('đ', 'd');
const columns = ['name', 'size', 'modified'];

async function askDrive(payload, signal) {
  const response = await fetch('/api/drive', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal,
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? 'provider');
  return data;
}

export default function Drive() {
  const { values: { language } } = usePreferences();
  const text = driveLabels[language];
  const date = new Intl.DateTimeFormat(language, { month: 'short', day: 'numeric', year: 'numeric' });
  const fullDate = new Intl.DateTimeFormat(language, { dateStyle: 'full', timeStyle: 'short' });
  const [path, setPath] = useState([]);
  const [page, setPage] = useState({ entries: [], next: null });
  const [query, setQuery] = useState('');
  const [grid, setGrid] = useState(false);
  const [sort, setSort] = useState(unsorted);
  const [selected, setSelected] = useState([]);
  const [menu, setMenu] = useState(null);
  const [preview, setPreview] = useState(null);
  const [link, setLink] = useState(null);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(true);
  const [failure, setFailure] = useState(null);
  const pending = useRef(null);
  const popup = useRef(null);
  const menuAnchor = useRef(null);
  const selectionAnchor = useRef(null);
  const opener = useRef(null);
  const history = useRef([]);
  const listing = useRef(null);
  const previewClose = useRef(null);
  const item = path.at(-1)?.ref;
  const match = searchable(query.trim());
  const files = sortEntries(page.entries.filter(file => searchable(file.name).includes(match)), sort, language);
  const selectedCount = files.filter(file => selected.includes(file.ref)).length;

  function clearSelection() {
    selectionAnchor.current = null;
    setSelected([]);
  }

  function select(event, file, index, open = true) {
    const toggle = event.ctrlKey || event.metaKey;
    const anchor = files.findIndex(entry => entry.ref === selectionAnchor.current);
    if (event.shiftKey && anchor >= 0) {
      const range = files.slice(Math.min(anchor, index), Math.max(anchor, index) + 1).map(entry => entry.ref);
      setSelected(current => toggle ? [...new Set([...current, ...range])] : range);
    } else {
      selectionAnchor.current = file.ref;
      setSelected(current => !toggle ? [file.ref] : current.includes(file.ref)
        ? current.filter(ref => ref !== file.ref) : [...current, file.ref]);
    }
    if (open && !toggle && !event.shiftKey && (file.kind === 'folder' || event.detail === 0 || event.nativeEvent.pointerType === 'touch')) {
      activate(file, event.currentTarget);
    }
  }

  async function run(payload, receive) {
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setFailure(null);
    setLink(null);
    setNotice('');
    try {
      const result = await askDrive(payload, controller.signal);
      if (!controller.signal.aborted) await receive(result);
    } catch (error) {
      if (!controller.signal.aborted) setFailure({ code: error.message, payload, receive });
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        setBusy(false);
      }
    }
  }

  useEffect(() => {
    run({ op: 'list', item }, setPage);
    return () => {
      pending.current?.abort();
      pending.current = null;
    };
  }, [item]);

  useEffect(() => {
    if (preview) previewClose.current?.focus();
  }, [preview]);

  useEffect(() => {
    if (!menu) return;
    const el = popup.current;
    if (!el.matches(':popover-open')) el.showPopover();
    const { width, height } = el.getBoundingClientRect();
    el.style.left = `${Math.max(8, Math.min(menu.x, window.innerWidth - width - 8))}px`;
    el.style.top = `${Math.max(8, Math.min(menu.y, window.innerHeight - height - 8))}px`;
    el.querySelector('button')?.focus();
  }, [menu]);

  function closeMenu(restore = false) {
    if (popup.current?.matches(':popover-open')) popup.current.hidePopover();
    if (restore) menuAnchor.current?.focus({ preventScroll: true });
  }

  function openMenu(event, file, point = false) {
    if (!file.preview && !file.download && !file.open) return;
    event.preventDefault();
    const node = event.currentTarget;
    menuAnchor.current = node.closest('.drive-row').querySelector('.drive-more') ?? node;
    const bounds = node.getBoundingClientRect();
    if (!selected.includes(file.ref)) {
      selectionAnchor.current = file.ref;
      setSelected([file.ref]);
    }
    setMenu({ file, x: point ? event.clientX : bounds.right - 190, y: point ? event.clientY : bounds.bottom + 3 });
  }

  function move(next, remember = true) {
    if (next.at(-1)?.ref === item) return;
    if (!next.length) history.current = [];
    else if (remember) history.current.push(path);
    closeMenu();
    pending.current?.abort();
    setPage({ entries: [], next: null });
    setQuery('');
    setSort(unsorted);
    clearSelection();
    setLink(null);
    setFailure(null);
    setNotice('');
    setPreview(null);
    setBusy(true);
    setPath(next);
    if (listing.current) listing.current.scrollTop = 0;
    requestAnimationFrame(() => listing.current?.focus({ preventScroll: true }));
  }

  function goBack() {
    if (history.current.length) move(history.current.pop(), false);
    else if (path.length) move(path.slice(0, -1), false);
  }

  function closePreview() {
    pending.current?.abort();
    setPreview(null);
    setLink(null);
    setFailure(null);
    setNotice('');
    requestAnimationFrame(() => {
      if (opener.current?.node?.isConnected) opener.current.node.focus({ preventScroll: true });
      if (listing.current && opener.current) listing.current.scrollTop = opener.current.top;
    });
  }

  function show(file, node) {
    closeMenu(true);
    opener.current = { node: node?.closest('.drive-row')?.querySelector('.drive-entry') ?? node, top: listing.current?.scrollTop ?? 0 };
    run({ op: 'preview', item: file.ref }, ({ url }) => setPreview({ file, url }));
  }

  function prepareLink(file, op) {
    closeMenu(true);
    const tab = op === 'open' ? window.open('about:blank', '_blank') : null;
    if (tab) tab.opener = null;
    let opened = false;
    run({ op: op === 'copy' ? 'open' : op, item: file.ref }, async ({ url }) => {
      if (tab && !tab.closed) {
        tab.location.replace(url);
        opened = true;
        return;
      }
      if (op === 'copy') {
        try {
          await navigator.clipboard.writeText(url);
          setNotice(text.copied);
          return;
        } catch { /* Show the verified link if clipboard access is blocked. */ }
      }
      setLink({ file, url, op });
    }).finally(() => { if (!opened) tab?.close(); });
  }

  function activate(file, node) {
    if (file.kind === 'folder') move([...path, file]);
    else if (file.preview) show(file, node);
    else if (file.open) prepareLink(file, 'open');
    else if (file.download) prepareLink(file, 'download');
  }

  function keyDown(event) {
    if (event.defaultPrevented || event.target.closest('input, textarea, [contenteditable]')) return;
    if (event.key === 'Escape' && preview) {
      event.stopPropagation();
      closePreview();
    } else if (!preview && path.length && (event.key === 'Backspace' || (event.altKey && event.key === 'ArrowLeft'))) {
      event.preventDefault();
      goBack();
    }
  }

  const failureMessage = failure?.code === 'unavailable' ? text.unavailable
    : failure?.code === 'depth' ? text.depth : text.temporary;

  return <section className="drive-explorer" onKeyDown={keyDown}>
    <div className="drive-toolbar">
      <div className="drive-nav">
        <button type="button" className="drive-tool" disabled={!path.length} aria-label={text.back} title={text.back}
          onClick={goBack}><Icon name="back" /></button>
        <button type="button" className="drive-tool" disabled={!path.length} aria-label={text.up} title={text.up}
          onClick={() => move(path.slice(0, -1))}><Icon name="up" /></button>
        <nav aria-label={text.location}>
          <ol className="drive-path">
            {[{ name: text.root }, ...path].map((segment, index) => <li key={segment.ref ?? 'root'}>
              <button type="button" aria-current={index === path.length ? 'location' : undefined}
                title={segment.name} onClick={() => move(path.slice(0, index))}>{segment.name}</button>
            </li>)}
          </ol>
        </nav>
      </div>
      <div className="drive-controls">
        <label className="drive-search">
          <Icon name="search" /><input type="search" value={query} aria-label={text.search} placeholder={text.search} aria-description={text.searchScope}
            onChange={event => { clearSelection(); setQuery(event.target.value); }} />
        </label>
        <div className="drive-view-switch" role="group" aria-label={text.view}>
          <button type="button" className="drive-tool" aria-pressed={!grid} aria-label={text.list} title={text.list}
            onClick={() => { closeMenu(); setGrid(false); }}><Icon name="list" /></button>
          <button type="button" className="drive-tool" aria-pressed={grid} aria-label={text.grid} title={text.grid}
            onClick={() => { closeMenu(); setGrid(true); }}><Icon name="grid" /></button>
        </div>
      </div>
    </div>
    <div className="drive-workspace" data-preview={!!preview}>
      <div className="drive-listing" ref={listing} tabIndex={-1} aria-busy={busy}
        onClick={event => { if (!event.target.closest('button')) clearSelection(); }}>
        <div role={grid ? undefined : 'table'} aria-label={grid ? undefined : text.list}>
          {!grid && <div className="drive-columns" role="row">
            {columns.map(key => <div role="columnheader" key={key} className="drive-column"
              aria-sort={sort.key !== key ? 'none' : sort.dir === 'asc' ? 'ascending' : 'descending'}>
              <button type="button" onClick={() => setSort(current => nextSort(current, key))}>{text[key]}</button>
            </div>)}
            <span role="columnheader" className="sr-only">{text.actions}</span>
          </div>}
          <ul className="drive-list" data-grid={grid} role={grid ? undefined : 'rowgroup'}>
            {files.map((file, index) => <li className="drive-row" key={file.ref} role={grid ? undefined : 'row'} data-selected={selected.includes(file.ref)}
              onContextMenu={event => openMenu(event, file, true)}>
              <div role={grid ? undefined : 'cell'} aria-colspan={grid ? undefined : 3}>
                <button className="drive-entry" type="button" title={`${file.name} · ${text[file.kind]}`}
                  aria-label={file.name} aria-pressed={selected.includes(file.ref)}
                  onClick={event => select(event, file, index)}
                  onDoubleClick={event => {
                    if (file.kind !== 'folder' && !event.ctrlKey && !event.metaKey && !event.shiftKey) activate(file, event.currentTarget);
                  }}
                  onKeyDown={event => {
                    if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) openMenu(event, file);
                    else if (event.key === ' ') {
                      event.preventDefault();
                      select(event, file, index, false);
                    }
                  }}>
                  <span className="drive-name"><Artwork file={file} grid={grid} /><FileName name={file.name} folder={file.kind === 'folder'} /></span>
                  <span className="drive-size">{sizeLabel(file.size, language)}</span>
                  <time className="drive-date" dateTime={file.modified ?? undefined} title={file.modified ? fullDate.format(new Date(file.modified)) : undefined}>
                    {file.modified ? date.format(new Date(file.modified)) : '—'}
                  </time>
                </button>
              </div>
              <div className="drive-actions-cell" role={grid ? undefined : 'cell'}>
                {(file.preview || file.download || file.open) && <button type="button" className="drive-tool drive-more"
                  aria-label={`${text.actions}: ${file.name}`} title={text.actions}
                  onClick={event => openMenu(event, file)}><Icon name="more" /></button>}
              </div>
            </li>)}
          </ul>
        </div>
        {busy && !page.entries.length && !failure && <div className="drive-skeleton" aria-hidden="true"><i /><i /><i /></div>}
        {!busy && !failure && files.length === 0 && <p className="drive-empty">
          <Icon name="folder" />{query.trim() ? text.noMatches : text.empty}
        </p>}
        {page.next && <button type="button" className="drive-button drive-load" disabled={busy} onClick={() => run(
          { op: 'list', item, cursor: page.next },
          result => setPage(current => ({ entries: [...current.entries, ...result.entries], next: result.next })),
        )}>{text.more}</button>}
      </div>
      {preview && <aside className="drive-panel" aria-label={text.preview}>
        <div className="drive-panel-head">
          <strong title={preview.file.name}>{preview.file.name}</strong>
          {preview.file.download && <button type="button" className="drive-button" onClick={() => prepareLink(preview.file, 'download')}>{text.download}</button>}
          <button ref={previewClose} className="drive-tool" type="button" aria-label={text.close} title={text.close}
            onClick={closePreview}><Icon name="close" /></button>
        </div>
        <iframe className="drive-preview" title={`${text.preview}: ${preview.file.name}`} src={preview.url}
          allow="autoplay; fullscreen" referrerPolicy="strict-origin-when-cross-origin" />
        <p className="drive-hint">{text.previewFallback}</p>
      </aside>}
    </div>
    {failure && <div className="drive-feedback" role="alert">{failureMessage}
      {!['unavailable', 'depth'].includes(failure.code) && <button type="button" className="drive-button"
        onClick={() => run(failure.payload, failure.receive)}>{text.retry}</button>}
    </div>}
    {link && <div className={`drive-feedback${link.op === 'download' ? ' drive-download-card' : ''}`}>
      {link.op === 'download' ? <>
        <Icon name="download" />
        <span className="drive-download-name" title={link.file.name}>{link.file.name}</span>
        <a className="drive-download-action" href={link.url} target="_blank" rel="noopener noreferrer">{text.save}</a>
      </> : link.op === 'copy' ? <input type="url" readOnly value={link.url} aria-label={text.copy} onFocus={event => event.target.select()} /> :
        <a className="drive-link-pill" href={link.url} target="_blank" rel="noopener noreferrer">
          <span>{text.open}: {link.file.name}</span>
        </a>}
      <button className="drive-tool" type="button" aria-label={text.dismiss} title={text.dismiss} onClick={() => setLink(null)}><Icon name="close" /></button>
    </div>}
    <div className="drive-status" role="status">
      {busy ? text.loading : `${text.itemCount(files.length)}${selectedCount ? ` · ${text.selectedCount(selectedCount)}` : ''}`}
      {sort.key && page.next && <span>{text.sortLoaded}</span>}
      {notice && <span>{notice}</span>}
    </div>
    <div ref={popup} className="drive-context" popover="auto" role="menu" aria-label={text.actions}
      onKeyDown={event => {
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          closeMenu(true);
        } else if (['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) {
          const items = [...event.currentTarget.querySelectorAll('button')];
          const index = items.indexOf(document.activeElement);
          event.preventDefault();
          items[event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1
            : (index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
        }
      }}>
      {menu?.file.preview && <button type="button" role="menuitem" onClick={() => show(menu.file, menuAnchor.current)}>{text.preview}</button>}
      {menu?.file.download && <button type="button" role="menuitem" onClick={() => prepareLink(menu.file, 'download')}>{text.download}</button>}
      {menu?.file.open && <>
        <button type="button" role="menuitem" onClick={() => prepareLink(menu.file, 'copy')}>{text.copy}</button>
        <button type="button" role="menuitem" onClick={() => prepareLink(menu.file, 'open')}>{text.open}</button>
      </>}
    </div>
  </section>;
}
