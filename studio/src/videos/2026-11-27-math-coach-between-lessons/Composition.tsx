// "How Vantee's math coach works": what it does between weekly lessons that a coach can't (~1:45, 1920x1080).
// Framing: complementary, never "replace your tutor" (Vantee also serves tutors, /tutors). Contrasts are limits of time
// and reach only (one hour a week, not there at 8 p.m., can't watch every answer), never "teaches better".
// Scene system: ../2026-11-18-brand-film-90s/film.tsx. Real captures + scene views reused from ../2026-11-19-amc8-why-vantee
// (same UI as vnt HEAD on 2026-11-27). Claims + sources: videos/<slug>/asset-audit.md.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { NUNITO } from '../../lib/fonts';
import type { Scene } from '../../lib/Explainer';
import { EASE, mix, ramp, softShadow } from '../2026-11-06-vantee-intro/polish';
import { BALOO, EndCard, Parent, Screen, Swap, T, Words, atL, makeFilm, outBefore, useV, type Seg } from '../2026-11-18-brand-film-90s/film';
import { Check, Path, Player, Record, Tomorrow, W, X } from '../2026-11-19-amc8-why-vantee/Composition';

export const SLUG = '2026-11-27-math-coach-between-lessons';
type VP = { s: Scene };
const two = (a: string, b: string): Seg[] => [a, '\n', { t: b, accent: true }];

// ---------------------------------------------------------------- hook: one lesson day, six days on their own
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const LESSON = 5; // Saturday
export const Week: React.FC<VP> = ({ s }) => {
  const fr = useCurrentFrame();
  const { v } = useV();
  const alone = atL(s, 1, 0.1); // "...the other six days"
  const stuck = atL(s, 1, 0.55); // "...stuck at 8 p.m."
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${v ? 4 : 7}, 1fr)`, gap: v ? 22 : 14, width: v ? 900 : 1000 }}>
      {DAYS.map((d, i) => {
        const p = ramp(fr, 6 + i * 6, 18, EASE.overshoot);
        const on = i === LESSON;
        const dim = on ? 0 : ramp(fr, alone + (i % 5) * 3, 14, EASE.smooth);
        const q = on ? 0 : ramp(fr, stuck + i * 3, 14, EASE.overshoot);
        return (
          <div key={d} style={{ height: v ? 260 : 300, borderRadius: 24, padding: '18px 8px', background: on ? '#fff' : `rgba(255,255,255,${mix(0.95, 0.55, dim)})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-around',
            opacity: Math.min(1, p), transform: `translateY(${(1 - p) * 50}px)`, boxShadow: on ? `0 0 0 4px ${T.g500}, ${softShadow(24, { color: '#05472f' })}` : softShadow(12, { color: '#05472f', strength: 0.4 }) }}>
            <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 46, color: on ? T.g800 : T.sub }}>{d}</div>
            {on ? (
              <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 30, color: '#fff', background: T.g500, borderRadius: 14, padding: '12px 8px', textAlign: 'center', lineHeight: 1.15 }}>Lesson<br />1 hour</div>
            ) : (
              <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 31, color: '#e11d48', textAlign: 'center', lineHeight: 1.2, opacity: Math.min(1, q), transform: `scale(${mix(0.6, 1, Math.min(1, q))})` }}>8 p.m.<br />stuck?</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- the difference: a weekly lesson vs Vantee, row by row
