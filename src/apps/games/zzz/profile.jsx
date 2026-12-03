import { useId, useLayoutEffect, useRef, useState } from 'react';
import { Tabs } from '../tabs';
import { discSetEffects, discSlots } from './discs';
import { StatIcon } from './stat-icon';
import './zzz-theme.css';

const sections = ['overview', 'characters'];
const splashArt = {
  1211: { width: 812, height: 800 },
  1261: { width: 426, height: 800 },
  1551: { width: 847, height: 800 },
};

function localized(item, language) {
  return (language === 'vi' && item.nameVi) || item.name;
}

function Overview({ game, profile, text, language }) {
  const title = (language === 'vi' && profile.titleVi) || profile.title;
  return <div className="zzz-overview">
    <div className="zzz-pass">
      <div className="zzz-pass-rank">
        <span>{text.interKnot}</span>
        <strong>{profile.level ?? '—'}</strong>
      </div>
      <div className="zzz-pass-body">
        <span>{text.inGameName}</span>
        <h3>{game.publicInGameName ?? (game.showNickname ? profile.displayName : game.name)}</h3>
        <p>{title || text.noTitle}</p>
        {game.showStatusMessage && profile.statusMessage && <p className="zzz-signature">{profile.statusMessage}</p>}
      </div>
    </div>
    <section className="zzz-medals">
      <h3>{text.badges}</h3>
      {profile.badges?.length ? <ul className="zzz-grid">
        {profile.badges.map(({ type, value }, index) => <li key={`${type}-${index}`}>
          <strong>{value}</strong>
          <span>{text.badgeNames[type] ?? text.unknown}</span>
        </li>)}
      </ul> : <p>{text.noBadges}</p>}
    </section>
  </div>;
}

function Stat({ stat, language, text }) {
  const value = new Intl.NumberFormat(language, {
    style: stat.percent ? 'percent' : 'decimal', maximumFractionDigits: 2,
  }).format(stat.value);
  return <div className="zzz-stat">
    <dt><StatIcon name={stat.name} /><span>{localized(stat, language)}</span></dt>
    <dd>{value}{stat.increases > 0 && <small> ({text.increases} +{stat.increases})</small>}</dd>
  </div>;
}

function DriveDiscs({ gear, language, text }) {
  const sets = discSetEffects(gear);
  return <section className="zzz-equipment">
    <h4>{text.gear}</h4>
    <div className="zzz-sets">
      <strong>{text.sets}</strong>
      {sets.length ? <ul>
        {sets.map(set => <li key={set.name}>{localized(set, language)} [{set.pieces}/4]</li>)}
      </ul> : <span>{text.noSets}</span>}
    </div>
    <ol className="zzz-grid zzz-discs">
      {discSlots.map(slot => {
        const disc = gear.find(item => item.slot === slot);
        return <li key={slot} data-empty={!disc}>
          <div className="zzz-disc-heading">
            <span className="zzz-disc-slot">{text.slot} {slot}</span>
            {disc?.rarity && <span>{text.rarity} {disc.rarity}</span>}
            {disc?.level != null && <span>{text.level} {disc.level}</span>}
          </div>
          <strong>{disc ? localized(disc, language) || text.unknown : text.emptyGear}</strong>
          {disc?.mainStat && <div className="zzz-main-stat">
            <span>{text.mainStat}</span>
            <dl><Stat stat={disc.mainStat} language={language} text={text} /></dl>
          </div>}
          {!!disc?.subStats?.length && <div className="zzz-sub-stats">
            <span>{text.subStats}</span>
            <dl>{disc.subStats.map((stat, index) => <Stat key={index} stat={stat} language={language} text={text} />)}</dl>
          </div>}
        </li>;
      })}
    </ol>
  </section>;
}

