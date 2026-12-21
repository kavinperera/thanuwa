/** CSS selectors for each tour step. Titles and text live in i18n under tours.<name>.<i>. */
export const TOURS: Record<string, string[]> = {
  home: ['#stage', '#contCard', '#planCard', '#homeRail', '#homeWanted', '#setBtn'],
  learn: ['#lvTabs', '#lessons .les', '#lessons .chk', '#stuck'],
  songs: ['.sbar', '#sChips', '#sGrid .scard', '#openAdd'],
  player: ['#pKey', '#pPlay', '#pStrip', '#pDl'],
  add: ['#fTitle', '#fConv', '#fBody', '#fSave'],
  chords: ['#namerCard', '#cSearch', '#cTabs'],
  practice: ['#tTuner', '#tMetro', '#tStrum', '#tChanges', '#tEar', '#tLog'],
  community: ['#classCard', '#reqCard'],
};
