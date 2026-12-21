import { t } from '../../i18n';
import { Icon64 } from '../../ui/Sym';
import { Band } from '../shell/Band';
import { CapoFinder } from './CapoFinder';
import { Changes } from './Changes';
import { EarTrainer } from './EarTrainer';
import { FretQuiz } from './FretQuiz';
import { Metronome } from './Metronome';
import { PracticeLog } from './PracticeLog';
import { StrumTrainer } from './StrumTrainer';
import { Tuner } from './Tuner';

export function Practice() {
  return (
    <section class="view on" id="v-practice">
      <Band
        colour="var(--sky)"
        title={t('practice.title')}
        lead={<p>{t('practice.lead')}</p>}
        art={<Icon64 id="ic-metro" class="art bob" aria-hidden="true" />}
      />
      <div class="wrap">
        <div class="tgrid">
          <Tuner />
          <Metronome />
          <StrumTrainer />
          <Changes />
          <EarTrainer />
          <FretQuiz />
          <CapoFinder />
          <PracticeLog />
        </div>
      </div>
    </section>
  );
}
