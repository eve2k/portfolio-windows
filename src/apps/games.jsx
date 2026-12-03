import { useEffect, useState } from 'react';
import { enabledGames } from '../data/games';
import { gameLabels } from '../data/i18n';
import { usePreferences } from '../preferences';
import { Tabs } from './games/tabs';
import { ZzzProfile } from './games/zzz/profile';

const themes = {
  zzz: { className: 'zzz-theme', Profile: ZzzProfile },
};

function GamePanel({ game, language, text }) {
  const [result, setResult] = useState({ state: 'loading' });
  const profile = { ...game.manualProfile, ...result.data };
  const date = profile.updatedAt && new Date(profile.updatedAt);
  const hasDate = date && Number.isFinite(date.getTime());
  const { Profile } = themes[game.themeId];

  useEffect(() => {
    const controller = new AbortController();
    async function refresh() {
      try {
        const response = await fetch(`/api/games/${encodeURIComponent(game.id)}`, { signal: controller.signal });
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (controller.signal.aborted) return;
        if (data?.fallback === true) {
          setResult({ state: 'fallback' });
        } else if (data?.source === 'api' && data.gameId === game.id && Array.isArray(data.characters)) {
          setResult({ state: 'live', data });
        } else {
          setResult({ state: 'error' });
        }
      } catch {
        if (!controller.signal.aborted) setResult({ state: 'error' });
      }
    }
    refresh();
    return () => controller.abort();
  }, [game.id]);

  return <div className="games-profile">
    <header className="games-masthead">
      <div>
        <p>{text.profile}</p>
        <h2>{game.name}</h2>
      </div>
      <span className="games-mark" aria-hidden="true">{game.badge}</span>
    </header>
    <div className="games-feed" role="status">
      <span className="games-source" data-state={result.state}>{text[profile.source]}</span>
      {hasDate ? <span>{text.updated} <time dateTime={date.toISOString()}>
        {new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeStyle: 'short' }).format(date)}
      </time></span> : <span>{text.noDate}</span>}
      {result.state !== 'live' && <span className="games-feed-note">{text[result.state]}</span>}
    </div>
    <Profile game={game} profile={profile} language={language} text={text} />
  </div>;
}

export default function Games() {
  const { values: { language } } = usePreferences();
  const text = gameLabels[language];
  const [selected, setSelected] = useState(enabledGames[0]?.id);
  const active = enabledGames.find(game => game.id === selected);
  if (!active) return <p>{text.emptyGames}</p>;
  const panel = game => <GamePanel key={game.id} game={game} language={language} text={text} />;
  return <div className={themes[active.themeId].className} lang={language}>
    {enabledGames.length > 1
      ? <Tabs label={text.games} items={enabledGames} selected={selected} onSelect={setSelected}>{panel}</Tabs>
      : panel(active)}
    <footer className="games-footer">{text.disclaimer}</footer>
  </div>;
}
