import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Choices } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-digit-sum-nine-mod-37';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const TOP = C.violet; // top half
const BOT = C.primary; // bottom half
const RED = C.red;
const AMB = C.amber;
const OK = C.green;
const INK = C.ink;
const GREY = '#aab2c5';

// ---------- building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = INK, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = INK, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `5px solid ${color}` : 'none', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = C.line }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Mk: React.FC<{ x: number; y: number; start: number; bad?: boolean; size?: number }> = ({ x, y, start, bad = false, size = 60 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.1, pop(f, start))})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={bad ? RED : OK} />
      {bad ? <path d="M17 17 L37 37 M37 17 L17 37" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" /> : <path d="M14 28 L24 38 L41 17" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- digit boxes: the core object ----------
const W = 110, H = 130, G = 14, HG = 50;
/** Three boxes. '_' = empty dashed box, '?' = question mark. */
const Trio: React.FC<{
  x: number; y: number; digits: string; color: string; start: number; end?: number; stag?: number; w?: number; h?: number; fs?: number; gap?: number; hi?: number; hiColor?: string; dy0?: number;
}> = ({ x, y, digits, color, start, end = INF, stag = 4, w = W, h = H, fs = 72, gap = G, hi, hiColor, dy0 = 14 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {digits.split('').map((ch, i) => {
        const p = ease(f, start + i * stag, 10);
        const blank = ch === '_';
        const on = hi !== undefined && f >= hi;
        const c = on && hiColor ? hiColor : color;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (w + gap), top: y + (1 - p) * dy0, width: w, height: h, boxSizing: 'border-box', borderRadius: 22, opacity: p,
            background: blank ? 'transparent' : c + '1f', border: `6px ${blank ? 'dashed' : 'solid'} ${blank ? GREY : c}`, boxShadow: blank ? undefined : '0 6px 18px rgba(30,40,80,0.08)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: c, transform: on ? 'scale(1.06)' : undefined }}>
            {blank ? '' : ch}
          </div>
        );
      })}
    </div>
  );
};
const TW = 3 * W + 2 * G; // 358
const Six: React.FC<{ x: number; y: number; digits: string; start: number; end?: number; stag?: number; top?: string; bot?: string; w?: number; h?: number; fs?: number; gap?: number; half?: number }> = ({
  x, y, digits, start, end = INF, stag = 4, top = TOP, bot = BOT, w = W, h = H, fs = 72, gap = G, half = HG,
}) => (
  <>
    <Trio x={x} y={y} digits={digits.slice(0, 3)} color={top} start={start} end={end} stag={stag} w={w} h={h} fs={fs} gap={gap} />
    <Trio x={x + 3 * w + 2 * gap + half} y={y} digits={digits.slice(3)} color={bot} start={start + 3 * stag} end={end} stag={stag} w={w} h={h} fs={fs} gap={gap} />
  </>
);
const SIXW = 2 * TW + HG; // 766

/** A column tile: top digit over bottom digit. */
const Pair: React.FC<{ x: number; y: number; a: string; b: string; start: number; w?: number; h?: number; fromX?: number }> = ({ x, y, a, b, start, w = 100, h = 130, fromX = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x + (1 - p) * fromX, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `5px solid ${C.line}`, borderRadius: 20, opacity: p, boxShadow: '0 4px 14px rgba(30,40,80,0.08)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, lineHeight: 1.0 }}>
      <div style={{ color: TOP }}>{a}</div>
      <div style={{ width: '70%', height: 4, background: C.line, margin: '2px 0' }} />
      <div style={{ color: BOT }}>{b}</div>
    </div>
  );
};

