// Film C: 25 s trailer "A bridge for families" (1080x1920 primary = Portrait, 1920x1080 = Video). Scenes: ../2026-11-18-brand-film-90s/film.tsx.
import { BridgePath, Challenge, EndCard, Parent, ReminderLoop, makeFilm } from '../2026-11-18-brand-film-90s/film';

export const SLUG = '2026-11-18-brand-trailer-25s';
const Film = makeFilm({
  loop: { head: ['Another', { t: 'reminder?', accent: true }], view: (p) => <ReminderLoop {...p} every={26} /> },
  future: { head: ['More', { t: 'ownership.', accent: true }], view: BridgePath },
  steps: { head: ['Big goals.', '\n', { t: 'Small challenges.', accent: true }], view: (p) => <Challenge {...p} short /> },
  relationship: { head: ['Less reminding.', '\n', { t: 'More growing.', accent: true }], view: (p) => <Parent {...p} adjust={false} today={false} /> },
  end: { full: () => <EndCard lines={[['Challenge together.', { t: 'Grow together.', accent: true }]]} /> },
});
export const Video = Film;
export const Portrait = Film;
