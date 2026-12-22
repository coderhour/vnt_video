import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-21-binary-as-base-three';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const B2 = C.violet; // base 2 = purple
const B3 = C.primary; // base 3 = green
const RED = C.red;
const AMB = C.amber;
const OK = C.green;
const GREY = '#aab2c5';

// ---------- building blocks ----------
/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string }> = ({ x, y, w, h, start, end = INF, color = C.line, fill = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Tick: React.FC<{ x: number; y: number; start: number; size?: number; bad?: boolean }> = ({ x, y, start, size = 56, bad = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.1, pop(f, start))})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={bad ? RED : OK} />
      {bad ? <path d="M17 17 L37 37 M37 17 L17 37" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" /> : <path d="M14 28 L24 38 L41 17" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
};
const InlineIcon: React.FC<{ bad?: boolean; size?: number }> = ({ bad = false, size = 50 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={bad ? RED : OK} />
    {bad ? <path d="M17 17 L37 37 M37 17 L17 37" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" /> : <path d="M14 28 L24 38 L41 17" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />}
  </svg>
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Aligned digit tiles. '_' = empty slot, other chars = digits. `sub` = the base subscript. */
const Tiles: React.FC<{
  x: number; y: number; s: string; color: string; sub?: string; start?: number; stag?: number; pitch?: number; h?: number; fs?: number;
  cols?: (string | undefined)[]; flip?: { idx: number; at: number; from: string; color?: string }; slide?: number; cycle?: boolean; end?: number; glow?: number;
}> = ({ x, y, s, color, sub, start = 0, stag = 3, pitch = 104, h = 84, fs = 60, cols, flip, slide, cycle = false, end = INF, glow }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = s.length;
  const pulse = glow !== undefined ? 0.5 + 0.5 * Math.sin((f - glow) / 5) : 0;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {s.split('').map((ch, i) => {
        const t0 = start + i * stag;
        const isLast = i === n - 1;
        let c = cols?.[i] ?? color;
        let shown = ch;
        let p = ease(f, t0, 10);
        let dy = (1 - p) * 14;
        let sc = 1;
        if (flip && flip.idx === i) {
          if (f < flip.at) { shown = flip.from; c = flip.color ?? c; } else { sc = 1 + 0.25 * Math.max(0, 1 - (f - flip.at) / 10); }
        }
        if (slide !== undefined && isLast) {
          const q = ease(f, slide, 16);
          p = q; dy = (1 - q) * -150;
        }
        const blank = shown === '_';
        if (cycle && blank) shown = String(((i * 5 + Math.floor(f / 9) * (i + 3)) >> 0) % 2);
        const faint = cycle && blank;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * pitch, top: y + dy, width: pitch - 14, height: h, boxSizing: 'border-box', borderRadius: 18, opacity: p,
            transform: `scale(${sc})`, background: blank && !cycle ? 'transparent' : faint ? '#fff' : c + '24', border: `5px ${blank && !cycle ? 'dashed' : 'solid'} ${faint ? GREY : c}`,
            boxShadow: glow !== undefined ? `0 0 ${14 + 16 * pulse}px ${c}` : undefined,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: faint ? GREY : c }}>
            {blank && !cycle ? '' : shown}
          </div>
        );
      })}
      {sub && <div style={{ position: 'absolute', left: x + n * pitch - 8, top: y + h - 30, fontSize: Math.max(40, fs * 0.62), fontWeight: 900, color }}>{sub}</div>}
    </div>
  );
};

/** Place values under tiles. */
const Places: React.FC<{ x: number; y: number; vals: string[]; start: number; end?: number; pitch?: number; color?: string; stag?: number }> = ({ x, y, vals, start, end = INF, pitch = 104, color = C.muted, stag = 4 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {vals.map((v, i) => (
        <div key={i} style={{ position: 'absolute', left: x + i * pitch - 6, top: y, width: pitch, textAlign: 'center', fontSize: 48, fontWeight: 800, color, opacity: ease(f, start + i * stag, 8) }}>{v}</div>
      ))}
    </div>
  );
};

