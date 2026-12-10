import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Pill, Text } from '../../lib/ui';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-09-amc8-practice-test-score';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const L = 330; // left edge of the stage (the watermark owns x < 300 at the bottom)
const SOFT = '0 6px 22px rgba(30,40,80,0.09)';

// The example paper: 8 right, 17 missed (same sheet in the intro, the example and the thumbnail).
const RIGHT = [1, 2, 3, 4, 6, 8, 9, 11];
const isRight = (n: number) => RIGHT.includes(n);
const GROUPS = [
  [16, 17, 18, 19, 20], // 1 didn't know the topic
  [5, 7, 12, 21], // 2 misread
  [10, 13, 14, 15], // 3 slipped
  [22, 23, 24, 25], // 4 ran out of time
];
const BCOL = [C.violet, C.amber, C.blue, '#e0489b'];
const BLAB = ["Didn't know the topic", 'Misread the question', 'Slipped on the working', 'Ran out of time'];
const BX = (i: number) => L + i * 380;

// ------------------------------------------------------------ small pieces
const Sfx: React.FC<{ src: string; frame: number; volume?: number }> = ({ src, frame, volume = 0.25 }) => (
  <Sequence from={Math.max(0, frame)} layout="none">
    <Audio src={src} volume={volume} />
  </Sequence>
);

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string; border?: string; children?: React.ReactNode; style?: React.CSSProperties }> = ({
  x, y, w, h, start, color = C.card, border, children, style,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: color, borderRadius: 24, boxShadow: SOFT, border: border ? `5px solid ${border}` : undefined, boxSizing: 'border-box', display: 'flex', alignItems: 'center', ...fadeUp(f, start), ...style }}>
      {children}
    </div>
  );
};

const Mk: React.FC<{ ok: boolean; size: number }> = ({ ok, size }) => (
  <svg width={size} height={size} viewBox="-40 -40 80 80" style={{ display: 'block' }}>
    {ok ? (
      <path d="M-24 0 L-8 18 L26 -20" stroke={C.green} strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    ) : (
      <path d="M-20 -20 L20 20 M20 -20 L-20 20" stroke={C.red} strokeWidth={13} strokeLinecap="round" />
    )}
  </svg>
);

const Strike: React.FC<{ start: number; color?: string }> = ({ start, color = C.red }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: -8, right: -8, top: '52%', height: 9, borderRadius: 5, background: color, transformOrigin: '0 50%', transform: `scaleX(${ease(f, start, 10)})` }} />;
};

const Clock: React.FC<{ x: number; y: number; size: number; crossStart: number }> = ({ x, y, size, crossStart }) => {
  const f = useCurrentFrame();
  const p = ease(f, crossStart, 12);
  return (
    <svg style={{ position: 'absolute', left: x, top: y }} width={size} height={size} viewBox="0 0 200 200">
      <circle cx={100} cy={100} r={84} fill="#fff" stroke={C.ink} strokeWidth={12} />
      <path d="M100 100 L100 46 M100 100 L140 120" stroke={C.ink} strokeWidth={12} strokeLinecap="round" />
      <path d="M32 168 L168 32" stroke={C.red} strokeWidth={18} strokeLinecap="round" strokeDasharray={200} strokeDashoffset={200 * (1 - p)} />
      <circle cx={100} cy={100} r={84} fill="none" stroke={C.red} strokeWidth={14} opacity={p} />
    </svg>
  );
};

