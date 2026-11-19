// Film A: 90 s brand film "Less reminding. More growing." (1920x1080 primary, 1080x1920 recomposed). Scenes: ./film.tsx.
import { EndCard, BridgePath, Challenge, GoalToPath, Parent, Planner, ReminderLoop, Rewards, Together, Vision, makeFilm } from './film';

export const SLUG = '2026-11-18-brand-film-90s';
const Film = makeFilm({
  loop: { size: 66, head: ['After school is where', '\n', { t: 'families struggle most.', accent: true }], sub: 'Vantee helps kids follow through on everyday challenges.', view: ReminderLoop },
  bridge: { head: ['Less reminding.', '\n', { t: 'More growing.', accent: true }], view: BridgePath },
  goals: { kicker: 'YOUR FAMILY AI COACH', head: ['Big goals.', '\n', { t: 'Small steps.', accent: true }], view: GoalToPath },
  vision: { kicker: 'OUR VISION', size: 78, head: ['Human expertise.', '\n', { t: 'AI follow-through.', accent: true }], view: Vision },
  plan: { head: ['My day.', '\n', { t: 'My plan.', accent: true }], sub: 'Kids see their steps, their free time, and say "Looks good."', view: Planner },
  challenge: { head: ['Try. Learn.', '\n', { t: 'Keep going.', accent: true }], sub: 'Step-by-step help. The thinking stays theirs.', view: Challenge },
  parent: { size: 80, head: ['Kids act.', '\n', { t: 'Parents encourage.', accent: true }], view: Parent },
  rewards: { head: ['Rewards that', { t: 'motivate.', accent: true }], sub: 'Parents set the rules. Gems add time within the daily limit, not beyond it.', view: Rewards },
  together: { head: ['Better', { t: 'together.', accent: true }], sub: 'Share one challenge with a sibling or a friend.', view: Together },
  end: { full: () => <EndCard lines={[['Less reminding.', '\n', { t: 'More growing.', accent: true }], ['Challenge together. Grow together.']]} /> },
});
export const Video = Film;
export const Portrait = Film;