// ---------- the rule card ----------
const RULES = [T`f(1) = 1`, T`f(2n) = 3f(n)`, T`f(2n+1) = 3f(n) + 1`];
/** `wins[i]` = [from, to] frames while rule i is highlighted. */
const RuleCard: React.FC<{ x: number; y: number; w?: number; wins?: ([number, number] | null)[]; start?: number }> = ({ x, y, w = 780, wins = [], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${B3}`, borderRadius: 30, padding: '16px 22px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10) }}>
      {RULES.map((r, i) => {
        const wnd = wins[i];
        const on = wnd ? ease(f, wnd[0], 8) * (1 - ease(f, wnd[1], 8)) : 0;
        return (
          <div key={i} style={{ height: 90, display: 'flex', alignItems: 'center', padding: '0 18px', borderRadius: 20, background: `rgba(12,194,129,${0.2 * on})`, transform: `scale(${1 + 0.03 * on})`, transformOrigin: '0 50%', whiteSpace: 'nowrap' }}>
            <Tex tex={r} size={56} color={on > 0.5 ? '#066b49' : C.ink} />
          </div>
        );
      })}
    </div>
  );
};

/** "How many positive n have f(n) ≤ 1000?" */
const Question: React.FC<{ x: number; y: number; start?: number; markAt?: number; num?: string }> = ({ x, y, start = 0, markAt = INF, num = '1000' }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 18, fontSize: 56, fontWeight: 800, ...fadeUp(f, start) }}>
      <span>How many positive n have</span>
      <span style={{ background: `rgba(245,159,10,${0.25 * ease(f, markAt, 12)})`, borderRadius: 12, padding: '0 10px' }}>
        <Tex tex={T`f(n) \,${markAt < INF && f >= markAt ? T`\textcolor{#f59f0a}{\le}` : T`\le`}\, ${num}\,?`} size={60} />
      </span>
    </div>
  );
};

const CHOICES = ['63', '104', '105', '127', '128'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number }> = ({ x, y, start }) => (
  <Choices x={x} y={y} start={start} items={CHOICES.map((c) => <span key={c} style={{ fontSize: 56 }}>{c}</span>)} />
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const strike = 84;
  const sp = ease(f, strike, 12);
  return (
    <>
      <RuleCard x={60} y={150} />
      <Question x={60} y={540} />
      <div style={{ position: 'absolute', left: 960, top: 190, width: 460, height: 230, boxSizing: 'border-box', background: '#fff', border: `8px solid ${RED}`, borderRadius: 40, transform: `rotate(-4deg) scale(${pop(f, 8)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 170, fontWeight: 900, color: RED, boxShadow: '0 10px 30px rgba(239,67,67,0.22)' }}>
        127?
      </div>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <line x1={930} y1={410} x2={930 + 540 * sp} y2={410 - 230 * sp} stroke={RED} strokeWidth={16} strokeLinecap="round" opacity={sp > 0 ? 1 : 0} />
      </svg>
      <Label x={1190} y={460} start={strike + 14} size={64} weight={900} color={RED} center>It's wrong!</Label>
      <Label x={1190} y={460} start={0} end={strike + 14} size={56} weight={800} color={C.muted} center>The tempting answer</Label>
      {scene.id === 'x' && null}
    </>
  );
};

