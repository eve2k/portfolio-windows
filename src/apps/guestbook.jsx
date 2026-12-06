import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { guestbookLimit } from '../../shared/community';
import { browserId } from '../community';
import { dictionary } from '../data/i18n';

const labels = {
  en: {
    back: 'Private notes', draft: 'Your message', publish: 'Publish publicly',
    notice: 'Anyone who visits this site can read your message. You can edit or withdraw it for 15 minutes.',
    feed: 'Public messages', edit: 'Edit', save: 'Save changes', cancel: 'Cancel', withdraw: 'Withdraw',
    withdrawConfirm: 'Withdraw this message from the guestbook?', locked: 'Read-only', mine: 'Your message',
    editLabel: 'Edit your message', loading: 'Loading guestbook…', empty: 'No public messages yet.',
    refresh: 'Refresh', older: 'Older messages', moderation: 'Moderation', token: 'Moderator token', hide: 'Hide',
    hideConfirm: 'Hide this message from the guestbook?', published: 'Message published.', updated: 'Changes saved.',
    withdrawn: 'Message withdrawn.', hidden: 'Message hidden.',
    unavailable: 'The guestbook is unavailable right now. Try again shortly.',
    invalid: 'Enter a message of 1–500 characters.', forbidden: 'You do not have permission for this action.',
    missing: 'This message is no longer public.', rate: 'You’re posting too quickly. Wait a little and try again.',
    expired: 'The 15-minute editing window has ended.',
  },
  vi: {
    back: 'Ghi chú riêng', draft: 'Lời nhắn của bạn', publish: 'Đăng công khai',
    notice: 'Ai truy cập website cũng có thể đọc lời nhắn sau khi bạn đăng. Bạn có 15 phút để sửa hoặc rút lại.',
    feed: 'Lời nhắn công khai', edit: 'Sửa', save: 'Lưu thay đổi', cancel: 'Hủy', withdraw: 'Rút lại',
    withdrawConfirm: 'Rút lời nhắn này khỏi sổ lưu bút?', locked: 'Chỉ đọc', mine: 'Của bạn',
    editLabel: 'Sửa lời nhắn của bạn', loading: 'Đang tải sổ lưu bút…', empty: 'Chưa có lời nhắn công khai.',
    refresh: 'Tải lại', older: 'Xem lời nhắn cũ hơn', moderation: 'Kiểm duyệt', token: 'Mã quản trị', hide: 'Ẩn',
    hideConfirm: 'Ẩn lời nhắn này khỏi sổ lưu bút?', published: 'Đã đăng lời nhắn.', updated: 'Đã lưu thay đổi.',
    withdrawn: 'Đã rút lời nhắn.', hidden: 'Đã ẩn lời nhắn.',
    unavailable: 'Sổ lưu bút hiện không khả dụng. Bạn có thể thử lại sau.',
    invalid: 'Nhập lời nhắn từ 1–500 ký tự.', forbidden: 'Bạn không có quyền thực hiện thao tác này.',
    missing: 'Lời nhắn này không còn công khai.', rate: 'Bạn đăng quá nhanh. Hãy đợi một lúc rồi thử lại.',
    expired: 'Đã hết 15 phút chỉnh sửa.',
  },
};

const draftKey = 'eve2k-guestbook-draft';

function readDraft() {
  try {
    const draft = JSON.parse(localStorage.getItem(draftKey));
    if (typeof draft?.text === 'string' && typeof draft.id === 'string') return draft;
  } catch { /* Start with an empty draft when storage is unavailable. */ }
  return { text: '', id: crypto.randomUUID() };
}

