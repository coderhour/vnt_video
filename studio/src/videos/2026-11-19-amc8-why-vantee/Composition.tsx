// "Don't just grind AMC 8 problems": why Vantee is different from usual contest prep (~2 min, 1920x1080).
// Scene system: ../2026-11-18-brand-film-90s/film.tsx. Claims + sources: videos/<slug>/asset-audit.md.
// tex/*.jpg = real 2x captures of the vnt dev demos (/demo/quiz_question_report on 3 AMC 8 geometry questions, new review
// UI of 2026-11-19 with the 3-step help path; parent.jpg = parent viewer, the only one that sees times), 1854 px wide (milestone 2470); booth captures (skill check report, path, parent) via bare names.
import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame } from 'remotion';
import { NUNITO } from '../../lib/fonts';
import type { Scene } from '../../lib/Explainer';
import { EASE, mix, ramp, softShadow } from '../2026-11-06-vantee-intro/polish';
import { BALOO, EndCard, Parent, Screen, Swap, T, Words, atL, makeFilm, outBefore, useV, type Seg } from '../2026-11-18-brand-film-90s/film';

export const SLUG = '2026-11-19-amc8-why-vantee';
export const X = (n: string) => `${SLUG}/tex/${n}.jpg`; // own captures, texW 1854
export const W = 1854;
type VP = { s: Scene };
const two = (a: string, b: string): Seg[] => [a, '\n', { t: b, accent: true }];