// ---------- question ----------
const QuestionScene: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const wins: [number, number][] = [[L(0), L(1)], [L(1), L(2)], [L(2), L(3)]];
  return (
    <>
      <RuleCard x={60} y={150} wins={wins} />
      <Question x={60} y={520} start={L(3)} markAt={L(3) + 30} />
      <Label x={60} y={605} start={L(3) + 40} size={48} weight={800} color={AMB} w={1000}>at most 1000: "1000" itself counts</Label>
      <ChoiceRow x={60} y={700} start={(i) => L(4) + 8 + i * 62} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 0), L2 = at(scene, 1);
  const rows: [string, string, string, number][] = [
    [T`n \to 2n`, T`f \to \times 3`, '', L1 + 6],
    [T`n \to 2n+1`, T`f \to \times 3,\ +1`, '', L1 + 100],
  ];
  return (
    <>
      {rows.map(([a, b, , t], i) => (
        <div key={i}>
          <Box x={120} y={140 + i * 190} w={600} h={140} start={t} color={B2} />
          <Eq x={420} y={168 + i * 190} start={t + 4} tex={a} size={64} center />
          <div style={{ position: 'absolute', left: 740, top: 150 + i * 190, fontSize: 90, fontWeight: 900, color: C.muted, opacity: ease(f, t + 8, 10) }}>⟹</div>
          <Box x={900} y={140 + i * 190} w={800} h={140} start={t + 10} color={B3} />
          <Eq x={1300} y={168 + i * 190} start={t + 14} tex={b} size={64} center />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 960, top: 540, transform: 'translateX(-50%)', opacity: ease(f, L2, 10) }}>
        <Mark on={L2 + 10}><Tex tex={T`f(n) \le 1000`} size={80} /></Mark>
      </div>
      <Chip x={960} y={680} start={L2 + 40} color={AMB} center size={52}>≤ means 1000 counts</Chip>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <RuleCard x={60} y={150} />
    <Question x={60} y={540} />
    <ChoiceRow x={60} y={680} start={() => 0} />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

// ---------- solution 1: the table ----------
const FV = [1, 3, 4, 9, 10, 12, 13, 27];
const B2S = ['1', '10', '11', '100', '101', '110', '111', '1000'];
const B3S = B2S;
const TableScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const rowAt = [L(0) + 14, L(1) + 12, L(1) + 120, L(2) + 40, L(2) + 78, L(2) + 112, L(2) + 148, L(2) + 205];
  const colAt = (i: number) => L(3) + 25 + i * 17;
  const RY = (i: number) => 196 + i * 78;
  const hi6 = ease(f, L(4) + 6, 10) * (1 - ease(f, L(5), 8));
  return (
    <>
      <Label x={140} y={122} start={0} size={52} weight={900} center>n</Label>
      <Label x={340} y={122} start={0} size={52} weight={900} center>f(n)</Label>
      <Label x={800} y={122} start={L(3)} size={48} weight={900} color={B2} center>n in base 2</Label>
      <Label x={1250} y={122} start={L(3) + 14} size={48} weight={900} color={B3} center>f(n) in base 3</Label>
      {FV.map((v, i) => {
        const t = rowAt[i];
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: 60, top: RY(i) - 6, width: 1390, height: 74, borderRadius: 18, background: i === 5 ? `rgba(245,159,10,${0.25 * hi6})` : 'transparent', border: i === 5 && hi6 > 0 ? `4px solid ${AMB}` : '4px solid transparent', boxSizing: 'border-box' }} />
            <Label x={140} y={RY(i)} start={t} size={52} weight={800} center>{i + 1}</Label>
            <Label x={340} y={RY(i)} start={t + 6} size={52} weight={800} color={B3} center>{v}</Label>
          </div>
        );
      })}
      <Eq x={430} y={RY(1) - 2} start={rowAt[1] + 14} tex={T`3 \cdot 1`} size={48} color={C.muted} />
      <Eq x={430} y={RY(2) - 2} start={rowAt[2] + 14} tex={T`3 \cdot 1 + 1`} size={48} color={C.muted} />
      {B2S.map((s, i) => (
        <div key={i}>
          <Tiles x={800 - (s.length * 62) / 2} y={RY(i) - 2} s={s} color={B2} pitch={62} h={66} fs={48} start={colAt(i)} stag={2} glow={i === 5 ? L(4) + 8 : undefined} end={i === 5 ? L(5) : INF} />
          {i === 5 && <Tiles x={800 - (s.length * 62) / 2} y={RY(i) - 2} s={s} color={B2} pitch={62} h={66} fs={48} start={L(5)} stag={0} />}
          <Tiles x={1250 - (B3S[i].length * 62) / 2} y={RY(i) - 2} s={B3S[i]} color={B3} pitch={62} h={66} fs={48} start={colAt(i) + 8} stag={2} glow={i === 5 ? L(4) + 8 : undefined} end={i === 5 ? L(5) : INF} />
          {i === 5 && <Tiles x={1250 - (B3S[i].length * 62) / 2} y={RY(i) - 2} s={B3S[i]} color={B3} pitch={62} h={66} fs={48} start={L(5)} stag={0} />}
          <Tick x={1376} y={RY(i) + 2} start={L(5) + 8 + i * 22} size={54} />
        </div>
      ))}
      <Box x={1500} y={330} w={380} h={420} start={L(5) + 6} color={B3} />
      <Label x={1520} y={350} start={L(5) + 14} size={48} weight={800} w={340}>
        f copies n's <span style={{ color: B2 }}>base-2 digits</span>, read in <span style={{ color: B3 }}>base 3</span>
      </Label>
    </>
  );
};

// ---------- solution 1: why ----------
const Why: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const flipAt = L(2) + 50;
  return (
    <>
      <Win from={0} to={L(3)}>
        <Label x={80} y={130} start={0} size={48} weight={900} color={B2}>n in base 2</Label>
        <Label x={940} y={130} start={0} size={48} weight={900} color={B3}>f(n) in base 3</Label>
        {/* row A */}
        <Eq x={40} y={196} start={0} tex={T`6 =`} size={56} />
        <Tiles x={480} y={194} s="110" color={B2} sub="2" pitch={74} h={70} fs={52} start={4} />
        <Eq x={900} y={196} start={0} tex={T`f(6) = 12 =`} size={56} />
        <Tiles x={1440} y={194} s="110" color={B3} sub="3" pitch={74} h={70} fs={52} start={4} />
        {/* row B */}
        <Eq x={40} y={372} start={L(0) + 6} tex={T`2n = 12 =`} size={56} />
        <Tiles x={480} y={370} s="1100" color={B2} sub="2" pitch={74} h={70} fs={52} start={L(0) + 6} stag={2} slide={L(0) + 30} />
        <Label x={480} y={288} start={L(0) + 24} size={48} weight={900} color={B2}>×2: a 0 on the end</Label>
        <Eq x={900} y={372} start={L(1) + 6} tex={T`3 \cdot 12 = 36 =`} size={56} />
        <Tiles x={1440} y={370} s="1100" color={B3} sub="3" pitch={74} h={70} fs={52} start={L(1) + 6} stag={2} slide={L(1) + 30} />
        <Label x={1440} y={288} start={L(1) + 24} size={48} weight={900} color={B3}>×3: a 0 on the end</Label>
        {/* row C */}
        <Eq x={40} y={548} start={L(2) + 4} tex={T`2n+1 = 13 =`} size={56} />
        <Tiles x={480} y={546} s="1101" color={B2} sub="2" pitch={74} h={70} fs={52} start={L(2) + 4} stag={2} flip={{ idx: 3, at: flipAt, from: '0', color: AMB }} />
        <Eq x={900} y={548} start={L(2) + 4} tex={T`3 \cdot 12 + 1 = 37 =`} size={56} />
        <Tiles x={1440} y={546} s="1101" color={B3} sub="3" pitch={74} h={70} fs={52} start={L(2) + 4} stag={2} flip={{ idx: 3, at: flipAt, from: '0', color: AMB }} />
        <Chip x={690} y={456} start={flipAt} color={AMB} size={48}>+1</Chip>
        <Chip x={1650} y={456} start={flipAt} color={AMB} size={48}>+1</Chip>
      </Win>
      <Win from={L(3)}>
        <Eq x={500} y={170} start={L(3)} tex={T`13 =`} size={64} />
        <Tiles x={700} y={166} s="1101" color={B2} sub="2" start={L(3) + 6} stag={4} end={L(4)} />
        <Tiles x={700} y={166} s="1101" color={B3} sub="3" start={L(4)} stag={0} />
        <Places x={700} y={266} vals={['27', '9', '3', '1']} start={L(4) + 12} />
        <Eq x={960} y={358} start={L(4) + 80} tex={T`27 + 9 + 1 = 37`} size={76} center />
        <Eq x={960} y={480} start={L(5) + 6} tex={T`f(13) = 3 \cdot f(6) + 1 = 3 \cdot 12 + 1 = 37`} size={60} center />
        <Tick x={1590} y={380} start={L(5) + 100} size={80} />
      </Win>
      {f < 0 && null}
    </>
  );
};

