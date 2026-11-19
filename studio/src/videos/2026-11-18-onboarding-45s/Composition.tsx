// Film B: 45 s onboarding "From goal to action" (1080x1920 primary = Portrait, 1920x1080 = Video). Scenes: ../2026-11-18-brand-film-90s/film.tsx.
import { BridgePath, Challenge, EndCard, GoalToPath, Parent, Planner, ReminderLoop, Rewards, makeFilm } from '../2026-11-18-brand-film-90s/film';

export const SLUG = '2026-11-18-onboarding-45s';
const Film = makeFilm({
  loop: { head: ['Another', { t: 'reminder?', accent: true }], view: (p) => <ReminderLoop {...p} every={22} /> },
  meet: { head: ['Your family', { t: 'AI coach', accent: true }], view: BridgePath },
  goals: { head: ['Big goals.', '\n', { t: 'Small challenges.', accent: true }], view: GoalToPath },
  plan: { head: ['My day.', '\n', { t: 'My plan.', accent: true }], view: Planner },
  challenge: { head: ['Take action.', '\n', { t: 'Keep going.', accent: true }], view: (p) => <Challenge {...p} short /> },
  parent: { head: ['Parents', { t: 'encourage.', accent: true }], view: (p) => <Parent {...p} adjust={false} /> },
  rewards: { head: ['Little wins', '\n', { t: 'add up.', accent: true }], view: (p) => <Rewards {...p} screen={false} /> },
  end: { full: () => <EndCard lines={[['Challenge together.', { t: 'Grow together.', accent: true }]]} /> },
});
export const Video = Film;
export const Portrait = Film;
