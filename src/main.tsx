import './state/boot'; // must run first: migrates stored values before any state module reads them
import { render } from 'preact';
import { App } from './app';
import { VIEWS } from './state/ui';
import './styles';

// Old prototype links such as thanuwa.lk/#songs now live at /songs.
const legacy = location.hash.slice(1);
if (location.pathname === '/' && (VIEWS as readonly string[]).includes(legacy))
  history.replaceState(null, '', legacy === 'home' ? '/' : `/${legacy}`);

render(<App />, document.getElementById('app')!);