// ---------- the question card ----------
const QROWS = [
  T`\text{How many positive integers less than } 1{,}000{,}000`,
  T`\text{have digits that add up to } 9`,
  T`\text{and leave a remainder of } 6`,
  T`\text{when divided by } 37\,?`,
];
const QCard: React.FC<{ x: number; y: number; w: number; size: number; rowStart?: number[]; hl?: ([number, number] | null)[] }> = ({ x, y, w, size, rowStart = [0, 0, 0, 0], hl = [] }) => {
  const f = useCurrentFrame();
  const rh = Math.round(size * 1.55);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${C.line}`, borderRadius: 30, padding: '18px 26px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {QROWS.map((r, i) => {
        const wnd = hl[i];
        const on = wnd ? ease(f, wnd[0], 8) * (1 - ease(f, wnd[1], 8)) : 0;
        const col = i === 1 ? TOP : BOT;
        return (
          <div key={i} style={{ height: rh, display: 'flex', alignItems: 'center', padding: '0 16px', borderRadius: 18, whiteSpace: 'nowrap', opacity: ease(f, rowStart[i], 10), background: `${col}${on > 0.02 ? Math.round(on * 40).toString(16).padStart(2, '0') : '00'}` }}>
            <Tex tex={r} size={size} color={on > 0.5 && i > 0 ? col : INK} />
          </div>
        );
      })}
    </div>
  );
};
const CHOICES = ['30', '32', '60', '62', '350'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number }> = ({ x, y, start }) => (
  <Choices x={x} y={y} start={start} items={CHOICES.map((c) => <span key={c} style={{ fontSize: 56 }}>{c}</span>)} />
);

// ---------- intro ----------
const odo = (f: number) => String((Math.floor(f / 2) * 48271 + 913) % 1000000).padStart(6, '0');
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  return (
    <>
      <Six x={(1920 - SIXW) / 2} y={170} digits={odo(f)} start={0} stag={0} top={GREY} bot={GREY} />
      <Label x={960} y={335} start={0} size={72} weight={900} color={C.muted} center>1,000,000 numbers</Label>
      <Chip x={620} y={470} start={20} color={TOP} soft size={64} center>Σ digits = 9</Chip>
      <Chip x={1300} y={470} start={60} color={BOT} soft size={64} center>÷37 → 6</Chip>
      {[['More than 50?', 280, C.blue], ['Fewer?', 1020, AMB]].map(([t, x, c], i) => (
        <div key={i} style={{ position: 'absolute', left: x as number, top: 620, width: 620, height: 130, boxSizing: 'border-box', background: '#fff', border: `8px solid ${c}`, borderRadius: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: c as string,
          transform: `scale(${pop(f, L1 + 6 + i * 22)})`, opacity: ease(f, L1 + 6 + i * 22, 6), boxShadow: '0 8px 24px rgba(30,40,80,0.12)' }}>{t}</div>
      ))}
    </>
  );
};

// ---------- question ----------
const QuestionScene: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard x={210} y={110} w={1500} size={60} rowStart={[2, 12, 70, 90]} hl={[null, [L(0, 0.6), L(1)], [L(1), L(2)], [L(1), L(2)]]} />
      <ChoiceRow x={330} y={650} start={(i) => L(2) + 55 + i * 36} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const strike = L1 + 120;
  const sp = ease(f, strike, 14);
  return (
    <>
      <Chip x={130} y={160} start={6} color={TOP} size={56}>Test 1</Chip>
      <Label x={420} y={170} start={14} size={56} weight={800}>digits add to 9</Label>
      <Trio x={870} y={140} digits="126" color={TOP} start={30} />
      <Eq x={1300} y={175} start={70} tex={T`1+2+6=9`} size={64} />
      <Mk x={1790} y={170} start={100} />
      <Chip x={130} y={390} start={L1 + 4} color={BOT} size={56}>Test 2</Chip>
      <Label x={420} y={400} start={L1 + 10} size={56} weight={800}>divide by 37, 6 is left over</Label>
      <Six x={(1920 - SIXW) / 2} y={540} digits={odo(f)} start={L1 + 50} stag={0} top={GREY} bot={GREY} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <line x1={540} y1={700} x2={540 + 840 * sp} y2={700 - 190 * sp} stroke={RED} strokeWidth={16} strokeLinecap="round" opacity={sp > 0 ? 1 : 0} />
      </svg>
      <Chip x={960} y={725} start={strike + 10} color={RED} size={56} center>too many to check!</Chip>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={40} y={110} w={1240} size={46} />
    <ChoiceRow x={60} y={620} start={() => 0} />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

// ---------- solution 1: the fact ----------
const Piece: React.FC<{ tex: string; size?: number; color?: string; border?: string; tag?: string; tagColor?: string; tagAt?: number; start: number; dim?: number }> = ({ tex, size = 100, color = INK, border, tag, tagColor = OK, tagAt = INF, start, dim = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'relative', padding: '4px 22px', whiteSpace: 'nowrap', borderRadius: 36, border: border ? `7px solid ${border}` : '7px solid transparent', opacity: ease(f, start, 10), transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>
      <div style={{ opacity: 1 - dim }}><Tex tex={tex} size={size} color={color} /></div>
      {tag && <div style={{ position: 'absolute', top: '100%', left: '50%', transform: 'translateX(-50%)', marginTop: 8, whiteSpace: 'nowrap', fontSize: 52, fontWeight: 900, color: tagColor, opacity: ease(f, tagAt, 10) }}>{tag}</div>}
    </div>
  );
};

const Fact: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 150, transform: 'translateX(-50%)', display: 'flex', gap: 30 }}>
        <Piece tex={T`27 \times 37 = 999`} size={130} color={BOT} start={L(0, 0.3)} border={BOT} />
      </div>
      <div style={{ position: 'absolute', left: 960, top: 430, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 90 }}>
        <Piece tex={T`1000 =`} size={110} start={L(1, 0.05)} />
        <Piece tex={T`999`} size={110} color={BOT} border={BOT} start={L(1, 0.2)} tag="multiple of 37" tagAt={L(1, 0.3)} />
        <Piece tex={T`+\,1`} size={110} color={AMB} border={AMB} start={L(1, 0.45)} tag="one more" tagColor={AMB} tagAt={L(1, 0.55)} />
      </div>
    </>
  );
};

// ---------- s1-fold ----------
const Fold: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const x0 = (1920 - SIXW) / 2;
  const f = useCurrentFrame();
  const fade3 = ease(f, L(4, 0.35), 14);
  return (
    <>
      <Win from={0} to={L(1) + 8}><Six x={x0} y={190} digits="201204" start={4} top={INK} bot={INK} /></Win>
      <Win from={L(1)}><Six x={x0} y={190} digits="201204" start={L(1)} stag={0} /></Win>
      <Eq x={960} y={370} start={L(0, 0.45)} end={L(1) + 6} tex={T`\Sigma = 2+0+1+2+0+4 = 9`} size={64} center />
      <Label x={x0 + TW / 2} y={125} start={L(1, 0.2)} size={52} color={TOP} weight={900} center>top half</Label>
      <Label x={x0 + TW + HG + TW / 2} y={125} start={L(1, 0.5)} size={52} color={BOT} weight={900} center>bottom half</Label>
      <Eq x={x0 + TW / 2} y={350} start={L(1, 0.3)} tex={T`201`} size={72} color={TOP} center />
      <Eq x={x0 + TW + HG + TW / 2} y={350} start={L(1, 0.6)} tex={T`204`} size={72} color={BOT} center />
      <Eq x={960} y={460} start={L(2, 0.3)} tex={T`\textcolor{#7b61ff}{201}\text{ thousands, and } 1000 = 999 + 1`} size={60} center />
      <div style={{ position: 'absolute', left: 960, top: 580, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 14, opacity: ease(f, L(3, 0.15), 12) }}>
        <Piece tex={T`201204 =`} size={64} start={L(3, 0.15)} />
        <Piece tex={T`\textcolor{#7b61ff}{201} \times 999`} size={64} start={L(3, 0.3)} tag="÷37: nothing left" tagAt={L(4, 0.15)} dim={0.75 * fade3} />
        <Piece tex={T`+\,\textcolor{#7b61ff}{201} + \textcolor{#0cc281}{204}`} size={64} start={L(3, 0.6)} border={L(4, 0.5) < 1e8 && f >= L(4, 0.5) ? AMB : undefined} tag="fold" tagColor={AMB} tagAt={L(4, 0.55)} />
      </div>
    </>
  );
};

