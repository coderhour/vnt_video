// YouTube Short for the AMC 8 "why Vantee" video (1080x1920, ~32 s): grind hook -> skill check -> help on every question
// -> Teach Vantee -> parent cheer -> comment question + skill-check pill. Scenes: ../../2026-11-18-brand-film-90s/film.tsx.
import { Mascot, Parent, Screen, type Seg, makeFilm } from '../../2026-11-18-brand-film-90s/film';

export const SLUG = '2026-11-19-amc8-why-vantee';
const X = (n: string) => `${SLUG}/tex/${n}.jpg`;
const two = (a: string, b: string): Seg[] => [a, '\n', { t: b, accent: true }];
export const Short = makeFilm({
  hook: { size: 92, head: two('Just grinding', 'AMC 8 problems?'), view: () => <Screen src={X('review')} texW={1854} crop={[60, 440, 1734, 1100]} width={940} /> },
  check: { size: 92, head: two('Find out', 'first.'), view: () => <Screen src="skill-report.jpg" crop={[1080, 1560, 1680, 1000]} to={[1080, 2440, 1680, 1000]} panFrom={50} panLen={70} width={940} /> },
  help: { size: 92, head: two('Help on', 'every question.'), view: () => <Screen src={X('after-steps')} texW={1854} crop={[60, 2380, 1734, 880]} width={940} hl={[{ rect: [930, 2480, 860, 760], at: 30 }]} /> },
  teach: { size: 92, head: two('Then teach it', 'back to Vantee.'), view: () => <Screen src={X('teach')} texW={1854} crop={[0, 800, 1854, 946]} width={940} hl={[{ rect: [30, 1400, 1794, 150], at: 40 }]} /> },
  parent: { size: 92, head: two('Parents', 'send a cheer.'), view: (p) => <Parent {...p} adjust={false} today={false} /> },
  end: { size: 84, head: two('Hardest AMC 8', 'topic for your kid?'), view: () => <Mascot start={0} size={340} style={{ marginBottom: 260 }} /> },
}, true, 'Free skill check: vantee.ai/math-coach');