// ---------- solution 1: count ----------
const TX = 560; // first tile of the count rows
const COUNT_ANN_X = 1340;
const RowNote: React.FC<{ y: number; start: number; a: string; b?: string; bad?: boolean; grey?: boolean }> = ({ y, start, a, b, bad, grey }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: COUNT_ANN_X, top: y, height: 80, display: 'flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap', ...fadeUp(f, start, 10) }}>
      <Tex tex={a} size={52} color={grey ? GREY : bad ? RED : C.ink} />
      <InlineIcon bad={bad} size={46} />
      {b && <Tex tex={b} size={52} color={B3} />}
    </div>
  );
};

const CountRow: React.FC<{ y: number; s: string; start: number; fillAt: number; end?: number; bad?: boolean }> = ({ y, s, start, fillAt, end, bad }) => {
  const f = useCurrentFrame();
  const full = f >= fillAt;
  const shown = full ? s.replace(/_/g, '1') : s;
  const cols = s.split('').map((c) => (c === '_' ? (full ? AMB : B3) : bad ? RED : B3));
  return <Tiles x={TX} y={y} s={shown} color={B3} cols={cols} sub="3" start={start} stag={3} h={80} fs={58} end={end} />;
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const RY = [290, 385, 480, 575, 670];
  const TY = [340, 415, 490, 565]; // tally items
  const tallyAt = [L(2) + 190, L(6) + 190, L(8) + 215, L(9) + 215];
  const tallyTxt = ['63', '+ 32', '+ 8', '+ 2'];
  const refAt = L(5) + 10;
  return (
    <>
      {/* tally panel */}
      <Box x={60} y={270} w={440} h={510} start={L(2)} color={C.line} />
      <Label x={90} y={282} start={L(2)} size={44} weight={800} color={C.muted}>Running total</Label>
      {tallyTxt.map((t, i) => (
        <Label key={i} x={90} y={TY[i] + 5} start={tallyAt[i]} size={72} weight={900} color={i === 0 ? C.ink : B3}>{t}</Label>
      ))}
      {/* L1-L2 words */}
      <Win from={0} to={L(2)}>
        <Label x={TX} y={150} start={0} size={56} weight={900} w={1250}>values of f = base-3 numbers using only <span style={{ color: B3 }}>0s and 1s</span></Label>
        <Tiles x={TX} y={330} s="10110" color={B3} sub="3" start={14} stag={5} />
        <Tiles x={TX + 640} y={330} s="1001" color={B3} sub="3" start={44} stag={5} />
        <Label x={TX} y={520} start={L(1)} size={56} weight={900} w={1250}>count those that are <span style={{ color: AMB }}>≤ 1000</span> (one n for each)</Label>
      </Win>
      {/* L3: six slots */}
      <Win from={L(2)} to={L(3)}>
        <Tiles x={TX + TW} y={290} s="______" color={B3} cols={[]} sub="3" start={L(2) + 6} stag={4} h={80} fs={58} cycle />
        <Eq x={TX} y={410} start={L(2) + 90} tex={T`2^6 - 1 = 63`} size={72} />
        <Label x={TX} y={510} start={L(2) + 130} size={48} weight={800} color={C.muted}>(minus 1: not all zeros)</Label>
      </Win>
      {/* L4: six ones */}
      <Win from={L(3)} to={L(4)}>
        <Tiles x={TX + TW} y={290} s="111111" color={B3} sub="3" start={L(3) + 4} stag={5} h={80} fs={58} />
        <Eq x={TX} y={410} start={L(3) + 60} tex={T`111111_3 = 364 < 1000`} size={64} />
      </Win>
      {/* L5: seven slots, 1000000 */}
      <Win from={L(4)} to={L(5)}>
        <Tiles x={TX} y={290} s="1000000" color={B3} sub="3" start={L(4) + 4} stag={4} h={80} fs={58} />
        <Eq x={TX} y={410} start={L(4) + 70} tex={T`1000000_3 = 3^6 = 729`} size={64} />
      </Win>
      {/* L6: pinned reference row */}
      <Win from={refAt}>
        <Eq x={TX - 240} y={118} start={refAt} tex={T`1000 =`} size={60} />
        <Tiles x={TX} y={110} s="1101001" color={B3} sub="3" start={refAt} stag={4} h={84} fs={60} />
        <Places x={TX} y={198} vals={['729', '243', '81', '27', '9', '3', '1']} start={refAt + 30} />
      </Win>
      <Win from={L(5)} to={L(6)}>
        <Eq x={TX} y={330} start={L(5) + 90} tex={T`729 + 243 + 27 + 1 = 1000`} size={64} />
      </Win>
      {/* L7 */}
      <Win from={L(6)} to={L(10)}>
        <CountRow y={RY[0]} s="10_____" start={L(6) + 4} fillAt={L(6) + 130} />
        <RowNote y={RY[0]} start={L(6) + 150} a={T`= 850`} b={T`\to 2^5 = 32`} />
        <CountRow y={RY[1]} s="1110000" start={L(7) + 4} fillAt={INF} bad />
        <RowNote y={RY[1]} start={L(7) + 60} a={T`= 1053`} bad />
        <CountRow y={RY[2]} s="1100___" start={L(8) + 4} fillAt={L(8) + 130} />
        <RowNote y={RY[2]} start={L(8) + 150} a={T`= 985`} b={T`\to 2^3 = 8`} />
        <CountRow y={RY[3]} s="1101000" start={L(9) + 4} fillAt={INF} />
        <RowNote y={RY[3]} start={L(9) + 30} a={T`= 999`} />
        <CountRow y={RY[4]} s="1101001" start={L(9) + 70} fillAt={INF} />
        <RowNote y={RY[4]} start={L(9) + 100} a={T`= 1000`} b={T`\to 2`} />
        <Eq x={TX} y={768} start={L(9) + 150} tex={T`1101010_3 = 1002 \;\times`} size={48} color={GREY} />
        {/* cross out the 1110000 branch */}
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <line x1={TX - 10} y1={RY[1] + 40} x2={TX - 10 + 740 * ease(f, L(7) + 70, 14)} y2={RY[1] + 40} stroke={RED} strokeWidth={10} strokeLinecap="round" opacity={f >= L(7) + 70 ? 0.85 : 0} />
        </svg>
      </Win>
      {/* L11 */}
      <Win from={L(10)}>
        <Eq x={TX + 100} y={350} start={L(10) + 8} tex={T`63 + 32 + 8 + 2`} size={80} />
        <Eq x={TX + 100} y={480} start={L(10) + 100} tex={T`= 105`} size={110} color={B3} />
        <Answer x={1600} y={580} value="C" start={L(10) + scene.lines[10].frames - 6} chime={CHIME} />
        <Confetti x={1600} y={580} start={L(10) + scene.lines[10].frames - 6} seed={5} />
      </Win>
    </>
  );
};
const TW = 104;