// ---------- s1-nocarry ----------
const NoCarry: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const x = 560;
  const colX = (i: number) => x + i * (W + G) + W / 2;
  return (
    <>
      <Trio x={x} y={190} digits="201" color={TOP} start={4} />
      <Trio x={x} y={340} digits="204" color={BOT} start={14} />
      <Label x={x - 90} y={285} start={24} size={80} weight={900} color={C.muted} center>+</Label>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}><line x1={x - 10} y1={488} x2={x + TW + 10} y2={488} stroke={INK} strokeWidth={6} strokeLinecap="round" /></svg>
      <Label x={1130} y={150} start={L(0, 0.35)} end={L(1)} size={52} color={C.muted}>zeros in front, if needed</Label>
      <Label x={1130} y={225} start={L(0, 0.5)} end={L(1)} size={60} color={C.muted}>000117 → 000 | 117</Label>
      {[0, 1, 2].map((i) => <Label key={i} x={colX(i)} y={122} start={L(1, 0.35 + i * 0.12)} size={56} color={AMB} center>≤ 9</Label>)}
      <Chip x={1130} y={190} start={L(1, 0.5)} end={L(3)} color={AMB} size={60}>no carry!</Chip>
      {[0, 1, 2].map((i) => <Trio key={i} x={x + i * (W + G)} y={512} digits={'405'[i]} color={AMB} start={L(2, 0.1 + i * 0.22)} />)}
      <Eq x={960} y={660} start={L(2, 0.6)} tex={T`\text{fold} = 405 \qquad 4+0+5 = 9`} size={60} center />
      <Eq x={960} y={745} start={L(3, 0.1)} tex={T`405 = 10 \times 37 + 35`} size={64} center />
      <Chip x={1130} y={190} start={L(3, 0.5)} color={RED} size={56}>201204 → 35 ✗</Chip>
      <Label x={1130} y={290} start={L(3, 0.7)} size={52} color={RED}>fails test 2</Label>
    </>
  );
};