async function requestGuestbook({ before, signal, body, moderator } = {}) {
  const headers = { 'X-Guestbook-Author': browserId('localStorage', 'eve2k-guestbook-author') };
  if (body) headers['Content-Type'] = 'application/json';
  if (moderator) headers['X-Guestbook-Moderator'] = moderator;
  const response = await fetch('/api/guestbook' + (before ? '?before=' + encodeURIComponent(before) : ''), {
    method: body ? 'POST' : 'GET', headers, signal, body: body && JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}

export default function Guestbook({ language, onBack }) {
  const text = labels[language];
  const title = dictionary[language].guestbook;
  const [draft, setDraft] = useState(readDraft);
  const [posts, setPosts] = useState([]);
  const [next, setNext] = useState(null);
  const [busy, setBusy] = useState(true);
  const [ready, setReady] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [editing, setEditing] = useState(null);
  const [moderator, setModerator] = useState('');
  const [offset, setOffset] = useState(0);
  const [clock, setClock] = useState(Date.now);
  const backButton = useRef(null);
  const editField = useRef(null);
  const editingId = editing?.id;
  const now = clock + offset;
  const format = new Intl.DateTimeFormat(language === 'vi' ? 'vi-VN' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' });

  function updateDraft(value) {
    setDraft(value);
    try { localStorage.setItem(draftKey, JSON.stringify(value)); } catch { /* Keep the draft open in memory. */ }
  }

  function syncClock(serverNow) {
    const localNow = Date.now();
    setClock(localNow);
    setOffset(serverNow - localNow);
  }

  async function load(before, signal) {
    setBusy(true);
    setFeedback('');
    try {
      const data = await requestGuestbook({ before, signal });
      if (signal?.aborted) return;
      setPosts(current => before ? [...current, ...data.posts] : data.posts);
      setNext(data.next);
      setReady(true);
      syncClock(data.now);
    } catch {
      if (!signal?.aborted) setFeedback('unavailable');
    } finally {
      if (!signal?.aborted) setBusy(false);
    }
  }

  const loadOnOpen = useEffectEvent(signal => load(null, signal));
  useEffect(() => {
    const controller = new AbortController();
    backButton.current?.focus();
    loadOnOpen(controller.signal);
    const timer = window.setInterval(() => setClock(Date.now()), 1000);
    return () => {
      controller.abort();
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (editingId) editField.current?.focus();
  }, [editingId]);

  async function send(action, id, value) {
    setBusy(true);
    setFeedback('');
    try {
      const data = await requestGuestbook({
        body: { action, id, text: value },
        moderator: action === 'hide' ? moderator.trim() : '',
      });
      if (data.now) syncClock(data.now);
      if (action === 'publish') {
        updateDraft({ text: '', id: crypto.randomUUID() });
        setPosts(current => [data.post, ...current.filter(post => post.id !== data.post.id)]);
        setFeedback('published');
      } else {
        setPosts(current => data.post
          ? current.map(post => post.id === id ? data.post : post)
          : current.filter(post => post.id !== id));
        if (editing?.id === id) setEditing(null);
        setFeedback({ edit: 'updated', withdraw: 'withdrawn', hide: 'hidden' }[action]);
      }
    } catch (error) {
      if (error.message === 'locked' && action !== 'publish') {
        setPosts(current => current.map(post => post.id === id ? { ...post, locksAt: Math.min(post.locksAt, now) } : post));
        setFeedback('expired');
      } else {
        if (error.message === 'missing') setPosts(current => current.filter(post => post.id !== id));
        setFeedback(Object.hasOwn(text, error.message) ? error.message : 'unavailable');
      }
    } finally {
      setBusy(false);
    }
  }

  return <div className="notepad">
    <div className="notepad-toolbar guestbook-toolbar">
      <button ref={backButton} type="button" onClick={onBack}>← {text.back}</button>
      <strong>{title}</strong>
    </div>
    <section className="guestbook" aria-label={title} tabIndex={0}>
      <form className="guestbook-compose" onSubmit={event => { event.preventDefault(); send('publish', draft.id, draft.text); }}>
        <label htmlFor="guestbook-draft">{text.draft}</label>
        <textarea id="guestbook-draft" rows={3} value={draft.text} maxLength={guestbookLimit} aria-describedby="guestbook-notice"
          readOnly={busy && ready} onChange={event => updateDraft({ ...draft, text: event.target.value })} />
        <span id="guestbook-notice">{text.notice}</span>
        <div className="guestbook-actions">
          <button type="submit" className="guestbook-publish" disabled={!ready || busy || !draft.text.trim()}>{text.publish}</button>
          <span>{draft.text.length}/{guestbookLimit}</span>
        </div>
      </form>
      <p className="guestbook-feedback" role="status">{feedback ? text[feedback] : !ready && busy ? text.loading : ''}</p>
      <header className="guestbook-feed-header">
        <h2>{text.feed}</h2>
        <button type="button" disabled={busy} onClick={() => load(null)}>{text.refresh}</button>
      </header>
      {ready && posts.length === 0 && <p>{text.empty}</p>}
      <ul className="guestbook-posts">
        {posts.map(post => {
          const locked = now >= post.locksAt;
          const isEditing = editing?.id === post.id;
          return <li key={post.id}>
            <div className="guestbook-post-meta">
              <time dateTime={new Date(post.createdAt).toISOString()}>{format.format(post.createdAt)}</time>
              {post.mine && <span>{text.mine}</span>}
              {locked && <span>{text.locked}</span>}
            </div>
            {isEditing ? <form onSubmit={event => { event.preventDefault(); send('edit', post.id, editing.text); }}>
              <textarea ref={editField} rows={3} aria-label={text.editLabel} value={editing.text} maxLength={guestbookLimit}
                readOnly={locked || busy} onChange={event => setEditing({ id: post.id, text: event.target.value })} />
              <div className="guestbook-actions">
                <button type="submit" disabled={locked || busy || !editing.text.trim()}>{text.save}</button>
                <button type="button" onClick={() => setEditing(null)}>{text.cancel}</button>
              </div>
            </form> : <p className="guestbook-message">{post.text}</p>}
            <div className="guestbook-actions">
              {post.mine && !locked && !isEditing && <>
                <button type="button" disabled={busy} onClick={() => setEditing({ id: post.id, text: post.text })}>{text.edit}</button>
                <button type="button" disabled={busy} onClick={() => { if (window.confirm(text.withdrawConfirm)) send('withdraw', post.id); }}>{text.withdraw}</button>
              </>}
              {moderator.trim() && <button type="button" disabled={busy} onClick={() => { if (window.confirm(text.hideConfirm)) send('hide', post.id); }}>{text.hide}</button>}
            </div>
          </li>;
        })}
      </ul>
      {next && <button type="button" disabled={busy} onClick={() => load(next)}>{text.older}</button>}
      <details className="guestbook-moderation" onToggle={event => { if (!event.currentTarget.open) setModerator(''); }}>
        <summary>{text.moderation}</summary>
        <label>{text.token} <input type="password" autoComplete="off" value={moderator} onChange={event => setModerator(event.target.value)} /></label>
      </details>
    </section>
  </div>;
}
