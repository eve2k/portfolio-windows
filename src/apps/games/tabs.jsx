import { useId } from 'react';

export function Tabs({ label, items, selected, onSelect, children }) {
  const id = useId();

  function moveFocus(event) {
    const current = items.findIndex(item => item.id === selected);
    let next;
    if (event.key === 'ArrowLeft') next = (current + items.length - 1) % items.length;
    if (event.key === 'ArrowRight') next = (current + 1) % items.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = items.length - 1;
    if (next === undefined) return;
    event.preventDefault();
    event.currentTarget.querySelectorAll('[role="tab"]')[next].focus();
    onSelect(items[next].id);
  }

  return <>
    <div className="games-tabs" role="tablist" aria-label={label} onKeyDown={moveFocus}>
      {items.map(item => (
        <button key={item.id} type="button" role="tab" id={`${id}-${item.id}-tab`}
          aria-selected={item.id === selected} aria-controls={`${id}-${item.id}-panel`}
          tabIndex={item.id === selected ? 0 : -1} onClick={() => onSelect(item.id)}>
          {item.name}
        </button>
      ))}
    </div>
    {items.map(item => (
      <section key={item.id} role="tabpanel" id={`${id}-${item.id}-panel`}
        aria-labelledby={`${id}-${item.id}-tab`} tabIndex={0} hidden={item.id !== selected}>
        {item.id === selected && children(item)}
      </section>
    ))}
  </>;
}