// ---------- the 37-ladder ----------
const RUNGS = [6, 43, 80, 117, 154, 191, 228, 265, 302, 339, 376, 413, 450, 487, 524, 561, 598, 635, 672, 709, 746, 783, 820, 857, 894, 931, 968];
const DSUM = [6, 7, 8, 9, 10, 11, 12, 13, 5, 15, 16, 8, 9, 19, 11, 12, 22, 14, 15, 16, 17, 18, 10, 20, 21, 13, 23];
const PX = 210, PY = 150, CW = 120;
const Ladder: React.FC<{ appear: (i: number) => number; arrowsTo?: number; greenAt?: number; amberAt?: number; dimAt?: number }> = ({ appear, arrowsTo = 0, greenAt = INF, amberAt = INF, dimAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, top: 0 }}>
      {RUNGS.map((r, i) => {
        const a = appear(i);
        if (f < a) return null;
        const col = Math.floor(i % 9), row = Math.floor(i / 9);
        const x = 50 + col * PX, y = row * PY;
        const green = (r === 117 || r === 450) && f >= greenAt;
        const amber = r === 783 && f >= amberAt;
        const dim = f >= dimAt && !green && !amber ? 0.28 : 1;
        const c = green ? OK : amber ? AMB : '#8a91a0';
        const p = ease(f, a, 8);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x, top: y + (1 - p) * 12, width: CW, height: 74, boxSizing: 'border-box', borderRadius: 22, background: green ? OK + '30' : amber ? AMB + '30' : '#fff', border: `6px solid ${c}`, opacity: p * dim, transform: `scale(${green || amber ? 1.08 : 1})`, boxShadow: green ? `0 0 22px ${OK}` : amber ? `0 0 22px ${AMB}` : '0 4px 12px rgba(30,40,80,0.08)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: green ? '#0a7a3a' : INK }}>{r}</div>
            <div style={{ position: 'absolute', left: x - 10, top: y + 80, width: CW + 20, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800, color: green ? '#0a7a3a' : amber ? AMB : C.muted, opacity: p * dim }}>Σ={DSUM[i]}</div>
            {i < arrowsTo && col < 8 && (
              <div style={{ position: 'absolute', left: x + CW, top: y + 10, width: PX - CW, textAlign: 'center', fontSize: 44, fontWeight: 900, color: BOT, opacity: ease(f, appear(i + 1) - 4, 8) * dim }}>+37</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- s1-list ----------
const ListScene: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const appear = (i: number) => (i === 0 ? L(1, 0.3) : i === 1 ? L(1, 0.65) : i === 2 ? L(2, 0.22) : L(2, 0.3) + (i - 3) * 6);
  return (
    <>
      <Chip x={420} y={110} start={L(0, 0.25)} color={AMB} soft size={56} center>fold ≤ 999</Chip>
      <Chip x={960} y={110} start={L(0, 0.5)} color={TOP} soft size={56} center>Σ = 9</Chip>
      <Chip x={1500} y={110} start={L(0, 0.75)} color={BOT} soft size={56} center>÷37 → 6</Chip>
      <div style={{ position: 'absolute', left: 0, top: 290 }}>
        <Ladder appear={appear} arrowsTo={2} greenAt={L(3, 0.1)} amberAt={L(4, 0.1)} dimAt={L(4, 0.05)} />
      </div>
      <Chip x={50 + 21 % 9 * PX + CW / 2} y={748} start={L(4, 0.3)} color={AMB} size={48} center soft>Σ = 18 ✗</Chip>
    </>
  );
};

// ---------- s1-unfold ----------
const Unfold: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const sx = 240;
  const cx = (i: number) => sx + i * (W + G) + W / 2;
  const sums7 = [0, 1, 2, 3, 4, 5, 6, 7];
  const nShown = sums7.filter((k) => f >= L(3, 0.18) + k * 16).length;
  const e4 = L(4, 0.6);
  const px = 820;
  const chipY = 700;
  const dHot = ease(f, L(7, 0.72), 10);
  return (
    <>
      {/* the stack */}
      <Label x={60} y={170} start={6} size={48} color={TOP}>top</Label>
      <Label x={60} y={315} start={6} size={48} color={BOT}>bottom</Label>
      <Label x={60} y={480} start={10} size={48} color={AMB}>fold</Label>
      <Trio x={sx} y={130} digits="___" color={TOP} start={6} end={L(4, 0.75)} />
      <Trio x={sx} y={275} digits="___" color={BOT} start={10} end={L(4, 0.75)} />
      <Trio x={sx} y={130} digits="001" color={TOP} start={L(4, 0.75)} end={L(5, 0.05)} stag={3} />
      <Trio x={sx} y={275} digits="116" color={BOT} start={L(4, 0.78)} end={L(5, 0.05)} stag={3} />
      <Trio x={sx} y={130} digits="230" color={TOP} start={L(6, 0.05)} stag={3} />
      <Trio x={sx} y={275} digits="220" color={BOT} start={L(6, 0.08)} stag={3} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}><line x1={sx - 10} y1={423} x2={sx + TW + 10} y2={423} stroke={INK} strokeWidth={6} strokeLinecap="round" /></svg>
      <Trio x={sx} y={440} digits="117" color={AMB} start={L(0, 0.2)} end={L(5, 0.05)} />
      <Trio x={sx} y={440} digits="450" color={AMB} start={L(5, 0.05)} />
      {[0, 1, 2].map((i) => <Label key={'a' + i} x={cx(i)} y={585} start={L(1, 0.3 + i * 0.2)} end={L(5, 0.05)} size={48} color={AMB} center>{['Σ=1', 'Σ=1', 'Σ=7'][i]}</Label>)}
      {[0, 1, 2].map((i) => <Label key={'b' + i} x={cx(i)} y={585} start={L(5, 0.15 + i * 0.12)} size={48} color={AMB} center>{['Σ=4', 'Σ=5', 'Σ=0'][i]}</Label>)}
      <Label x={sx + TW / 2} y={655} start={L(4, 0.8)} end={L(5, 0.05)} size={48} color={C.muted} center>e.g. 001116</Label>
      {/* column sum 1 */}
      <Win from={L(2)} to={L(5, 0.02)}>
        <div style={{ position: 'absolute', left: cx(0) - W / 2 - 10, top: 118, width: W + 20, height: 465, boxSizing: 'border-box', border: `5px dashed ${AMB}`, borderRadius: 26, opacity: ease(f, L(2), 8) * (1 - ease(f, L(3), 8)) }} />
        <div style={{ position: 'absolute', left: cx(2) - W / 2 - 10, top: 118, width: W + 20, height: 465, boxSizing: 'border-box', border: `5px dashed ${AMB}`, borderRadius: 26, opacity: ease(f, L(3), 8) }} />
        <Label x={px} y={175} start={L(2, 0.1)} size={60} color={AMB}>Σ=1</Label>
        <Pair x={px + 170} y={140} a="0" b="1" start={L(2, 0.4)} fromX={-60} />
        <Pair x={px + 290} y={140} a="1" b="0" start={L(2, 0.65)} fromX={-60} />
        <Label x={px + 430} y={175} start={L(2, 0.9)} size={60} color={OK}>2 ways</Label>
        <Label x={px} y={385} start={L(3, 0.05)} size={60} color={AMB}>Σ=7</Label>
        {sums7.map((k) => <Pair key={k} x={px + 170 + k * 108} y={350} a={String(k)} b={String(7 - k)} start={L(3, 0.18) + k * 16} fromX={-40} w={96} />)}
        <Label x={px} y={500} start={L(3, 0.18)} size={72} color={AMB} weight={900}>×{Math.max(1, nShown)}</Label>
        <Label x={px + 170} y={505} start={L(3, 0.86)} size={60} color={OK}>8 ways</Label>
      </Win>
      <Eq x={1340} y={620} start={e4} end={L(5, 0.02)} tex={T`2 \times 2 \times 8 = 32`} size={84} center />
      {/* fold 450 */}
      <Win from={L(5, 0.05)} to={L(6, 0.02)}>
        <Label x={px} y={130} start={L(5, 0.2)} size={52} color={AMB}>Σ=4</Label>
        <Label x={px + 140} y={130} start={L(5, 0.2)} size={52}>→</Label>
        <Label x={px + 230} y={130} start={L(5, 0.2)} size={52} color={OK}>5 ways</Label>
        <Label x={px} y={240} start={L(5, 0.4)} size={52} color={AMB}>Σ=5</Label>
        <Label x={px + 140} y={240} start={L(5, 0.4)} size={52}>→</Label>
        <Label x={px + 230} y={240} start={L(5, 0.4)} size={52} color={OK}>6 ways</Label>
        <Label x={px} y={350} start={L(5, 0.6)} size={52} color={AMB}>Σ=0</Label>
        <Label x={px + 140} y={350} start={L(5, 0.6)} size={52}>→</Label>
        <Label x={px + 230} y={350} start={L(5, 0.6)} size={52} color={OK}>1 way</Label>
        <Pair x={px + 480} y={325} a="0" b="0" start={L(5, 0.66)} w={96} />
        <Label x={px + 600} y={355} start={L(5, 0.7)} size={48} color={C.muted}>only 0 / 0</Label>
        <Eq x={1340} y={500} start={L(5, 0.8)} tex={T`5 \times 6 \times 1 = 30`} size={84} center />
      </Win>
      <Win from={L(6, 0.02)} to={L(7, 0.02)}>
        <Label x={1340} y={140} start={L(6, 0.1)} size={72} weight={900} center>230220</Label>
        <Chip x={1340} y={260} start={L(6, 0.3)} color={OK} size={64} center>Σ = 9 ✓</Chip>
        <Chip x={1340} y={400} start={L(6, 0.6)} color={OK} size={64} center>÷37 → 6 ✓</Chip>
      </Win>
      <Eq x={1340} y={200} start={L(7, 0.1)} tex={T`32 + 30 = 62`} size={120} center />
      <div style={{ position: 'absolute', left: 560, top: chipY + 30, display: 'flex', gap: 20, opacity: ease(f, L(7, 0.15), 10) }}>
        {CHOICES.map((c, i) => {
          const d = i === 3;
          return (
            <div key={i} style={{ width: 170, height: 96, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, borderRadius: 22, background: d ? `rgba(33,196,93,${0.25 * dHot})` : '#fff', border: `5px solid ${d && dHot > 0.1 ? OK : C.line}`,
              fontSize: 50, fontWeight: 900, transform: d ? `scale(${1 + 0.12 * dHot})` : undefined, opacity: d ? 1 : 1 - 0.55 * dHot, boxShadow: d && dHot > 0.1 ? `0 0 24px ${OK}` : '0 4px 12px rgba(30,40,80,0.08)' }}>
              <span style={{ color: C.muted, fontSize: 36 }}>{'ABCDE'[i]}</span>{c}
            </div>
          );
        })}
      </div>
      <Chime start={L(7) + scene.lines[7].frames - 22} />
    </>
  );
};

// ---------- s2-nine ----------
const Nine: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const s = 1 - 0.62 * ease(f, 24, 40);
  const ty = 290 - ease(f, 24, 40) * 170;
  const gridAppear = () => -1;
  return (
    <>
      <div style={{ position: 'absolute', left: 110, top: ty, transform: `scale(${s})`, transformOrigin: '0 0' }}>
        <Ladder appear={gridAppear} arrowsTo={0} greenAt={0} amberAt={0} dimAt={0} />
      </div>
      <Win from={L(1)} to={L(2, 0.02)}>
        <div style={{ position: 'absolute', left: 960, top: 470, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 28, fontSize: 80, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, L(1, 0.05), 10) }}>
          <span style={{ color: TOP }}>Σ = 9</span><span style={{ color: C.muted }}>→</span><span style={{ color: BOT }}>multiple of 9</span>
        </div>
        <Label x={960} y={640} start={L(1, 0.6)} size={56} color={C.muted} center>126: Σ = 9, and 126 = 9 × 14</Label>
      </Win>
      <Eq x={960} y={460} start={L(2, 0.2)} tex={T`\text{fold} = 9 \times \square`} size={90} center />
      <Eq x={960} y={620} start={L(2, 0.55)} tex={T`\text{fold} = 37k + 6`} size={90} center />
    </>
  );
};