const BucketCard: React.FC<{ i: number; y: number; h: number; start: number; dimAt?: number; glowAt?: number; count?: { n: number; start: number }; showChips?: boolean }> = ({
  i, y, h, start, dimAt, glowAt, count, showChips,
}) => {
  const f = useCurrentFrame();
  const col = BCOL[i];
  const g = glowAt !== undefined ? ease(f, glowAt, 12) : 0;
  const o = dimAt !== undefined ? fadeTo(f, dimAt, 0.4) : 1;
  const cs = count ? pop(f, count.start, 30) : 0;
  return (
    <div style={{ position: 'absolute', left: BX(i), top: y, width: 360, height: h, background: C.card, borderRadius: 24, border: `6px solid ${col}`, boxSizing: 'border-box', boxShadow: `${SOFT}${g > 0 ? `, 0 0 0 ${12 * g}px ${col}55` : ''}`, ...fadeUp(f, start), opacity: ease(f, start, 14) * o }}>
      <div style={{ position: 'absolute', left: 20, top: 16, width: 70, height: 70, borderRadius: '50%', background: col, color: '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
      <div style={{ position: 'absolute', left: 20, top: 98, right: 14, fontSize: 44, fontWeight: 900, lineHeight: 1.12, color: C.ink }}>{BLAB[i]}</div>
      {count && cs > 0 && (
        <div style={{ position: 'absolute', left: 20, top: 205, fontSize: 96, fontWeight: 900, lineHeight: 1, color: col, transform: `scale(${cs})`, transformOrigin: '0 50%' }}>{count.n}</div>
      )}
      {showChips && <div style={{ position: 'absolute', left: 20, right: 20, bottom: 14, height: 44, borderTop: `3px dashed ${col}66` }} />}
    </div>
  );
};

// ------------------------------------------------------------ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const move = ease(f, at(scene, 1, 0), 20);
  const tx = 380 * (1 - move);
  const ty = 50 * (1 - move);
  const sc = 1.35 - 0.35 * move;
  const chipStart = at(scene, 0, 0.04);
  const cardStart = at(scene, 0, 0.36);
  const gs = at(scene, 1, 0) + 22;
  const ring = ease(f, at(scene, 1, 0.62), 12);
  return (
    <>
      <div style={{ position: 'absolute', left: L, top: 150, width: 560, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${sc})` }}>
        <div style={{ width: 560, height: 300, background: C.card, borderRadius: 28, boxShadow: SOFT, boxSizing: 'border-box', padding: '22px 30px', ...fadeUp(f, cardStart) }}>
          <div style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>AMC 8 practice test</div>
          <div style={{ fontSize: 190, fontWeight: 900, lineHeight: 1.1, whiteSpace: 'nowrap', transform: `scale(${0.85 + 0.15 * pop(f, cardStart, 30)})`, transformOrigin: '0 50%' }}>
            <span style={{ color: C.red }}>8</span> <span style={{ color: C.muted }}>/</span> 25
          </div>
        </div>
        <div style={{ position: 'absolute', right: -50, top: -40, background: C.primary, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: 42, fontWeight: 900, whiteSpace: 'nowrap', transform: `rotate(4deg) scale(${pop(f, chipStart, 30)})` }}>Math class: A</div>
      </div>
      <Text x={L} y={560} w={680} size={62} weight={900} style={fadeUp(f, at(scene, 1, 0.05))}>
        Look at{' '}
        <span style={{ background: `rgba(245,159,10,${0.5 * ease(f, at(scene, 1, 0.5), 10)})`, boxShadow: `0 0 0 6px rgba(245,159,10,${0.5 * ease(f, at(scene, 1, 0.5), 10)})`, borderRadius: 6, color: C.ink }}>WHICH</span>
        <br />questions were missed
      </Text>
      {range(25).map((k) => {
        const n = k + 1;
        const r = Math.floor(k / 5);
        const c = k % 5;
        const s = gs + k * 2;
        const mk = pop(f, s + 14, 30);
        const ok = isRight(n);
        return (
          <div key={n} style={{ position: 'absolute', left: 1100 + c * 130, top: 120 + r * 136, width: 120, height: 126, boxSizing: 'border-box', background: C.card, borderRadius: 18, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', border: !ok && ring > 0 ? `5px solid rgba(239,67,67,${ring})` : '5px solid transparent', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, s, 10) }}>
            <div style={{ fontSize: 48, fontWeight: 800, color: C.ink, lineHeight: 1 }}>{n}</div>
            <div style={{ transform: `scale(${Math.min(1.1, mk)})`, marginTop: 2 }}><Mk ok={ok} size={54} /></div>
          </div>
        );
      })}
    </>
  );
};

// ------------------------------------------------------------ why
const Why: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const titleOut = fadeTo(f, at(scene, 2, 0), 0, 12);
  const topics = ['counting', 'geometry', 'algebra', 'number puzzles'];
  const s4 = at(scene, 4, 0);
  const dim = fadeTo(f, s4, 0.3);
  return (
    <>
      <div style={{ opacity: titleOut }}>
        <Pill x={1080 - 250} y={170} color={C.violet} style={{ fontSize: 60, padding: '12px 48px', ...fadeUp(f, at(scene, 0, 0.1)) }}>Hi, I'm Vantee.</Pill>
        <Text x={1080} y={330} w={1600} align="center" size={72} weight={900} style={{ whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 0, 0.5)) }}>What a low first score really means</Text>
        <Text x={1080} y={480} w={1450} align="center" size={56} weight={700} color={C.muted} style={fadeUp(f, at(scene, 1, 0.05))}>For parents · and for students taking the test</Text>
      </div>
      <div style={{ opacity: dim }}>
        <Card x={L} y={120} w={740} h={460} start={at(scene, 2, 0.1)} border={C.violet} style={{ flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', padding: '28px 36px' }}>
          <div style={{ fontSize: 66, fontWeight: 900, color: C.violet }}>School test</div>
          <div style={{ fontSize: 52, fontWeight: 800, marginTop: 12 }}>what you just learned</div>
          <div style={{ marginTop: 30, background: C.violetSoft, color: C.violet, borderRadius: 999, padding: '6px 30px', fontSize: 48, fontWeight: 900, ...fadeUp(f, at(scene, 2, 0.5), 10) }}>this chapter</div>
        </Card>
        <Card x={L + 760} y={120} w={740} h={460} start={at(scene, 3, 0.02)} border={C.primary} style={{ flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', padding: '28px 36px' }}>
          <div style={{ fontSize: 66, fontWeight: 900, color: C.primary }}>AMC 8</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 14, ...fadeUp(f, at(scene, 3, 0.2), 10) }}>
            {topics.map((t, k) => <div key={t} style={{ background: C.primarySoft, color: '#0a8f60', borderRadius: 999, padding: '2px 22px', fontSize: 44, fontWeight: 900, ...fadeUp(f, at(scene, 3, 0.18 + k * 0.05), 10) }}>{t}</div>)}
          </div>
          <div style={{ fontSize: 52, fontWeight: 900, marginTop: 14, ...fadeUp(f, at(scene, 3, 0.2), 10) }}>every topic mixed</div>
          <div style={{ display: 'flex', gap: 18, marginTop: 10 }}>
            <div style={{ background: C.red, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 48, fontWeight: 900, ...fadeUp(f, at(scene, 3, 0.5), 10) }}>no calculator</div>
            <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 48, fontWeight: 900, ...fadeUp(f, at(scene, 3, 0.75), 10) }}>40 min</div>
          </div>
        </Card>
      </div>
      <Card x={L} y={620} w={340} h={180} start={s4 + 2} style={{ justifyContent: 'center' }}>
        <div style={{ fontSize: 100, fontWeight: 900, whiteSpace: 'nowrap' }}><span style={{ color: C.red }}>8</span> <span style={{ color: C.muted }}>/</span> 25</div>
      </Card>
      <div style={{ position: 'absolute', left: L + 380, top: 660, fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', color: C.muted, ...fadeUp(f, at(scene, 4, 0.2)) }}>
        <span style={{ position: 'relative' }}>not a verdict<Strike start={at(scene, 4, 0.28)} /></span>
      </div>
      <div style={{ position: 'absolute', left: L + 800, top: 650, fontSize: 70, fontWeight: 900, color: C.primary, ...fadeUp(f, at(scene, 4, 0.5)) }}>→</div>
      <Card x={L + 920} y={605} w={580} h={200} start={at(scene, 4, 0.5)} color={C.primarySoft} border={C.primary} style={{ gap: 18, paddingLeft: 24 }}>
        <svg width={90} height={110} viewBox="0 0 90 110" style={{ flex: 'none' }}>
          <path d="M45 104 C20 70 8 56 8 38 A37 37 0 0 1 82 38 C82 56 70 70 45 104 Z" fill={C.primary} />
          <circle cx={45} cy={38} r={14} fill="#fff" />
        </svg>
        <div style={{ fontSize: 50, fontWeight: 900, lineHeight: 1.15 }}>a map of the next points</div>
      </Card>
      <Sfx src={CHIME} frame={at(scene, 4, 0.55)} volume={0.22} />
    </>
  );
};

// ------------------------------------------------------------ buckets
const Buckets: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const redo = at(scene, 5, 0);
  return (
    <>
      <Text x={L} y={118} w={1500} size={60} weight={900} style={{ whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 0, 0.1)) }}>
        Every missed question → <span style={{ color: C.primary }}>one of four buckets</span>
      </Text>
      {range(4).map((i) => (
        <BucketCard key={i} i={i} y={215} h={300} start={at(scene, i + 1, 0.05)} />
      ))}
      {range(4).map((i) => <Sfx key={i} src={TICK} frame={at(scene, i + 1, 0.05)} volume={0.2} />)}
      <Card x={L} y={565} w={740} h={240} start={redo + 4} border={C.ink}>
        <Clock x={L + 28} y={595} size={170} crossStart={at(scene, 5, 0.3)} />
        <div style={{ marginLeft: 220, fontSize: 56, fontWeight: 900, lineHeight: 1.15 }}>Redo it<br />with no clock</div>
      </Card>
      <Card x={L + 760} y={565} w={740} h={240} start={at(scene, 6, 0.05)} color="#e8faf1" border={C.green} style={{ flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', paddingLeft: 40 }}>
        <div style={{ fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 16 }}><Mk ok size={64} /> solved now</div>
        <div style={{ fontSize: 56, fontWeight: 900, color: C.red, marginTop: 8, ...fadeUp(f, at(scene, 6, 0.4)) }}>→ not the topic</div>
      </Card>
    </>
  );
};

// ------------------------------------------------------------ example
const MISSES = GROUPS.flatMap((g, gi) => g.map((n, k) => ({ n, gi, k })));
const Example: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gStart = [at(scene, 1, 0.02), at(scene, 1, 0.52), at(scene, 1, 0.7), at(scene, 2, 0.05)];
  const BY = 410;
  const cellX = (n: number) => L + (n - 1) * 60;
  const cellY = 130;
  const rightOn = at(scene, 0, 0.08);
  const missOn = at(scene, 0, 0.55);
  const bracketAt = at(scene, 3, 0.5);
  const x0 = BX(1);
  const x1 = BX(3) + 360;
  return (
    <>
      {range(25).map((k) => {
        const n = k + 1;
        const ok = isRight(n);
        const on = ok ? ease(f, rightOn + k, 8) : ease(f, missOn + k, 8);
        const bg = ok ? C.green : C.red;
        return <div key={n} style={{ position: 'absolute', left: cellX(n), top: cellY, width: 54, height: 54, borderRadius: 12, boxSizing: 'border-box', background: '#dfe3ec', ...fadeUp(f, 4 + k, 8) }}><div style={{ width: '100%', height: '100%', borderRadius: 12, background: bg, opacity: on }} /></div>;
      })}
      <Text x={L} y={205} w={600} size={56} weight={900} color={C.green} style={fadeUp(f, rightOn)}>8 right</Text>
      <Text x={L + 330} y={205} w={600} size={56} weight={900} color={C.red} style={fadeUp(f, at(scene, 0, 0.55))}>17 misses</Text>

      {MISSES.map(({ n, gi, k }) => {
        const s = gStart[gi] + k * 3;
        const p = ease(f, s, 22);
        if (p <= 0) return null;
        const sx = cellX(n);
        const tx = BX(gi) + 20 + k * 48;
        const ty = BY + 322;
        const x = sx + (tx - sx) * p;
        const y = cellY + (ty - cellY) * p - Math.sin(p * Math.PI) * 40;
        const w = 54 - 14 * p;
        return <div key={`c${n}`} style={{ position: 'absolute', left: x, top: y, width: w, height: w, borderRadius: 10, background: BCOL[gi], zIndex: 5 }} />;
      })}
      {range(4).map((i) => (
        <BucketCard key={i} i={i} y={BY} h={380} start={2} showChips glowAt={i === 0 ? at(scene, 3, 0.02) : undefined}
          dimAt={i === 0 ? undefined : undefined}
          count={{ n: GROUPS[i].length, start: gStart[i] + (GROUPS[i].length - 1) * 3 + 20 }} />
      ))}
      {range(4).map((i) => <Sfx key={i} src={TICK} frame={gStart[i] + 20} volume={0.2} />)}
      <div style={{ position: 'absolute', left: BX(3), top: 345, whiteSpace: 'nowrap', background: '#e8faf1', border: `4px solid ${C.green}`, borderRadius: 999, padding: '2px 20px', fontSize: 40, fontWeight: 900, color: '#12763c', ...fadeUp(f, at(scene, 2, 0.55)), opacity: ease(f, at(scene, 2, 0.55), 12) * fadeTo(f, at(scene, 3, 0), 0, 10) }}>right with no clock</div>
      <Pill x={BX(0) + 40} y={345} color={C.violet} style={{ fontSize: 44, ...fadeUp(f, at(scene, 3, 0.1)) }}>new learning</Pill>
      <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none' }}>
        <path d={`M ${x0 + 6} ${BY - 6} v -22 H ${x1 - 6} v 22`} fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1800} strokeDashoffset={1800 * (1 - ease(f, bracketAt, 18))} />
      </svg>
      <Text x={(x0 + x1) / 2} y={BY - 105} w={1160} align="center" size={52} weight={900} style={{ whiteSpace: 'nowrap', ...fadeUp(f, bracketAt + 10) }}>12 → habits, not new math</Text>
    </>
  );
};

// ------------------------------------------------------------ fixes
const FIXES = [
  'Learn that ONE topic + 5 practice problems',
  'Circle what it asks: area or perimeter? feet or inches?',
  'Write each step · plug the answer back in',
  'Stuck 2 min → circle, move on, come back',
];
const Fixes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={L} y={118} w={1500} size={60} weight={900} style={fadeUp(f, at(scene, 0, 0.1))}>Each bucket has its own fix</Text>
      {range(4).map((i) => {
        const s = at(scene, i + 1, 0.04);
        return (
          <Card key={i} x={L} y={215 + i * 122} w={1500} h={112} start={s} border={BCOL[i]} style={{ paddingLeft: 22, gap: 22 }}>
            <div style={{ width: 66, height: 66, flex: 'none', borderRadius: '50%', background: BCOL[i], color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
            <div style={{ width: 380, flex: 'none', fontSize: 40, fontWeight: 900, color: BCOL[i], lineHeight: 1.1 }}>{BLAB[i]}</div>
            <div style={{ fontSize: 42, fontWeight: 800, lineHeight: 1.12, textWrap: 'balance', ...fadeUp(f, s + 8, 10) }}>{FIXES[i]}</div>
          </Card>
        );
      })}
      <Card x={L} y={715} w={1500} h={110} start={at(scene, 5, 0.1)} color="#e8faf1" border={C.green} style={{ paddingLeft: 36, gap: 20 }}>
        <div style={{ fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>Wrong answer = <span style={{ color: C.green }}>0 points lost</span> → <span style={{ color: C.primary }}>never leave a blank</span></div>
      </Card>
      <Sfx src={CHIME} frame={at(scene, 5, 0.3)} volume={0.2} />
    </>
  );
};

// ------------------------------------------------------------ points
const Points: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fadePanel = fadeTo(f, at(scene, 3, 0), 0, 12);
  const s3 = at(scene, 3, 0);
  return (
    <>
      {range(25).map((k) => {
        const n = k + 1;
        const r = Math.floor(k / 5);
        const c = k % 5;
        const amber = n >= 21 ? ease(f, at(scene, 0, 0.3 + (n - 21) * 0.05), 10) * (1 - ease(f, s3, 12)) : 0;
        const green = n <= 15 ? ease(f, at(scene, 3, 0.05 + k * 0.02), 8) : 0;
        const vio = n >= 16 ? ease(f, at(scene, 3, 0.6), 14) : 0;
        const ring = n === 7 ? ease(f, at(scene, 1, 0.5), 10) : n === 24 ? ease(f, at(scene, 1, 0.82), 10) : 0;
        const glow = n === 7 ? ease(f, at(scene, 2, 0.3), 14) : 0;
        return (
          <div key={n} style={{ position: 'absolute', left: L + c * 112, top: 125 + r * 112, width: 100, height: 100, borderRadius: 18, background: '#fff', boxSizing: 'border-box', border: `5px solid ${C.line}`, boxShadow: glow > 0 ? `0 0 ${34 * glow}px ${10 * glow}px rgba(245,159,10,${0.8 * glow})` : '0 3px 10px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: C.ink, overflow: 'hidden', ...fadeUp(f, 4 + k, 8), zIndex: glow > 0 ? 3 : 1 }}>
            <div style={{ position: 'absolute', inset: 0, background: C.amber, opacity: amber * 0.9 }} />
            <div style={{ position: 'absolute', inset: 0, background: C.violetSoft, opacity: vio }} />
            <div style={{ position: 'absolute', inset: 0, background: C.primary, opacity: green }} />
            <div style={{ position: 'absolute', inset: 0, border: `7px solid ${C.blue}`, borderRadius: 14, opacity: ring }} />
            <span style={{ position: 'relative', color: green > 0.5 || amber > 0.5 ? '#fff' : C.ink }}>{n}</span>
          </div>
        );
      })}
      <div style={{ opacity: fadePanel }}>
        <Card x={1000} y={125} w={830} h={170} start={at(scene, 0, 0.1)} border={C.amber} style={{ justifyContent: 'center', gap: 24, paddingLeft: 24, paddingRight: 24 }}>
          <div style={{ background: C.amber, color: '#fff', borderRadius: 999, padding: '4px 24px', fontSize: 42, fontWeight: 900, whiteSpace: 'nowrap' }}>common tip</div>
          <div style={{ fontSize: 50, fontWeight: 900, lineHeight: 1.1 }}>drill 21–25</div>
        </Card>
        <Card x={1000} y={340} w={330} h={190} start={at(scene, 1, 0.45)} border={C.blue} style={{ flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ fontSize: 56, fontWeight: 900 }}>Q 7</div>
          <div style={{ fontSize: 68, fontWeight: 900, color: C.blue }}>1 pt</div>
        </Card>
        <Text x={1415} y={375} w={170} align="center" size={110} weight={900} color={C.muted} style={fadeUp(f, at(scene, 1, 0.7))}>=</Text>
        <Card x={1500} y={340} w={330} h={190} start={at(scene, 1, 0.78)} border={C.blue} style={{ flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ fontSize: 56, fontWeight: 900 }}>Q 24</div>
          <div style={{ fontSize: 68, fontWeight: 900, color: C.blue, width: '100%', textAlign: 'center' }}>1 pt</div>
        </Card>
        <Card x={1000} y={580} w={830} h={200} start={at(scene, 2, 0.25)} border={C.amber} color="#fff7e6" style={{ flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', paddingLeft: 30 }}>
          <div style={{ fontSize: 44, fontWeight: 800 }}>Score 8 · misread on Q 7</div>
          <div style={{ fontSize: 66, fontWeight: 900, color: '#c47a00' }}>= the cheapest point</div>
        </Card>
      </div>
      <Card x={1000} y={215} w={360} h={220} start={at(scene, 3, 0.08)} color={C.primary} style={{ flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ width: '100%', textAlign: 'center', fontSize: 84, fontWeight: 900, color: '#fff' }}>1–15</div>
        <div style={{ width: '100%', textAlign: 'center', fontSize: 46, fontWeight: 800, color: '#fff' }}>solid first</div>
      </Card>
      <svg style={{ position: 'absolute', left: 1372, top: 290, ...fadeUp(f, at(scene, 3, 0.5)) }} width={90} height={80} viewBox="0 0 90 80"><path d="M6 40 H74 M48 12 L78 40 L48 68" stroke={C.violet} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <Card x={1470} y={215} w={360} h={220} start={at(scene, 3, 0.58)} color={C.violetSoft} border={C.violet} style={{ flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ width: '100%', textAlign: 'center', fontSize: 84, fontWeight: 900, color: C.violet }}>16–25</div>
        <div style={{ width: '100%', textAlign: 'center', fontSize: 46, fontWeight: 800, color: C.violet }}>then move up</div>
      </Card>
    </>
  );
};

// ------------------------------------------------------------ asks
const Asks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cards = [
    { y: 120, h: 190, col: C.primary, q: 'Ready?', start: at(scene, 1, 0.0) },
    { y: 330, h: 250, col: C.violet, q: 'Prep class?', start: at(scene, 2, 0.0) },
    { y: 600, h: 220, col: C.amber, q: 'Practice test every day?', start: at(scene, 5, 0.0) },
  ];
  const A = (t: string, start: number, col: string, size = 46) => (
    <div style={{ fontSize: size, fontWeight: 800, lineHeight: 1.15, color: C.ink, textWrap: 'balance', ...fadeUp(f, start, 12) }}>
      <span style={{ color: col }}>→ </span>{t}
    </div>
  );
  return (
    <>
      {cards.map((c, i) => (
        <Card key={i} x={L} y={c.y} w={1500} h={c.h} start={c.start} border={c.col} style={{ paddingLeft: 30, gap: 30 }}>
          <div style={{ width: 430, flex: 'none', fontSize: 54, fontWeight: 900, color: c.col, lineHeight: 1.1 }}>{c.q}</div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {i === 0 && A('40 minutes + wants to try → yes', at(scene, 1, 0.25), c.col, 52)}
            {i === 1 && A('Lots of bucket 1 misses, many topics → a class or a study plan', at(scene, 3, 0.05), c.col, 46)}
            {i === 1 && A('Mostly misreads, slips, time → review at home', at(scene, 4, 0.05), c.col, 46)}
            {i === 2 && A('No · 1 timed paper a week', at(scene, 5, 0.4), c.col, 52)}
            {i === 2 && A('review longer than the test', at(scene, 6, 0.05), c.col, 52)}
          </div>
        </Card>
      ))}
      <Sfx src={TICK} frame={at(scene, 1, 0.0)} volume={0.2} />
      <Sfx src={TICK} frame={at(scene, 2, 0.0)} volume={0.2} />
      <Sfx src={TICK} frame={at(scene, 5, 0.0)} volume={0.2} />
    </>
  );
};

// ------------------------------------------------------------ plan
const Plan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const segCol = [C.blue, C.primary, C.primary, C.primary, C.primary, C.amber];
  const segOn = [at(scene, 1, 0.0), at(scene, 2, 0.0), at(scene, 2, 0.0), at(scene, 2, 0.0), at(scene, 2, 0.0), at(scene, 5, 0.0)];
  const Row: React.FC<{ y: number; h: number; col: string; label: string; start: number; lines: { t: string; start: number }[] }> = ({ y, h, col, label, start, lines }) => (
    <Card x={L} y={y} w={1500} h={h} start={start} border={col} style={{ paddingLeft: 22, gap: 24 }}>
      <div style={{ width: 250, flex: 'none', textAlign: 'center', background: col, color: '#fff', borderRadius: 999, padding: '6px 0', fontSize: 42, fontWeight: 900, whiteSpace: 'nowrap' }}>{label}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {lines.map((l, k) => <div key={k} style={{ fontSize: 44, fontWeight: 800, lineHeight: 1.15, whiteSpace: 'nowrap', ...fadeUp(f, l.start, 12) }}>{l.t}</div>)}
      </div>
    </Card>
  );
  return (
    <>
      {range(6).map((i) => (
        <div key={i} style={{ position: 'absolute', left: L + i * 250, top: 125, width: 240, height: 80, borderRadius: 18, background: '#cfd4df', boxSizing: 'border-box', overflow: 'hidden', ...fadeUp(f, at(scene, 0, 0.1 + i * 0.07), 10) }}>
          <div style={{ position: 'absolute', inset: 0, background: segCol[i], opacity: ease(f, segOn[i], 12) }} />
          <div style={{ position: 'relative', fontSize: 42, fontWeight: 900, color: '#fff', textAlign: 'center', lineHeight: '80px' }}>Week {i + 1}</div>
        </div>
      ))}
      <div style={{ position: 'absolute', left: L + 750 - 175, top: 218, width: 350, textAlign: 'center', border: `4px dashed ${C.amber}`, borderRadius: 999, boxSizing: 'border-box', padding: '0 12px', fontSize: 38, fontWeight: 900, color: '#b87300', whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 4, 0.1)) }}>a few days off</div>
      <div style={{ position: 'absolute', left: L + 1500 - 620, top: 216, width: 620, textAlign: 'right', fontSize: 44, fontWeight: 900, color: C.red, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 0, 0.75)) }}>▶ Contest: late January</div>
      <Row y={290} h={100} col={C.blue} label="Week 1" start={at(scene, 1, 0.05)} lines={[{ t: 'sort every miss from the first paper', start: at(scene, 1, 0.3) }]} />
      <Row y={405} h={200} col={C.primary} label="Weeks 2–5" start={at(scene, 2, 0.05)} lines={[
        { t: '1 timed paper each weekend · sort again', start: at(scene, 2, 0.25) },
        { t: 'Weekdays: 15–20 min on the biggest bucket', start: at(scene, 3, 0.1) },
      ]} />
      <Row y={620} h={200} col={C.amber} label="Week 6" start={at(scene, 5, 0.05)} lines={[
        { t: 'No new topics · 1 last timed paper early in the week', start: at(scene, 5, 0.35) },
        { t: 'Review your misses · sleep', start: at(scene, 6, 0.1) },
      ]} />
      <Sfx src={CHIME} frame={at(scene, 6, 0.8)} volume={0.18} />
    </>
  );
};

// ------------------------------------------------------------ check
const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <BucketCard i={0} y={170} h={300} start={4} />
      <Text x={BX(0) + 6} y={500} w={360} align="center" size={52} weight={900} color={C.violet} style={fadeUp(f, at(scene, 0, 0.4))}>which topics?</Text>
      <Card x={L + 440} y={150} w={1060} h={560} start={at(scene, 1, 0.02)} border={C.primary} style={{ flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', padding: '0 44px', gap: 22 }}>
        <div style={{ fontSize: 68, fontWeight: 900 }}>Free <span style={{ color: C.primary }}>AMC 8</span> skill check</div>
        <div style={{ background: C.violetSoft, color: C.violet, borderRadius: 999, padding: '4px 30px', fontSize: 56, fontWeight: 900, ...fadeUp(f, at(scene, 1, 0.3), 12) }}>about 15 minutes</div>
        <div style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.15, ...fadeUp(f, at(scene, 1, 0.55), 12) }}>shows which topics need work</div>
        <div style={{ background: C.primary, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 58, fontWeight: 900, ...fadeUp(f, at(scene, 1, 0.8), 12) }}>vantee.ai/math-coach</div>
      </Card>
      <Text x={L + 440} y={735} w={1060} size={46} weight={800} color={C.muted} style={fadeUp(f, at(scene, 1, 0.8))}>link in the description below</Text>
    </>
  );
};

// ------------------------------------------------------------ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows = [
    { col: C.primary, t: <>A low first score = <b style={{ color: C.primary }}>a map</b>, not a verdict</> },
    { col: C.violet, t: <>Sort every miss into <b style={{ color: C.violet }}>4 buckets</b> · each has its own fix</> },
    { col: C.amber, t: <>First 15 solid · <b style={{ color: '#c47a00' }}>1 timed paper a week</b></> },
  ];
  return (
    <>
      {rows.map((r, i) => (
        <Card key={i} x={L} y={140 + i * 200} w={1500} h={165} start={at(scene, i, 0.05)} border={r.col} style={{ paddingLeft: 30, gap: 30 }}>
          <div style={{ width: 90, height: 90, flex: 'none', borderRadius: '50%', background: r.col, color: '#fff', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
          <div style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.15, whiteSpace: 'nowrap' }}>{r.t}</div>
        </Card>
      ))}
      <SignOff start={at(scene, 3, 0.1)} text="Good luck in January!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  why: Why,
  buckets: Buckets,
  example: Example,
  fixes: Fixes,
  points: Points,
  asks: Asks,
  plan: Plan,
  check: Check,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 Prep" /> : null;

// ------------------------------------------------------------ thumbnail
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Prep" lines={[<><span style={{ color: C.red }}>8</span> out of</>, '25?']}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      {range(25).map((k) => {
        const n = k + 1;
        const ok = isRight(n);
        const x = (k % 5) * 136 + 4;
        const y = Math.floor(k / 5) * 128 + 4;
        return (
          <g key={n}>
            <rect x={x} y={y} width={126} height={118} rx={16} fill="#fff" stroke={ok ? C.green : C.red} strokeWidth={6} />
            <g transform={`translate(${x + 63} ${y + 59})`}>
              {ok ? (
                <path d="M-34 0 L-11 26 L36 -28" stroke={C.green} strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              ) : (
                <path d="M-28 -28 L28 28 M28 -28 L-28 28" stroke={C.red} strokeWidth={18} strokeLinecap="round" />
              )}
            </g>
          </g>
        );
      })}
    </svg>
  </ThumbFrame>
);

export type { Scene };