// ---------------------------------------------------------------- hook: a growing pile of problems, answer key, then they fade
const Q = ['Problem 1', 'Problem 2', 'Problem 3', 'Problem 47', 'Problem 112', 'Problem 380', 'Problem 1,204'];
const Pile: React.FC<VP> = ({ s }) => {
  const fr = useCurrentFrame();
  const { v } = useV();
  const fade = ramp(fr, atL(s, 1, 0.55), 40, EASE.smooth); // "...no one notices when they quietly stop"
  const w = v ? 640 : 520;
  return (
    <div style={{ position: 'relative', width: w + 120, height: v ? 760 : 640 }}>
      {Q.map((t, i) => {
        const p = ramp(fr, 6 + i * 9, 20, EASE.overshoot);
        const rot = ((i * 37) % 11) - 5;
        const done = i < 3;
        return (
          <div key={i} style={{ position: 'absolute', left: 40 + ((i * 53) % 90), top: 30 + i * (v ? 88 : 72), width: w, padding: '22px 28px', background: '#fff', borderRadius: 22,
            boxShadow: softShadow(20, { color: '#05472f', strength: 0.7 }), opacity: Math.min(1, p) * mix(1, i < 3 ? 0.9 : 0.35, fade),
            transform: `translateY(${(1 - p) * -80}px) rotate(${rot}deg)`, filter: fade > 0.01 && i >= 3 ? `grayscale(${fade})` : undefined, display: 'flex', alignItems: 'center', gap: 18 }}>
            <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: v ? 40 : 34, color: T.ink, flex: 1 }}>{t}</div>
            <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: v ? 30 : 26, color: done ? T.g500 : '#b8bccb' }}>{done ? 'Answer: C ✓' : '(A) (B) (C) (D) (E)'}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- the difference: usual prep vs Vantee, row by row
const ROWS: [string, string][] = [
  ['Same problems for everyone', 'Starts with a skill check'],
  ['An answer key', 'Help until it makes sense'],
  ['Practice when you remember', 'A path of small steps, at their level'],
  ['No one sees the effort', 'Parents see progress and cheer'],
];
const Compare: React.FC<VP> = ({ s }) => {
  const fr = useCurrentFrame();
  const { v } = useV();
  const right = atL(s, 0, 0.62); // "...Vantee starts with your child"
  const col = (head: string, items: string[], good: boolean, at: number) => {
    const hp = ramp(fr, at, 20, EASE.out);
    return (
      <div style={{ flex: 1, background: good ? '#fff' : 'rgba(255,255,255,0.6)', borderRadius: 30, padding: v ? '34px 36px' : '36px 40px', opacity: hp, transform: `translateY(${(1 - hp) * 40}px)`,
        boxShadow: good ? `0 0 0 4px ${T.g500}, ${softShadow(30, { color: '#05472f' })}` : '0 0 0 2px rgba(25,25,54,0.08)' }}>
        <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: v ? 50 : 46, color: good ? T.g800 : T.sub, marginBottom: 18 }}>{head}</div>
        {items.map((t, i) => {
          const p = ramp(fr, at + 10 + i * 8, 18, EASE.out);
          return (
            <div key={i} style={{ display: 'flex', gap: 16, alignItems: 'center', fontFamily: NUNITO, fontWeight: 800, fontSize: v ? 34 : 31, color: good ? T.ink : T.sub, padding: '13px 0', opacity: p, transform: `translateX(${(1 - p) * 30}px)` }}>
              <span style={{ fontSize: v ? 34 : 30, color: good ? T.g500 : '#c4c7d4' }}>{good ? '✓' : '–'}</span>{t}
            </div>
          );
        })}
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', padding: v ? '200px 60px' : '0 120px' }}>
      <Words segs={two('Usual prep vs.', 'Vantee')} start={4} size={v ? 92 : 80} align="center" />
      <div style={{ display: 'flex', flexDirection: v ? 'column' : 'row', gap: 40, marginTop: 50, width: '100%' }}>
        {col('Usual prep', ROWS.map((r) => r[0]), false, 10)}
        {col('Vantee', ROWS.map((r) => r[1]), true, right)}
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 1. skill check report (booth capture, 3840 wide)
export const Check: React.FC<VP> = ({ s }) => {
  const { v } = useV();
  const w = v ? 940 : 900;
  const t1 = atL(s, 1, 0);
  return (
    <Swap items={[
      { at: 0, node: <Screen src="skill-report.jpg" crop={[1080, 60, 1680, 760]} to={[1080, 380, 1680, 760]} panFrom={30} panLen={70} width={w} out={outBefore(t1)} /> },
      { at: t1, node: <Screen src="skill-report.jpg" crop={[1080, 1560, 1680, 1000]} to={[1080, 2440, 1680, 1000]} panFrom={70} panLen={60} width={w} hl={[{ rect: [1150, 1820, 1520, 120], at: 24 }, { rect: [1150, 3150, 1520, 66], at: 140 }]} /> },
    ]} />
  );
};

// ---------------------------------------------------------------- 2. the path: plan box -> "Next, let's practise Number theory" -> AMC 8 prep goal
export const Path: React.FC<VP> = ({ s }) => {
  const { v } = useV();
  const w = v ? 940 : 900;
  const t1 = atL(s, 0, 0.45), t2 = atL(s, 1, 0.1);
  return (
    <Swap items={[
      { at: 0, node: <Screen src="skill-report.jpg" crop={[1120, 2000, 1580, 440]} width={w} hl={[{ rect: [1170, 2240, 1490, 50], at: 30 }]} out={outBefore(t1)} /> },
      { at: t1, node: <Screen src="leo-practice-test-done.jpg" crop={[1140, 730, 1540, 700]} width={w} hl={[{ rect: [1180, 980, 1460, 90], at: 20 }]} out={outBefore(t2)} /> },
      { at: t2, node: <Screen src="leo-kid-path.jpg" crop={[1150, 780, 1690, 520]} width={w} hl={[{ rect: [1340, 945, 920, 60], at: 30, pill: true }]} /> },
    ]} />
  );
};

// ---------------------------------------------------------------- 3. help on every question (real review row + what each button opens)
export const Player: React.FC<{ w: number }> = ({ w }) => {
  const fr = useCurrentFrame();
  const p = ramp(fr, 0, 24, EASE.out);
  return (
    <div style={{ width: w, background: '#fff', borderRadius: 30, overflow: 'hidden', opacity: p, transform: `translateY(${(1 - p) * 50}px)`, boxShadow: softShadow(36, { color: '#05472f', strength: 0.9 }) }}>
      <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 30, color: T.ink, padding: '20px 30px', borderBottom: '1px solid #eceef3' }}>Vantee explains</div>
      <div style={{ padding: 24 }}>
        <OffthreadVideo src={staticFile(`${SLUG}/clip/explainer.mp4`)} muted style={{ width: '100%', borderRadius: 18, display: 'block' }} />
      </div>
    </div>
  );
};
const Help: React.FC<VP> = ({ s }) => {
  const { v } = useV();
  const w = v ? 900 : 860;
  const l1 = atL(s, 1, 0), e1 = atL(s, 1, 0.55), l2 = atL(s, 2, 0), g2 = atL(s, 2, 0.45), l3 = atL(s, 3, 0), t3 = atL(s, 3, 0.55);
  return (
    <Swap items={[
      { at: 0, node: <Screen src={X('review')} texW={W} crop={[60, 2280, 1734, 980]} width={w} hl={[{ rect: [930, 2490, 860, 760], at: 30 }]} out={outBefore(l1)} /> },
      { at: l1, node: <Player w={w} /> },
      { at: e1, node: <Screen src={X('explain')} texW={W} crop={[0, 0, 1854, 1650]} width={v ? w : 760} out={outBefore(l2 - e1)} /> },
      { at: l2, node: <Screen src={X('formula')} texW={W} crop={[0, 0, 1854, 1292]} width={w} out={outBefore(g2 - l2)} /> },
      { at: g2, node: <Screen src={X('lesson1')} texW={W} crop={[0, 0, 1854, 1198]} width={w} out={outBefore(l3 - g2)} /> },
      { at: l3, node: <Screen src={X('teach')} texW={W} crop={[0, 800, 1854, 946]} width={w} hl={[{ rect: [30, 1400, 1794, 150], at: 50 }]} out={outBefore(t3 - l3)} /> },
      { at: t3, node: <Screen src={X('after-teach')} texW={W} crop={[60, 2380, 1734, 1000]} width={w} hl={[{ rect: [930, 2480, 60, 60], at: 16, pill: true }, { rect: [930, 2850, 60, 60], at: 24, pill: true }, { rect: [930, 3060, 600, 250], at: 32 }]} /> },
    ]} />
  );
};

// ---------------------------------------------------------------- 4. misses come back (type only: no capture of the next-day state)
export const Tomorrow: React.FC<VP> = () => {
  const fr = useCurrentFrame();
  const { v } = useV();
  const card = (day: string, mark: string, color: string, at: number) => {
    const p = ramp(fr, at, 22, EASE.overshoot);
    return (
      <div style={{ width: v ? 400 : 330, background: '#fff', borderRadius: 28, padding: '30px 34px', opacity: Math.min(1, p), transform: `translateY(${(1 - p) * 60}px)`, boxShadow: softShadow(26, { color: '#05472f' }) }}>
        <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 28, color: T.sub }}>{day}</div>
        <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 44, color: T.ink, margin: '8px 0' }}>Question 2</div>
        <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 32, color }}>{mark}</div>
      </div>
    );
  };
  const ap = ramp(fr, 26, 30, EASE.smooth);
  return (
    <div style={{ display: 'flex', flexDirection: v ? 'column' : 'row', alignItems: 'center', gap: 30 }}>
      {card('Today', 'Not yet', '#e11d48', 4)}
      <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 70, color: T.g500, opacity: ap, transform: `${v ? 'rotate(90deg) ' : ''}translateX(${(1 - ap) * -30}px)` }}>→</div>
      {card('Tomorrow', 'Review', T.lilac, 34)}
    </div>
  );
};