// ---------- solution 2: order ----------
const Order: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const dx = (i: number) => 220 + i * 190;
  const fx = (v: number) => 130 + v * 62;
  return (
    <>
      <Win from={0} to={L(1)}>
        <Label x={60} y={150} start={0} size={52} weight={900}>n</Label>
        <Label x={60} y={470} start={0} size={52} weight={900} color={B3}>f(n)</Label>
        {FV.map((v, i) => {
          const t = 14 + i * 12;
          const p = ease(f, t, 14);
          return (
            <div key={i}>
              <div style={{ position: 'absolute', left: dx(i) - 26, top: 140, width: 52, textAlign: 'center', fontSize: 52, fontWeight: 800, opacity: ease(f, t, 8) }}>{i + 1}</div>
              <div style={{ position: 'absolute', left: fx(v) - 30, top: 520 + (i % 2) * 58, width: 60, textAlign: 'center', fontSize: 52, fontWeight: 800, color: B3, opacity: p }}>{v}</div>
            </div>
          );
        })}
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {FV.map((v, i) => {
            const t = 14 + i * 12;
            const p = ease(f, t + 4, 16);
            const x1 = dx(i), y1 = 215, x2 = fx(v), y2 = 515;
            return (
              <g key={i} opacity={p > 0 ? 1 : 0}>
                <circle cx={x1} cy={y1 - 8} r={11} fill={B2} />
                <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
                <circle cx={x2} cy={y2 + 6} r={11} fill={B3} opacity={p} />
              </g>
            );
          })}
        </svg>
        <Label x={960} y={650} start={L(0) + 70} size={64} weight={900} center>bigger n <span style={{ color: C.muted }}>⟹</span> bigger f(n)</Label>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Label x={960} y={150} start={L(1)} size={64} weight={900} center>more digits <span style={{ color: C.muted }}>⟹</span> bigger</Label>
        <Eq x={560} y={290} start={L(1) + 14} tex={T`1000_3 = 27`} size={72} center />
        <Tiles x={560 - 2 * 104} y={400} s="1000" color={B3} sub="3" start={L(1) + 20} stag={4} />
        <Eq x={1400} y={290} start={L(1) + 44} tex={T`111_3 = 13`} size={72} center />
        <Tiles x={1400 - 1.5 * 104} y={400} s="111" color={B3} sub="3" start={L(1) + 50} stag={4} />
        <Label x={960} y={290} start={L(1) + 30} size={90} weight={900} color={C.muted} center>&gt;</Label>
        <Label x={960} y={560} start={L(1) + 64} size={52} weight={800} color={C.muted} center>4 digits beat 3 digits (same in base 2)</Label>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Label x={960} y={140} start={L(2)} size={56} weight={900} center>same number of digits: look for the first place that differs</Label>
        <Tiles x={600} y={280} s="11010" color={B3} sub="3" start={L(2) + 8} stag={4} />
        <Tiles x={600} y={400} s="11001" color={B3} sub="3" start={L(2) + 30} stag={4} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <rect x={600 + 3 * 104 - 14} y={262} width={110} height={242} rx={36} fill="none" stroke={RED} strokeWidth={9} strokeDasharray={700} strokeDashoffset={700 * (1 - ease(f, L(2) + 80, 20))} />
        </svg>
        <Label x={960} y={540} start={L(2) + 100} size={52} weight={800} color={RED} center>the first difference decides</Label>
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Eq x={960} y={200} start={L(3) + 10} tex={T`1000_3 = 27 \;>\; 111_3 = 9 + 3 + 1 = 13`} size={64} center color={B3} />
        <Eq x={960} y={360} start={L(3) + 120} tex={T`1000_2 = 8 \;>\; 111_2 = 4 + 2 + 1 = 7`} size={64} center color={B2} />
      </Win>
      <Win from={L(4)}>
        <Eq x={960} y={230} start={L(4) + 4} tex={T`n < m \;\Longrightarrow\; f(n) < f(m)`} size={80} center />
        <Chip x={960} y={420} start={L(4) + 20} color={B3} center size={64}>f keeps the order</Chip>
      </Win>
    </>
  );
};