function AgentDetail({ agent, language, text, titleRef, onBack }) {
  const id = useId();
  const { weapon, gear } = agent.equipment;
  const core = agent.coreSkill;
  const art = splashArt[agent.agentId];
  return <article className="zzz-agent-detail" aria-labelledby={id}>
    <button className="zzz-back" type="button" onClick={onBack}>‹ {text.backToAgents}</button>
    <h3 id={id} ref={titleRef} tabIndex={-1}>{localized(agent, language) || text.unnamed}</h3>
    <div className="zzz-agent-meta">
      <span>{text.level} {agent.level ?? '—'}</span>
      {agent.rarity && <span>{text.rarity} {agent.rarity}</span>}
      {agent.rank != null && <span>Mindscape {agent.rank}</span>}
      {agent.promotion != null && <span>{text.promotion} {agent.promotion}</span>}
    </div>
    <div className="zzz-agent-feature" data-art={Boolean(art)}>
      {art && <div className="zzz-splash">
        <img src={`/images/zzz/${agent.agentId}.webp`} alt="" width={art.width} height={art.height} decoding="async" />
      </div>}
      <div className="zzz-grid zzz-agent-top">
      <section className="zzz-equipment">
        <h4>W-Engine</h4>
        {weapon ? <>
          <strong>{localized(weapon, language) || text.unknown}</strong>
          <dl className="zzz-metrics">
            <div><dt>{text.level}</dt><dd>{weapon.level ?? '—'}</dd></div>
            {weapon.rarity && <div><dt>{text.rarity}</dt><dd>{weapon.rarity}</dd></div>}
            {weapon.modification != null && <div><dt>{text.modification}</dt><dd>{weapon.modification}</dd></div>}
            {weapon.rank != null && <div><dt>{text.phase}</dt><dd>{weapon.rank}</dd></div>}
          </dl>
        </> : <p>{text.emptyWeapon}</p>}
      </section>
      <section className="zzz-equipment">
        <h4>{text.skills}</h4>
        <p className="zzz-core">Core Skill <strong>{core == null ? text.unknown : core ? 'ABCDEF'[core - 1] : text.locked}</strong></p>
        {!!agent.skills?.length && <dl className="zzz-metrics">
          {agent.skills.map(({ index, level }) => <div key={index}><dt>{text.skillNames[index]}</dt><dd>{level}</dd></div>)}
        </dl>}
      </section>
      </div>
    </div>
    <DriveDiscs gear={gear} language={language} text={text} />
  </article>;
}

function Agents({ characters, source, text, language }) {
  const [selection, setSelection] = useState(null);
  const titleRef = useRef(null);
  const rosterRef = useRef(null);
  const returnFocus = useRef(null);
  const agent = selection?.source === source && characters.find(item => item.id === selection.id);
  const activeId = agent?.id;

  useLayoutEffect(() => {
    if (activeId && returnFocus.current) titleRef.current?.focus();
    if (!activeId && returnFocus.current) {
      const target = returnFocus.current.isConnected
        ? returnFocus.current
        : rosterRef.current?.querySelector('button') ?? rosterRef.current?.closest('[role="tabpanel"]');
      target?.focus();
      returnFocus.current = null;
    }
  }, [activeId]);

  if (!characters.length) return <p ref={rosterRef}>{text.emptyCharacters}</p>;
  return <div className="zzz-roster">
    <ul className="zzz-grid zzz-agents" ref={rosterRef}>
      {characters.map((item, index) => {
        const name = localized(item, language) || text.unnamed;
        const art = splashArt[item.agentId];
        return <li key={item.id}>
          <button type="button" aria-current={agent?.id === item.id ? 'true' : undefined} onClick={event => {
            returnFocus.current = event.currentTarget;
            if (agent?.id === item.id) {
              titleRef.current?.focus();
              return;
            }
            setSelection({ id: item.id, source });
          }}>
            <span className="zzz-agent-portrait">
              {art ? <img src={`/images/zzz/${item.agentId}-portrait.webp`} alt="" loading="lazy" decoding="async"
                width="192" height="192" /> : <span aria-hidden="true">{name.match(/\p{L}/u)?.[0] || index + 1}</span>}
              {item.rarity && <span className="zzz-agent-rank" data-rank={item.rarity} role="img"
                aria-label={`${text.rarity} ${item.rarity}`}>{item.rarity}</span>}
            </span>
            <span className="zzz-agent-caption">
              <strong>{name}</strong>
              <span>{text.level} {item.level ?? '—'}</span>
            </span>
          </button>
        </li>;
      })}
    </ul>
    {agent && <AgentDetail agent={agent} language={language} text={text} titleRef={titleRef} onBack={() => setSelection(null)} />}
  </div>;
}

export function ZzzProfile({ game, profile, language, text }) {
  const [section, setSection] = useState('overview');
  return <Tabs label={text.sections} items={sections.map(id => ({ id, name: text[id] }))}
    selected={section} onSelect={setSection}>
    {({ id }) => id === 'characters'
      ? <Agents characters={profile.characters} source={profile.source} language={language} text={text} />
      : <Overview game={game} profile={profile} language={language} text={text} />}
  </Tabs>;
}