// ---------------------------------------------------------------- 5. every answer on the record
export const Record: React.FC<VP> = ({ s }) => {
  const { v } = useV();
  const w = v ? 940 : 900;
  const t1 = atL(s, 1, 0), t2 = atL(s, 2, 0);
  return (
    <Swap items={[
      { at: 0, node: <Screen src={X('parent')} texW={W} crop={[60, 520, 1734, 560]} width={w} hl={[{ rect: [1620, 560, 160, 60], at: 30, pill: true }]} out={outBefore(t1)} /> },
      { at: t1, node: <Screen src="skill-report.jpg" crop={[1140, 2460, 1560, 800]} width={w} hl={[{ rect: [1160, 3150, 1520, 66], at: 30 }]} out={outBefore(t2 - t1)} /> },
      { at: t2, node: <Screen src={X('milestone')} texW={2470} crop={[0, 1150, 2470, 660]} width={w} /> },
    ]} />
  );
};

const Film = makeFilm({
  hook: { size: 96, head: two("Don't just grind", 'AMC 8 problems.'), sub: 'A question bank is not a plan.', view: Pile },
  diff: { full: Compare },
  check: { kicker: 'STEP 1', head: two('Find out', 'first.'), sub: 'A free 15-minute check that adapts as your child answers.', view: Check },
  path: { kicker: 'STEP 2', head: two('Then learn,', 'in order.'), sub: 'Weakest topic first. A quick check on each topic. A fresh mock every 4 weeks.', view: Path },
  help: { kicker: 'STEP 3', size: 84, head: two('Every question,', 'understood.'), sub: 'See how it’s done. Practise the skill. Teach it back.', view: Help },
  fixit: { head: two('Missed it?', 'It comes back.'), sub: '“You missed these before. Try them again.”', view: Tomorrow },
  record: { kicker: 'STEP 4', size: 84, head: two('Every answer', 'on the record.'), sub: 'Parents see the seconds on each question: what is hard, and what was rushed.', view: Record },
  parent: { kicker: 'STEP 5', size: 84, head: two('Someone', 'noticed.'), sub: 'Parents sign off on today and send a cheer.', view: (p) => <Parent {...p} adjust={false} /> },
  end: { full: () => <EndCard lines={[two('Not just a question bank.', 'A plan they can keep.'), ['Free AMC 8 skill check · vantee.ai/math-coach']]} /> },
});
export const Video = Film;