const ROWS: [string, string][] = [
  ['Learns your child over a few lessons', 'A 15-minute skill check on day one'],
  ['Help at the next lesson', 'Help the moment they’re stuck'],
  ['Sees the problems done in class', 'Every answer recorded, to the second'],
  ['Misses can slip by', 'Every miss comes back the next day'],
  ['A progress talk now and then', 'Parents see every day'],
];
const Compare: React.FC<VP> = () => {
  const fr = useCurrentFrame();
  const { v } = useV();
  const col = (head: string, items: string[], good: boolean, at: number) => {
    const hp = ramp(fr, at, 20, EASE.out);
    return (
      <div style={{ flex: 1, background: good ? '#fff' : 'rgba(255,255,255,0.6)', borderRadius: 30, padding: v ? '30px 34px' : '32px 38px', opacity: hp, transform: `translateY(${(1 - hp) * 40}px)`,
        boxShadow: good ? `0 0 0 4px ${T.g500}, ${softShadow(30, { color: '#05472f' })}` : '0 0 0 2px rgba(25,25,54,0.08)' }}>
        <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: v ? 48 : 44, color: good ? T.g800 : T.sub, marginBottom: 12 }}>{head}</div>
        {items.map((t, i) => {
          const p = ramp(fr, at + 10 + i * 8, 18, EASE.out);
          return (
            <div key={i} style={{ display: 'flex', gap: 16, alignItems: 'center', fontFamily: NUNITO, fontWeight: 800, fontSize: v ? 32 : 29, color: good ? T.ink : T.sub, padding: '11px 0', opacity: p, transform: `translateX(${(1 - p) * 30}px)` }}>
              <span style={{ fontSize: v ? 32 : 28, color: good ? T.g500 : '#c4c7d4' }}>{good ? '✓' : '–'}</span>{t}
            </div>
          );
        })}
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', padding: v ? '200px 60px' : '0 110px' }}>
      <Words segs={two('What a weekly lesson', 'can’t do.')} start={4} size={v ? 88 : 76} align="center" />
      <div style={{ display: 'flex', flexDirection: v ? 'column' : 'row', gap: 40, marginTop: 44, width: '100%' }}>
        {col('A weekly lesson', ROWS.map((r) => r[0]), false, 10)}
        {col('Vantee math coach', ROWS.map((r) => r[1]), true, 40)}
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- help right away: review row -> video -> Explain more -> formula -> teach back -> all checked
// (no skill-lesson beat: `skill_lessons` isn't shipped, asset-audit.md)
const Help: React.FC<VP> = ({ s }) => {
  const { v } = useV();
  const w = v ? 900 : 860;
  const l1 = atL(s, 1, 0), e1 = atL(s, 1, 0.5), l2 = atL(s, 2, 0), l3 = atL(s, 3, 0), t3 = atL(s, 3, 0.55);
  return (
    <Swap items={[
      { at: 0, node: <Screen src={X('review')} texW={W} crop={[60, 2280, 1734, 980]} width={w} hl={[{ rect: [930, 2490, 860, 760], at: 30 }]} out={outBefore(l1)} /> },
      { at: l1, node: <Player w={w} /> },
      { at: e1, node: <Screen src={X('explain')} texW={W} crop={[0, 0, 1854, 1650]} width={v ? w : 760} out={outBefore(l2 - e1)} /> },
      { at: l2, node: <Screen src={X('formula')} texW={W} crop={[0, 0, 1854, 1292]} width={w} out={outBefore(l3 - l2)} /> },
      { at: l3, node: <Screen src={X('teach')} texW={W} crop={[0, 800, 1854, 946]} width={w} hl={[{ rect: [30, 1400, 1794, 150], at: 50 }]} out={outBefore(t3 - l3)} /> },
      { at: t3, node: <Screen src={X('after-teach')} texW={W} crop={[60, 2380, 1734, 1000]} width={w} hl={[{ rect: [930, 2480, 60, 60], at: 16, pill: true }, { rect: [930, 2850, 60, 60], at: 24, pill: true }, { rect: [930, 3060, 600, 250], at: 32 }]} /> },
    ]} />
  );
};

export const Video = makeFilm({
  hook: { size: 92, head: two('One hour a week', 'with a coach.'), sub: 'What happens on the other six days?', view: Week },
  diff: { full: Compare },
  check: { kicker: 'STEP 1 · DAY ONE', head: two('Find the gaps', 'first.'), sub: 'Day one, not a few lessons in: a free 15-minute check that adapts as your child answers.', view: Check },
  path: { kicker: 'STEP 2 · A PLAN', head: two('Then learn,', 'in order.'), sub: 'Weakest topic first. A quick check on each topic. A fresh mock every 4 weeks.', view: Path },
  help: { kicker: 'STEP 3 · HELP RIGHT AWAY', size: 84, head: two('Stuck at 8 p.m.?', 'Help is right there.'), sub: 'No waiting for next week’s lesson: see how it’s done, the formula behind it, then teach it back.', view: Help },
  fixit: { head: two('Missed it?', 'It comes back.'), sub: 'Nothing slips by between lessons: “You missed these before. Try them again.”', view: Tomorrow },
  record: { kicker: 'STEP 4 · EVERY ANSWER', size: 84, head: two('Every answer', 'on the record.'), sub: 'A lesson shows one hour of work. Here, parents see the seconds on every question.', view: Record },
  parent: { kicker: 'STEP 5 · EVERY DAY', size: 84, head: two('Parents see', 'every day.'), sub: 'No waiting for the next progress talk: sign off on today and send a cheer.', view: (p) => <Parent {...p} adjust={false} /> },
  end: { full: () => <EndCard lines={[two('Keep the coach you love.', 'Vantee covers the other six days.'), ['Free math skill check · vantee.ai/math-coach']]} /> },
});
