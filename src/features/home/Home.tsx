import { href } from '../../base';
import { LESSON_COUNT } from '../../content/levels';
import { allSongs } from '../../data/library';
import { t, tx } from '../../i18n';
import { addXP, currentLevel, done, logMinutes, profile, streak, todayPlan, xp } from '../../state/progress';
import { today } from '../../state/dates';
import { learnLevel } from '../../state/ui';
import { Mascot } from '../../ui/Sym';
import { confetti, toast } from '../../ui/feedback';
import { Ring } from '../../ui/Ring';
import { SongCard } from '../songs/SongCard';

const PLAN_MINUTES: Record<number, number[]> = { 10: [2, 3, 2, 3], 20: [3, 5, 5, 7], 30: [5, 7, 8, 10] };

function ContinueCard() {
  const d = done.value;
  const lv = currentLevel();
  const next = lv.lessons.find((l) => !d.has(l.id)) ?? lv.lessons[0]!;
  const count = lv.lessons.filter((l) => d.has(l.id)).length;
  return (
    <div class="card rv" id="contCard">
      <div class="mu sm">{t('home.continue', { n: lv.n })}</div>
      <div class="cont" style="margin-top:8px">
        <Ring p={count / lv.lessons.length} />
        <div>
          <h3 style="margin:0 0 4px">{tx(`levels.${lv.n}.title`)}</h3>
          <div class="mu">{t('home.next', { lesson: tx(`lessons.${next.id}.title`) })}</div>
          <a class="btn p s" href={href('/learn')} style="margin-top:10px" onClick={() => (learnLevel.value = lv.n)}>
            {t('home.continueBtn')}
          </a>
        </div>
      </div>
      <div class="stats">
        <div class="stat">
          <b>{streak()}</b>
          <span>{t('home.statStreak')}</span>
        </div>
        <div class="stat">
          <b>{xp.value}</b>
          <span>{t('home.statXp')}</span>
        </div>
        <div class="stat">
          <b>
            {d.size}/{LESSON_COUNT}
          </b>
          <span>{t('home.statLessons')}</span>
        </div>
      </div>
    </div>
  );
}

function PlanCard() {
  const mins = profile.value?.mins ?? 20;
  const M = PLAN_MINUTES[mins] ?? PLAN_MINUTES[20]!;
  const tp = todayPlan.value;
  const dn = tp.d === today() ? (tp.done ?? []) : [];
  const lv = currentLevel();
  const next = lv.lessons.find((l) => !done.value.has(l.id)) ?? lv.lessons[0]!;
  const toggle = (i: number, checked: boolean) => {
    let list = [...dn];
    if (checked) {
      list.push(i);
      addXP(5, 'plan');
    } else list = list.filter((x) => x !== i);
    todayPlan.value = { d: today(), done: list };
    if (list.length === 4 && checked) {
      logMinutes(profile.value?.mins || 20);
      toast(t('home.planDone'));
      confetti();
    }
  };
  return (
    <div class="card rv plan" id="planCard">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <h3 style="margin:0">{t('home.planTitle', { n: M.reduce((a, b) => a + b) })}</h3>
        <span class="chip a">{dn.length}/4</span>
      </div>
      {[0, 1, 2, 3].map((i) => (
        <label key={i} class={dn.includes(i) ? 'dn' : ''}>
          <input
            type="checkbox"
            data-p={i}
            checked={dn.includes(i)}
            onChange={(e) => toggle(i, (e.currentTarget as HTMLInputElement).checked)}
          />
          <b>{t('home.planMin', { n: M[i]! })}</b>
          <span>
            <strong>{tx(`home.plan.${i}.title`)}</strong> ·{' '}
            {tx(`home.plan.${i}.text`, { lesson: tx(`lessons.${next.id}.title`), task: tx(`lessons.${next.id}.task`) })}
          </span>
        </label>
      ))}
    </div>
  );
}

function PopularRail() {
  const goal = profile.value?.goal;
  const pick = allSongs.value
    .filter((s) => (goal === 'si' ? s.lang === 'si' : goal === 'en' ? s.lang === 'en' : true))
    .sort((a, b) => (b.pop || 0) - (a.pop || 0))
    .slice(0, 10);
  return (
    <div class="rail" id="homeRail">
      {pick.map((s) => (
        <SongCard key={s.id} song={s} />
      ))}
    </div>
  );
}

const STEPS = [
  { path: '/tuning', id: 'hsTune' },
  { path: '/learn', id: 'hsLearn' },
  { path: '/songs/four-little-chords', id: 'hsSong' },
] as const;

function StartPath() {
  return (
    <div class="startpath" id="startPath">
      {STEPS.map((st, i) => (
        <a
          key={st.id}
          id={st.id}
          class="card step"
          href={href(st.path)}
          onClick={() => i === 1 && (learnLevel.value = 0)}
        >
          <span class="num">{i + 1}</span>
          <b>{tx(`home.steps.${i}.title`)}</b>
          <span class="mu sm">{tx(`home.steps.${i}.text`)}</span>
          <span class="go">{tx(`home.steps.${i}.cta`)} →</span>
        </a>
      ))}
    </div>
  );
}

export function Home() {
  return (
    <section class="view on" id="v-home">
      <div class="hero">
        <div class="wrap">
          <div>
            <span class="sticker">{t('home.sticker')}</span>
            <h1>
              {t('home.titleA')}
              <span class="hl">{t('home.titleHl')}</span>
              {t('home.titleB')}
            </h1>
            <p class="lead">{t('home.lead')}</p>
            <div class="cta">
              <a class="btn p" href={href('/learn')} id="ctaStart" onClick={() => (learnLevel.value = 0)}>
                {t('home.ctaStart')}
              </a>
              <a class="btn" href={href('/tuning')} id="ctaTune">
                {t('home.ctaTune')}
              </a>
            </div>
          </div>
          <div class="scene" aria-hidden="true">
            <Mascot class="m" />
          </div>
        </div>
      </div>

      <div class="wrap">
        <div class="rowh">
          <h2>{t('home.startTitle')}</h2>
        </div>
        <p class="mu" style="margin-top:-8px">
          {t('home.startLead')}
        </p>
        <StartPath />

        <div class="rowh">
          <h2>{t('home.progressTitle')}</h2>
        </div>
        <div class="dash">
          <ContinueCard />
          <PlanCard />
        </div>

        <div class="rowh">
          <h2>{t('home.popular')}</h2>
          <a href={href('/songs')}>{t('home.allSongs')}</a>
        </div>
        <PopularRail />

        <h2 style="margin-top:40px">{t('home.whyTitle')}</h2>
        <div class="why">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} class="card">
              <b>{tx(`home.why.${i}.big`)}</b>
              {tx(`home.why.${i}.text`)}
            </div>
          ))}
        </div>
        <div style="height:40px" />
      </div>
    </section>
  );
}