// ---------- solution 2: read ----------
const Read: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const f = useCurrentFrame();
  const X0 = 560;
  const purple = f >= L(1) + 30;
  const end5 = L(5) - 4;
  return (
    <>
      <Eq x={X0 - 240} y={158} start={0} tex={T`1000 =`} size={60} />
      <Tiles x={X0} y={150} s="1101001" color={purple ? B2 : B3} sub={purple ? '2' : '3'} start={4} stag={4} h={84} fs={60} glow={f < L(1) ? 8 : undefined} />
      <Label x={X0 + 790} y={160} start={0} end={L(1)} size={48} weight={900} color={B3} w={500}>only 0s and 1s!</Label>
      <Label x={X0 + 790} y={160} start={L(1) + 30} size={48} weight={900} color={B2} w={500}>same digits, base 2</Label>
      <Places x={X0} y={248} vals={['64', '32', '16', '8', '4', '2', '1']} start={L(2) + 4} />
      <Eq x={X0} y={330} start={L(2) + 30} tex={T`64 + 32 + 8 + 1`} size={64} />
      <Eq x={X0 + 540} y={330} start={L(2) + 120} tex={T`= 105`} size={64} color={B2} />
      <Eq x={X0 + 790} y={330} start={L(2) + 190} tex={T`f(105) = 1000`} size={64} color={B3} />
      <Eq x={250} y={452} start={L(3) + 6} tex={T`f(106) = 1101010_3 = 1002 > 1000`} size={60} color={RED} />
      <Tick x={1400} y={456} start={L(3) + 90} size={64} bad />
      <Eq x={250} y={580} start={L(4) + 6} tex={T`n = 1, 2, \ldots, 105`} size={72} end={INF} />
      <Answer x={1660} y={650} value="C" start={L(4) + scene.lines[4].frames - 6} chime={CHIME} />
      <Chip x={250} y={720} start={L(5)} end={INF} color={AMB} size={48}>× base + digit ⟹ read the digits across</Chip>
      {end5 < 0 && null}
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const CARDS: { x: number; y: number; t: number; head: string; rows: [string, number][] }[] = [
    { x: 60, y: 130, t: L(0), head: T`\text{D} \cdot 127`, rows: [[T`2^7 - 1 = 127`, L(0) + 50], [T`1111111_3 = 1093 > 1000`, L(1) + 40]] },
    { x: 980, y: 130, t: L(2), head: T`\text{E} \cdot 128`, rows: [[T`2^7 = 128`, L(2) + 30], [T`\text{includes } 0000000`, L(2) + 70], [T`f(n) \text{ is never } 0`, L(2) + 130]] },
    { x: 60, y: 460, t: L(3), head: T`\text{A} \cdot 63`, rows: [[T`2^6 - 1 = 63`, L(3) + 30], [T`\text{misses } 729 \ldots 1000`, L(3) + 80]] },
    { x: 980, y: 460, t: L(4), head: T`\text{B} \cdot 104`, rows: [[T`f(n) < 1000 \text{ drops } n = 105`, L(4) + 40], [T`f(105) = 1000`, L(4) + 110]] },
  ];
  const marks: [number, number, number][] = [[880, 200, L(1) + 120], [1800, 200, L(2) + 120], [880, 530, L(3) + 130], [1800, 530, L(4) + 170]];
  return (
    <>
      {CARDS.map((c, i) => (
        <div key={i}>
          <Box x={c.x} y={c.y} w={880} h={310} start={c.t} color={RED} />
          <Eq x={c.x + 36} y={c.y + 16} start={c.t + 6} tex={c.head} size={64} color={RED} />
          {c.rows.map(([tx, st], j) => (
            <Eq key={j} x={c.x + 36} y={c.y + 92 + j * 62} start={st} tex={tx} size={52} />
          ))}
          <Tick x={marks[i][0] - 70} y={c.y + 22} start={marks[i][2]} size={56} bad />
        </div>
      ))}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = () => (
  <>
    <RuleCard x={60} y={150} />
    <Question x={60} y={540} num="100" />
    <Chip x={60} y={680} start={20} color={B3} size={52}>Same f, new limit</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <RuleCard x={60} y={150} />
    <Question x={60} y={540} num="100" />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

// ---------- variant solution ----------
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const X0 = 600;
  const sNow = (a: number, b: number) => f >= a && f < b;
  // row 2 morphs: 10201 -> 10111
  const t2 = L(2) + 30, t3 = t2 + 24, t4 = t3 + 24;
  const d = (i: number) => (i === 2 ? (f >= t2 ? '1' : '2') : i === 3 ? (f >= t3 ? '1' : '0') : i === 4 ? '1' : i === 0 ? '1' : '0');
  const row2 = [0, 1, 2, 3, 4].map(d).join('');
  const isBin = f >= L(4) + 20;
  const col2 = [0, 1, 2, 3, 4].map((i) => (i >= 2 && f >= [0, 0, t2, t3, t4][i] ? AMB : undefined));
  return (
    <>
      {/* row 1: 100 = 10201 (base 3) */}
      <Eq x={X0 - 215} y={138} start={0} tex={T`100 =`} size={60} />
      <Tiles x={X0} y={130} s="10201" color={B3} sub="3" start={4} stag={5} cols={[undefined, undefined, RED, undefined, undefined]} />
      <Places x={X0} y={220} vals={['81', '27', '9', '3', '1']} start={L(0) + 40} end={L(2)} />
      <Eq x={X0} y={300} start={L(0) + 110} end={L(2)} tex={T`81 + 2 \cdot 9 + 1 = 100`} size={60} />
      <Label x={X0} y={400} start={L(1)} end={L(2)} size={56} weight={900} color={RED}>a 2 inside: 100 is not a value of f</Label>
      <Win from={L(1) + 30} to={L(2)}><Tick x={X0 + 960} y={398} start={L(1) + 30} size={60} bad /></Win>
      {/* arrow + row 2 */}
      <Label x={X0 + 260} y={235} start={L(2)} size={70} weight={900} color={AMB} center>↓</Label>
      <Label x={X0 + 640} y={246} start={L(2) + 10} size={48} weight={800} color={AMB}>2 → 1, then all 1s</Label>
      <Tiles x={X0} y={330} s={row2} color={isBin ? B2 : B3} cols={isBin ? [] : col2} sub={isBin ? '2' : '3'} start={L(2) + 8} stag={4} />
      <Places x={X0} y={420} vals={['81', '27', '9', '3', '1']} start={L(3) + 10} end={L(4) + 14} />
      <Places x={X0} y={420} vals={['16', '8', '4', '2', '1']} start={L(4) + 20} color={B2} />
      <Eq x={X0} y={500} start={L(3) + 70} end={L(4)} tex={T`81 + 9 + 3 + 1 = 94 \le 100`} size={64} />
      <Win from={L(3) + 110} to={L(4)}><Tick x={X0 + 960} y={506} start={L(3) + 110} size={60} /></Win>
      <Eq x={X0} y={500} start={L(4) + 40} tex={T`16 + 4 + 2 + 1 = 23`} size={72} color={B2} />
      <Answer x={1620} y={680} value="23" start={L(4) + scene.lines[4].frames - 6} chime={CHIME} />
      <Confetti x={1620} y={680} start={L(4) + scene.lines[4].frames - 6} seed={9} />
      {sNow(0, 0) && null}
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const steps: [string, string, string][] = [
    ['limit', '1000 = 1101001', '3'],
    ['digits stay', '1101001', '2'],
  ];
  return (
    <>
      <Win from={0} to={L(1) + 6}>
        <Label x={960} y={140} start={0} size={64} weight={900} color={C.muted} center>The big idea</Label>
        <Eq x={960} y={240} start={10} tex={T`n \to 2n \;\Longrightarrow\; f \to 3f`} size={72} center />
        <Tiles x={420} y={420} s="110" color={B2} sub="2" start={50} stag={5} />
        <Label x={960} y={420} start={70} size={90} weight={900} color={C.muted} center>→</Label>
        <Label x={960} y={520} start={70} size={48} weight={800} color={C.muted} center>read in base 3</Label>
        <Tiles x={1180} y={420} s="110" color={B3} sub="3" start={80} stag={5} />
        <Eq x={960} y={640} start={L(0) + 90} tex={T`f(n) = \text{the base-2 digits of } n \text{, read in base 3}`} size={56} center />
      </Win>
      <Win from={L(1)} to={L(2) + 10}>
        <Label x={960} y={140} start={L(1)} size={64} weight={900} color={C.muted} center>order kept</Label>
        <Box x={110} y={300} w={470} h={260} start={L(1) + 10} color={AMB} />
        <Label x={345} y={330} start={L(1) + 14} size={52} weight={900} color={AMB} center>limit</Label>
        <Label x={345} y={420} start={L(1) + 14} size={64} weight={900} center>1000</Label>
        <Label x={680} y={380} start={L(1) + 50} size={80} weight={900} color={C.muted} center>→</Label>
        <Box x={770} y={300} w={470} h={260} start={L(1) + 50} color={B3} />
        <Label x={1005} y={330} start={L(1) + 54} size={52} weight={900} color={B3} center>base 3</Label>
        <Label x={1005} y={420} start={L(1) + 54} size={64} weight={900} center>1101001</Label>
        <Label x={1340} y={380} start={L(1) + 100} size={80} weight={900} color={C.muted} center>→</Label>
        <Box x={1430} y={300} w={400} h={260} start={L(1) + 100} color={B2} />
        <Label x={1630} y={330} start={L(1) + 104} size={52} weight={900} color={B2} center>read in base 2</Label>
        <Label x={1630} y={420} start={L(1) + 104} size={64} weight={900} center>105</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
      {steps.length < 0 && f < 0 && null}
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: QuestionScene,
  asked: Asked,
  try1: Pause,
  'sol1-table': TableScene,
  'sol1-why': Why,
  'sol1-count': Count,
  'sol2-order': Order,
  'sol2-read': Read,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the rule card over a short n -> f(n) strip and the question. No answer, no base tiles.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', "It's", <span key="u" style={{ color: RED }}>127?</span>]}>
    <div style={{ width: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
      <div style={{ width: 640, boxSizing: 'border-box', background: '#fff', border: `8px solid ${B3}`, borderRadius: 34, padding: '14px 16px', whiteSpace: 'nowrap', boxShadow: '0 8px 28px rgba(30,40,80,0.12)' }}>
        <div style={{ height: 96, display: 'flex', alignItems: 'center' }}><Tex tex={T`f(2n) = 3f(n)`} size={56} /></div>
        <div style={{ height: 96, display: 'flex', alignItems: 'center' }}><Tex tex={T`f(2n+1) = 3f(n) + 1`} size={50} /></div>
      </div>
      <div style={{ display: 'flex', gap: 14 }}>
        {[[1, 1], [2, 3], [3, 4], [4, 9]].map(([n, v]) => (
          <div key={n} style={{ width: 138, background: '#fff', border: `5px solid ${C.line}`, borderRadius: 22, textAlign: 'center', fontSize: 64, fontWeight: 900, lineHeight: 1.15, padding: '8px 0' }}>
            <div style={{ color: B2 }}>{n}</div>
            <div style={{ color: C.muted, fontSize: 40, lineHeight: 1 }}>↓</div>
            <div style={{ color: B3 }}>{v}</div>
          </div>
        ))}
      </div>
      <div style={{ background: '#fff', border: `6px solid ${AMB}`, borderRadius: 999, padding: '4px 36px' }}><Tex tex={T`f(n) \le 1000\,?`} size={72} /></div>
    </div>
  </ThumbFrame>
);

export type { Scene };
