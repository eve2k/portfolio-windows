import { useState } from 'react';
export function Calendar({ locale, now, text, children }) {
  const [month, setMonth] = useState(() => new Date(now.getFullYear(), now.getMonth(), 1));
  const first = (month.getDay() + 6) % 7;
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  return <div className="calendar-panel">
    <header>
      <button aria-label={text.previous} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}>‹</button>
      <h2 aria-live="polite">{new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(month)}</h2>
      <button aria-label={text.next} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>›</button>
    </header>
    <div className="calendar-grid">
      {Array.from({ length: 7 }, (_, index) => <strong key={'day' + index}>{new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(new Date(2024, 0, 1 + index))}</strong>)}
      {Array.from({ length: first }, (_, index) => <span key={'blank' + index} />)}
      {Array.from({ length: days }, (_, index) => {
        const date = new Date(month.getFullYear(), month.getMonth(), index + 1);
        const today = date.toDateString() === now.toDateString();
        return <time key={index} dateTime={date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(index + 1).padStart(2, '0')} aria-current={today ? 'date' : undefined}>{index + 1}</time>;
      })}
    </div>
    {children}
  </div>;
}
