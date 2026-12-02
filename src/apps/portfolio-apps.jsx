import { SettingsContent } from '../personalization';
import { labels, themes, visualThemes } from '../data/settings';
import { dictionary } from '../data/i18n';
import { wallpapers } from '../data/wallpapers';
import { usePreferences } from '../preferences';

export default function Settings(props) {
  const { values, update, storageError } = usePreferences();
  const text = labels[values.language];
  return <><div className="content-app"><h2>{text.settings}</h2><label>{dictionary[values.language].theme}<select value={values.theme} onChange={event => update('theme', event.target.value)}>{visualThemes.map(theme => <option key={theme} value={theme}>{theme[0].toUpperCase() + theme.slice(1)}</option>)}</select></label><label>{text.wallpaper}<select value={values.wallpaper} onChange={event => { update('wallpaper', event.target.value); props.onUpdate('wallpaper', { asset: null, animated: true }); }}>{wallpapers.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label><label>{text.accent}<select value={values.accent} onChange={event => update('accent', event.target.value)}>{Object.entries(themes).map(([name, color]) => <option key={name} value={color}>{name}</option>)}</select></label><label><input type="checkbox" checked={values.animations} onChange={event => update('animations', event.target.checked)} />{text.animations}</label><label>{text.language}<select value={values.language} onChange={event => update('language', event.target.value)}><option value="en">English</option><option value="vi">Tiếng Việt</option></select></label><label><input type="checkbox" checked={values.hour12} onChange={event => update('hour12', event.target.checked)} />{text.clock}</label>{storageError && <p role="status">Settings apply for this session. Browser storage is unavailable.</p>}</div><SettingsContent {...props} /></>;
}
