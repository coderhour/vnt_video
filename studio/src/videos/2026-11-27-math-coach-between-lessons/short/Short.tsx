// YouTube Short for "How Vantee's math coach works" (1080x1920, ~30 s): one lesson a week -> skill check on day one ->
// help at 8 p.m. -> misses come back -> parent cheer -> comment question + skill-check pill. Scenes: ../../2026-11-18-brand-film-90s/film.tsx.
import { Mascot, Parent, Screen, type Seg, makeFilm } from '../../2026-11-18-brand-film-90s/film';
import { Tomorrow } from '../../2026-11-19-amc8-why-vantee/Composition';
import { Week } from '../Composition';

export const SLUG = '2026-11-27-math-coach-between-lessons';
const X = (n: string) => `2026-11-19-amc8-why-vantee/tex/${n}.jpg`;
const two = (a: string, b: string): Seg[] => [a, '\n', { t: b, accent: true }];
export const Short = makeFilm({
  hook: { size: 92, head: two('One hour a week', 'with a coach.'), view: Week },
  check: { size: 92, head: two('Find the gaps', 'on day one.'), view: () => <Screen src="skill-report.jpg" crop={[1080, 1560, 1680, 1000]} to={[1080, 2440, 1680, 1000]} panFrom={50} panLen={70} width={940} /> },
  help: { size: 88, head: two('Stuck at 8 p.m.?', 'Help is right there.'), view: () => <Screen src={X('after-steps')} texW={1854} crop={[60, 2380, 1734, 880]} width={940} hl={[{ rect: [930, 2480, 860, 760], at: 30 }]} /> },
  fixit: { size: 92, head: two('Missed it?', 'It comes back.'), view: Tomorrow },
  parent: { size: 92, head: two('Parents see', 'every day.'), view: (p) => <Parent {...p} adjust={false} today={false} /> },
  end: { size: 84, head: two('Does your kid have', 'a math coach?'), view: () => <Mascot start={0} size={340} style={{ marginBottom: 260 }} /> },
}, true, 'Free skill check: vantee.ai/math-coach');
