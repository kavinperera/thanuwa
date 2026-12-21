import { useEffect, useRef, useState } from 'preact/hooks';
import { now, pluck } from '../../audio/engine';
import { t, tx } from '../../i18n';
import { OPEN_STRINGS } from '../../theory/notes';
import { Icon64 } from '../../ui/Sym';

const NAMES = ['E', 'A', 'D', 'G', 'B', 'e'];

/** Reference-tone tuner. (Phase 5 adds the microphone tuner; this stays as the fallback.) */
export function Tuner() {
  const [on, setOn] = useState(-1);
  const [ring, setRing] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  const stop = () => clearInterval(timer.current);
  useEffect(() => stop, []);
  const play = (i: number) => {
    stop();
    setOn(i);
    const m = OPEN_STRINGS[i]!;
    pluck(m, now() + 0.01, 0.5);
    if (ring) timer.current = setInterval(() => pluck(m, now() + 0.01, 0.5), 2000);
  };
  return (
    <div class="card" id="tTuner">
      <h3>
        <Icon64 id="ic-tuner" aria-hidden="true" />
        {t('practice.tuner')}
      </h3>
      <p class="mu sm">{t('practice.tunerLead')}</p>
      <div class="tun" id="tunBtns">
        {NAMES.map((n, i) => (
          <button key={n} data-i={i} class={on === i ? 'on' : ''} aria-pressed={on === i} onClick={() => play(i)}>
            {n}
            <small>{tx(`practice.strings.${i}`)}</small>
          </button>
        ))}
      </div>
      <label class="row sm">
        <input
          type="checkbox"
          id="tunLoop"
          style="min-height:0;width:22px;height:22px;accent-color:var(--a);box-shadow:none"
          checked={ring}
          onChange={(e) => {
            const v = (e.currentTarget as HTMLInputElement).checked;
            setRing(v);
            if (!v) stop();
          }}
        />{' '}
        {t('practice.ring')}
      </label>
    </div>
  );
}
