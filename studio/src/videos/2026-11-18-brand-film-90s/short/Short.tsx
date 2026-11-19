// YouTube Short / Reel for the brand film (1080x1920, ~35 s): reminder hook -> kid's plan -> small steps -> help ->
// parent cheer -> gems -> comment question + "Get started free" pill (the landing's own CTA copy). Scenes: ../film.tsx.
import { Challenge, Mascot, Parent, Planner, ReminderLoop, Rewards, type Seg, makeFilm } from '../film';
import { Screen } from '../film';

export const SLUG = '2026-11-18-brand-film-90s';
const two = (a: string, b: string): Seg[] => [a, '\n', { t: b, accent: true }];
export const Short = makeFilm({
  hook: { size: 92, head: two('How many', 'reminders today?'), view: (p) => <ReminderLoop {...p} every={14} /> },
  flip: { size: 92, head: two('My day.', 'My plan.'), view: Planner },
  steps: { size: 92, head: two('Big goals.', 'Small steps.'), view: (p) => <Challenge {...p} short /> },
  help: { size: 92, head: two('Stuck?', 'Step-by-step help.'), view: () => <Screen src="leo-explain.jpg" crop={[60, 1150, 1100, 1000]} to={[60, 1500, 1100, 1000]} panFrom={30} panLen={60} width={940} /> },
  parent: { size: 92, head: two('Parents', 'send a cheer.'), view: (p) => <Parent {...p} adjust={false} today={false} /> },
  rewards: { size: 92, head: two('Wins earn', 'gems.'), view: (p) => <Rewards {...p} screen={false} /> },
  end: { size: 84, head: two('One reminder', "you'd love to stop?"), view: () => <Mascot start={0} size={340} style={{ marginBottom: 260 }} /> },
}, true);
