import { useEffect, useId, useState } from 'react';
import { games } from '../../shared/games.js';
import { gameLabels } from '../data/i18n';
import { usePreferences } from '../preferences';

const enabledGames = games.filter(game => game.enabled);
const sections = ['overview', 'characters', 'builds'];

function Tabs({ label, items, selected, onSelect, children }) {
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

function Roster({ characters, text }) {
  if (!characters.length) return <p>{text.emptyCharacters}</p>;
  return <ul className="games-roster">
    {characters.map((character, index) => (
      <li key={character.id}>
        <span className="games-initial" aria-hidden="true">{character.name.match(/\p{L}/u)?.[0] || index + 1}</span>
        <div>
          <strong>{character.name || text.unnamed}</strong>
          <span>{text.level} {character.level ?? '—'}{character.rank != null && ` · ${text.rank} ${character.rank}`}</span>
        </div>
        {character.rarity && <span aria-label={`${text.rarity}: ${character.rarity}`} className="games-rarity">{character.rarity}</span>}
      </li>
    ))}
  </ul>;
}

function Gear({ item, text }) {
  return (
    <div className="games-gear">
      <strong>{item.name || text.unknown}</strong>
      <span>
        {item.slot != null && `${text.slot} ${item.slot} · `}
        {text.level} {item.level ?? '—'}
        {item.rarity && ` · ${text.rarity} ${item.rarity}`}
        {item.rank != null && ` · ${text.rank} ${item.rank}`}
      </span>
    </div>
  );
}

function Builds({ characters, text }) {
  if (!characters.length) return <p>{text.emptyCharacters}</p>;
  return <div className="games-builds">
    {characters.map(character => (
      <article key={character.id}>
        <h3>{character.name || text.unnamed}</h3>
        <div className="games-build-columns">
          <section>
            <h4>{text.weapon}</h4>
            {character.equipment.weapon ? <Gear item={character.equipment.weapon} text={text} /> : <p>{text.emptyWeapon}</p>}
          </section>
          <section>
            <h4>{text.gear}</h4>
            {character.equipment.gear.length ? (
              <ul>{character.equipment.gear.map((item, index) => <li key={index}><Gear item={item} text={text} /></li>)}</ul>
            ) : <p>{text.emptyGear}</p>}
          </section>
        </div>
        {character.stats && <section><h4>{text.stats}</h4><dl className="games-facts">
          {Object.entries(character.stats).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl></section>}
      </article>
    ))}
  </div>;
}

function GamePanel({ game, language, text }) {
  const [section, setSection] = useState('overview');
  const [result, setResult] = useState(null);
  const profile = { ...game.manualProfile, ...result };
  const date = profile.updatedAt && new Date(profile.updatedAt);
  const hasDate = date && Number.isFinite(date.getTime());

  useEffect(() => {
    const controller = new AbortController();
    async function refresh() {
      try {
        const response = await fetch(`/api/games/${encodeURIComponent(game.id)}`, { signal: controller.signal });
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (data?.source !== 'api' || data.gameId !== game.id || !Array.isArray(data.characters)) throw new Error();
        if (!controller.signal.aborted) setResult(data);
      } catch {
        if (!controller.signal.aborted) setResult(false);
      }
    }
    refresh();
    return () => controller.abort();
  }, [game.id]);

  return (
    <div className="games-profile" style={{ '--game-accent': game.accent }}>
      <header className="games-heading">
        <div>
          <h2>{game.name}</h2>
          <p>{text[profile.source]} <span aria-hidden="true">/</span> {hasDate ? <>
            {text.updated} <time dateTime={date.toISOString()}>{new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeStyle: 'short' }).format(date)}</time>
          </> : text.noDate}</p>
        </div>
        <span className="games-badge" aria-hidden="true">{game.badge}</span>
      </header>
      <p className={result ? 'sr-only' : 'games-source-note'} role="status">
        {result === null ? text.check : result === false ? text.fallback : text.api}
      </p>
      <Tabs label={text.sections} items={sections.map(id => ({ id, name: text[id] }))}
        selected={section} onSelect={setSection}>
        {({ id }) => {
          if (id === 'characters') return <Roster characters={profile.characters} text={text} />;
          if (id === 'builds') return <Builds characters={profile.characters} text={text} />;
          return <dl className="games-facts">
            <div><dt>{text.profile}</dt><dd>{profile.displayName}</dd></div>
            <div><dt>{text.level}</dt><dd>{profile.level ?? '—'}</dd></div>
            <div><dt>{text.characters}</dt><dd>{profile.characters.length}</dd></div>
            {profile.server && <div><dt>{text.server}</dt><dd>{profile.server}</dd></div>}
          </dl>;
        }}
      </Tabs>
    </div>
  );
}

export default function Games() {
  const { values: { language } } = usePreferences();
  const text = gameLabels[language];
  const [selected, setSelected] = useState(enabledGames[0]?.id);
  return <div className="games-app">
    {enabledGames.length ? (
      <Tabs label={text.games} items={enabledGames} selected={selected} onSelect={setSelected}>
        {game => <GamePanel game={game} language={language} text={text} />}
      </Tabs>
    ) : <p>{text.emptyGames}</p>}
    <footer>{text.disclaimer}</footer>
  </div>;
}