// ---------- s2-steps ----------
const Steps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const nodes = [6, 43, 80, 117];
  const rem = [6, 7, 8, 0];
  const nx = (i: number) => 330 + i * 420;
  return (
    <>
      <Win from={0} to={L(3, 0.02)}>
        <div style={{ position: 'absolute', left: 960, top: 110, transform: 'translateX(-50%)', display: 'flex' }}>
          <Piece tex={T`37 = 36 + 1`} size={100} start={L(0, 0.25)} />
        </div>
        <Label x={960 + 60} y={252} start={L(0, 0.55)} size={52} color={BOT} center>36 is a multiple of 9</Label>
      </Win>
      <Win from={L(1)} to={L(3, 0.02)}>
        {nodes.map((n, i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: nx(i) - 85, top: 400, width: 170, height: 90, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `6px solid ${INK}`, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, L(1, 0.05 + i * 0.22))})`, opacity: ease(f, L(1, 0.05 + i * 0.22), 6) }}>{n}</div>
            <Label x={nx(i)} y={510} start={L(1, 0.12 + i * 0.22)} size={48} color={AMB} center>÷9 → {rem[i]}</Label>
            {i < 3 && (
              <>
                <Label x={nx(i) + 210} y={405} start={L(1, 0.16 + i * 0.22)} size={52} color={BOT} center>+37</Label>
                <Label x={nx(i) + 210} y={520} start={L(1, 0.22 + i * 0.22)} size={52} color={AMB} center>+1</Label>
              </>
            )}
          </div>
        ))}
        <Label x={960} y={600} start={L(1, 0.85)} size={52} color={C.muted} center>+1 per jump</Label>
      </Win>
      <Eq x={960} y={690} start={L(2, 0.3)} end={L(3, 0.02)} tex={T`6 + 3 \times 37 = 117 = 9 \times 13`} size={64} center />
      <Win from={L(3)}>
        <Eq x={960} y={140} start={L(3, 0.3)} tex={T`9 \times 37 = 333`} size={110} center />
      </Win>
      <Label x={960} y={320} start={L(3, 0.55)} end={L(4, 0.02)} size={60} color={C.muted} center>then jump by 333 at a time</Label>
      <Win from={L(4)}>
        {[117, 450, 783].map((n, i) => (
          <div key={i} style={{ position: 'absolute', left: 330 + i * 420 - 90, top: 400, width: 180, height: 100, boxSizing: 'border-box', borderRadius: 28, background: '#fff', border: `7px solid ${BOT}`, fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, L(4, 0.1 + i * 0.18))})`, opacity: ease(f, L(4, 0.1 + i * 0.18), 6) }}>{n}</div>
        ))}
        {[0, 1, 2].map((i) => <Label key={i} x={330 + i * 420 + 210} y={408} start={L(4, 0.2 + i * 0.18)} size={52} color={BOT} center>+333</Label>)}
        <div style={{ position: 'absolute', left: 330 + 3 * 420 - 90, top: 400, width: 180, height: 100, boxSizing: 'border-box', borderRadius: 28, background: '#eef0f6', border: `7px dashed ${GREY}`, fontSize: 60, fontWeight: 900, color: GREY, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, L(4, 0.6), 8) }}>1116</div>
        <Label x={330 + 3 * 420} y={515} start={L(4, 0.68)} size={52} color={RED} center>over 999</Label>
      </Win>
      <Chip x={960} y={640} start={L(5, 0.45)} color={AMB} size={60} center soft>long list → let 9 filter</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; h: number; letter: string; val: string; start: number; children: React.ReactNode }> = ({ y, h, letter, val, start, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: 100, top: y + (1 - p) * 20, width: 1720, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 28, opacity: p, boxShadow: '0 6px 20px rgba(239,67,67,0.14)', display: 'flex', alignItems: 'center', gap: 30, padding: '0 26px' }}>
      <div style={{ flex: 'none', width: 220, height: h - 36, borderRadius: 20, background: RED, color: '#fff', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>{letter} <span>{val}</span></div>
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 4, whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const sx = ease(f, L(6, 0.25), 14);
  const row = (start: number, tex: string, size = 56) => (
    <div style={{ opacity: ease(f, start, 10) }}><Tex tex={tex} size={size} /></div>
  );
  return (
    <>
      <TrapCard y={110} h={100} letter="A" val="30" start={L(0, 0.2)}>
        {row(L(0, 0.3), T`\text{only fold } 450:\quad 5 \times 6 \times 1 = 30`)}
      </TrapCard>
      <TrapCard y={222} h={100} letter="B" val="32" start={L(1, 0.2)}>
        {row(L(1, 0.3), T`\text{only fold } 117:\quad 2 \times 2 \times 8 = 32`)}
      </TrapCard>
      <TrapCard y={334} h={190} letter="C" val="60" start={L(2, 0.2)}>
        {row(L(2, 0.3), T`\text{top half never } 000:\quad 62 - 2 = 60`)}
        {row(L(3, 0.2), T`\text{missed: } 000\,117 = 117 \text{ and } 000\,450 = 450`, 52)}
      </TrapCard>
      <TrapCard y={536} h={190} letter="E" val="350" start={L(4, 0.2)}>
        <div style={{ opacity: ease(f, L(4, 0.3), 10), display: 'flex', alignItems: 'center', gap: 16 }}>
          <Tex tex={T`\text{also counts fold}`} size={56} />
          <span style={{ position: 'relative', display: 'inline-block' }}>
            <Tex tex={T`783`} size={56} color={AMB} />
            <span style={{ position: 'absolute', left: -6, top: '50%', width: `${sx * 112}%`, height: 8, borderRadius: 4, background: RED, transform: 'translateY(-50%)' }} />
          </span>
        </div>
        {row(L(5, 0.15), T`8 \times 9 \times 4 = 288 \qquad 62 + 288 = 350`)}
      </TrapCard>
      <Label x={960} y={760} start={L(6, 0.35)} size={56} color={RED} center>a fold's digits add to 9, never 18</Label>
    </>
  );
};

// ---------- variant ----------
const VROWS = [
  T`\text{Positive integers less than } 1{,}000{,}000`,
  T`\text{whose digits add up to } 9`,
  T`\text{and that are divisible by } 37`,
];
const VCard: React.FC<{ x: number; y: number; w: number; size: number; rowStart: number[]; hlAt?: number }> = ({ x, y, w, size, rowStart, hlAt = INF }) => {
  const f = useCurrentFrame();
  const rh = Math.round(size * 1.6);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${C.line}`, borderRadius: 30, padding: '18px 26px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {VROWS.map((r, i) => {
        const on = i === 2 ? ease(f, hlAt, 12) : 0;
        return (
          <div key={i} style={{ height: rh, display: 'flex', alignItems: 'center', padding: '0 16px', borderRadius: 18, whiteSpace: 'nowrap', opacity: ease(f, rowStart[i], 10), background: `rgba(12,194,129,${0.22 * on})` }}>
            <Tex tex={r} size={size} color={on > 0.5 ? '#067a52' : INK} />
          </div>
        );
      })}
      <div style={{ padding: '6px 16px', fontSize: size, fontWeight: 900, color: C.muted, opacity: ease(f, rowStart[2] + 10, 10) }}>How many?</div>
    </div>
  );
};
const VariantQ: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return <VCard x={220} y={150} w={1480} size={64} rowStart={[4, L(0, 0.45), L(1, 0.05)]} hlAt={L(1, 0.35)} />;
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={150} w={1200} size={50} rowStart={[0, 0, 0]} hlAt={0} />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

const VariantA: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const gx = [230, 745, 1260];
  const e = L(4, 0.2);
  return (
    <>
      <Eq x={960} y={130} start={L(0, 0.3)} end={L(3)} tex={T`9 \times 37 = 333`} size={100} center />
      <Label x={960} y={285} start={L(0, 0.6)} end={L(1)} size={56} color={C.muted} center>the fold is a multiple of 333</Label>
      <Win from={L(1)} to={L(3, 0.02)}>
        {[['333', 560, 0], ['666', 960, 1], ['999', 1360, 2]].map(([n, x, i]) => (
          <div key={n as string}>
            <div style={{ position: 'absolute', left: (x as number) - 110, top: 330, width: 220, height: 110, boxSizing: 'border-box', borderRadius: 30, background: '#fff', border: `7px solid ${BOT}`, fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center',
              transform: `scale(${pop(f, L(1, 0.15 + (i as number) * 0.25))})`, opacity: (ease(f, L(1, 0.15 + (i as number) * 0.25), 6)) * (i === 0 ? 1 : 1 - 0.6 * ease(f, L(2, 0.7), 10)) }}>{n}</div>
          </div>
        ))}
        <Label x={560} y={470} start={L(2, 0.15)} size={60} color={OK} center>Σ = 9 ✓</Label>
        <Label x={960} y={470} start={L(2, 0.4)} size={60} color={RED} center>Σ = 18 ✗</Label>
        <Label x={1360} y={470} start={L(2, 0.65)} size={60} color={RED} center>Σ = 27 ✗</Label>
      </Win>
      <Win from={L(3)}>
        {gx.map((x, g) => (
          <div key={g}>
            <Label x={x + 224} y={180} start={L(3, 0.1 + g * 0.15)} size={56} color={AMB} center>Σ = 3</Label>
            {[0, 1, 2, 3].map((k) => <Pair key={k} x={x + k * 118 - 0} y={270} a={String(k)} b={String(3 - k)} start={L(3, 0.25 + g * 0.2 + k * 0.05)} w={104} fromX={0} />)}
          </div>
        ))}
        <Label x={960} y={420} start={L(3, 0.8)} size={56} color={OK} center>4 ways in each column</Label>
      </Win>
      <Eq x={700} y={540} start={e} tex={T`4 \times 4 \times 4 = 64`} size={110} center />
      <Win from={e + 40}>
        <div style={{ position: 'absolute', left: 1300, top: 530, width: 300, height: 140, boxSizing: 'border-box', borderRadius: 70, background: OK, color: '#fff', fontSize: 88, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, e + 40)})`, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>64</div>
      </Win>
      <Chime start={L(4) + scene.lines[4].frames - 22} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const x = 540;
  const colX = (i: number) => x + i * (W + G) + W / 2;
  return (
    <>
      <Win from={0} to={L(1, 0.02)}>
        <Eq x={960} y={170} start={8} tex={T`1000 = 999 + 1`} size={100} center />
        <Eq x={960} y={350} start={L(0, 0.45)} tex={T`\text{number} \;\to\; \textcolor{#7b61ff}{\text{top}} + \textcolor{#0cc281}{\text{bottom}}`} size={80} center />
        <Chip x={960} y={520} start={L(0, 0.7)} color={OK} size={60} center soft>same remainder ÷37</Chip>
      </Win>
      <Win from={L(1)} to={L(2, 0.02)}>
        <Trio x={x} y={150} digits="201" color={TOP} start={L(1, 0.05)} />
        <Trio x={x} y={300} digits="204" color={BOT} start={L(1, 0.12)} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}><line x1={x - 10} y1={448} x2={x + TW + 10} y2={448} stroke={INK} strokeWidth={6} strokeLinecap="round" /></svg>
        {[0, 1, 2].map((i) => <Label key={i} x={colX(i)} y={470} start={L(1, 0.4 + i * 0.1)} size={52} color={AMB} center>≤ 9</Label>)}
        <Chip x={1180} y={230} start={L(1, 0.3)} color={TOP} size={60}>Σ = 9</Chip>
        <Label x={1180} y={360} start={L(1, 0.5)} size={64} color={OK}>no carries</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: QuestionScene,
  asked: Asked,
  try1: Pause,
  's1-fact': Fact,
  's1-fold': Fold,
  's1-nocarry': NoCarry,
  's1-list': ListScene,
  's1-unfold': Unfold,
  's2-nine': Nine,
  's2-steps': Steps,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Pause2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): six blank boxes, the purple top half folding onto the green bottom half. No answer, no choices.
export const Thumb: React.FC = () => {
  const bw = 90, bh = 112, bg = 8;
  const trioW = 3 * bw + 2 * bg;
  const box = (c: string, k: string) => (
    <div key={k} style={{ width: bw, height: bh, boxSizing: 'border-box', borderRadius: 20, border: `7px solid ${c}`, background: c + '1f', fontSize: 70, fontWeight: 900, color: c, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Fewer', <span key="t">Than <span style={{ color: RED }}>50?</span></span>]}>
      <div style={{ width: 640, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <svg width={640} height={150} viewBox="0 0 640 150">
          <path d="M 150 140 C 150 -10, 490 -10, 480 120" fill="none" stroke={TOP} strokeWidth={16} strokeLinecap="round" />
          <path d="M 446 100 L 482 140 L 512 96" fill="none" stroke={TOP} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div style={{ display: 'flex', gap: 36 }}>
          <div style={{ display: 'flex', gap: bg, width: trioW }}>{[0, 1, 2].map((i) => box(TOP, 't' + i))}</div>
          <div style={{ display: 'flex', gap: bg, width: trioW }}>{[0, 1, 2].map((i) => box(BOT, 'b' + i))}</div>
        </div>
        <div style={{ display: 'flex', gap: 24, marginTop: 36 }}>
          <div style={{ background: '#fff', border: `6px solid ${TOP}`, borderRadius: 999, padding: '2px 30px', fontSize: 64, fontWeight: 900, color: TOP, whiteSpace: 'nowrap' }}>Σ = 9</div>
          <div style={{ background: '#fff', border: `6px solid ${BOT}`, borderRadius: 999, padding: '2px 30px', fontSize: 64, fontWeight: 900, color: BOT, whiteSpace: 'nowrap' }}>÷37 → 6</div>
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
