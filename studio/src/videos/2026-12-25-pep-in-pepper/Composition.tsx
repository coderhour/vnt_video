import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-pep-in-pepper';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const NEVER = 1e9;
const PURPLE = '#7b61ff';
const GREEN = '#0cc281';
const GREY = '#9aa1b0';
const RED = '#ef4343';
const AMBER = '#f5a524';
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
const tG = (s: string) => `{\\color{#21c45d}${s}}`;

// ---------------------------------------------------------------- basic bits
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);

const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 1000, weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, textAlign: 'center', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; solid?: boolean; end?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 44, solid, end, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 700, top: y, width: 1400, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <div style={{ whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>{children}</div>
    </div>
  );
};

const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; w?: number }> = ({ x, y, tex, start, end, size = 56, color, w = 1700 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: 800 }}>{children}</span>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
const endOf = (scene: Scene, i: number) => scene.lines[i].from + scene.lines[i].frames - 14;

const Mk: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  if (s <= 0.01) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={C.green} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const Badge: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  if (s <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x - 300, top: y, width: 600, display: 'flex', justifyContent: 'center', transform: `scale(${s})` }}>
      <div style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '20px 40px', minWidth: 230, justifyContent: 'center', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );
};

// ---------------------------------------------------------------- tiles
const LC: Record<string, { bg: string; fg: string }> = {
  P: { bg: GREEN, fg: '#fff' }, E: { bg: PURPLE, fg: '#fff' }, R: { bg: AMBER, fg: '#333' },
  A: { bg: '#f5c518', fg: '#333' }, N: { bg: PURPLE, fg: '#fff' }, B: { bg: GREY, fg: '#fff' }, S: { bg: GREY, fg: '#fff' },
};
const tx = (k: number, n = 6, s = 130, cx = 960) => cx + (s + 16) * (k - (n - 1) / 2);
const cnt = (w: string) => range(Math.max(0, w.length - 2)).filter((i) => w.slice(i, i + 3) === 'PEP').length;

const Tile: React.FC<{ cx: number; cy: number; s: number; ch?: string; op?: number; ring?: string; dashed?: boolean; glow?: number; num?: string }> = ({ cx, cy, s, ch, op = 1, ring, dashed, glow = 0, num }) => {
  const col = ch ? LC[ch] : undefined;
  return (
    <g opacity={op}>
      {glow > 0 && <rect x={cx - s / 2 - 12} y={cy - s / 2 - 12} width={s + 24} height={s + 24} rx={s * 0.22} fill="none" stroke={AMBER} strokeWidth={10} opacity={glow} />}
      <rect x={cx - s / 2} y={cy - s / 2} width={s} height={s} rx={s * 0.18} fill={col ? col.bg : '#fff'} stroke={ring ?? (col ? 'none' : C.line)} strokeWidth={ring ? 8 : 5} strokeDasharray={dashed ? '14 10' : undefined} />
      {col && <text x={cx} y={cy + s * 0.24} textAnchor="middle" fontSize={s * 0.66} fontWeight={900} fill={col.fg}>{ch}</text>}
      {!col && num && <text x={cx} y={cy + s * 0.2} textAnchor="middle" fontSize={s * 0.55} fontWeight={800} fill={GREY}>{num}</text>}
    </g>
  );
};

/** Static row of tiles (word) or blanks. */
const Row: React.FC<{ word?: string; n?: number; cy: number; s?: number; cx?: number; start?: number; end?: number; ring?: number[]; ringColor?: string; glow?: Record<number, number> }> = ({ word, n = 6, cy, s = 130, cx = 960, start = -999, end, ring = [], ringColor = GREEN, glow = {} }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      {range(n).map((k) => <Tile key={k} cx={tx(k, n, s, cx)} cy={cy} s={s} ch={word?.[k]} ring={ring.includes(k) ? ringColor : undefined} glow={glow[k] ?? 0} />)}
    </g>
  );
};

/** Row whose tiles hop to new orders. stops: [frame, order] with order[pos] = tile index. tags[j] sits under tile j. */
const Hop: React.FC<{ word: string; cy: number; s?: number; stops: [number, number[]][]; tags?: string[]; start?: number; end?: number; ring?: number[]; ringAt?: number }> = ({ word, cy, s = 130, stops, tags, start = -999, end, ring = [], ringAt = NEVER }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const n = word.length;
  const rp = ease(f, ringAt, 10);
  return (
    <g opacity={o}>
      {range(n).map((j) => {
        let pos = j, prev = j, hop = 0;
        for (const [t, order] of stops) {
          const np = order.indexOf(j);
          if (np !== prev) {
            const q = ease(f, t + j * 2, 16);
            if (f >= t + j * 2) { pos = prev + (np - prev) * q; hop = Math.sin(Math.PI * q) * 46; }
            prev = np;
          }
        }
        const x = tx(pos, n, s);
        const final = Math.round(pos);
        return (
          <g key={j}>
            <Tile cx={x} cy={cy - hop} s={s} ch={word[j]} ring={ring.includes(final) && rp > 0 ? GREEN : undefined} />
            {tags && <text x={x} y={cy + s / 2 + 50} textAnchor="middle" fontSize={46} fontWeight={800} fill={C.muted}>{tags[j]}</text>}
          </g>
        );
      })}
    </g>
  );
};

/** Window around three tiles; stops [frame, spot (1-based)] , tween 10 frames. */
const Win: React.FC<{ cy: number; s?: number; n?: number; cx?: number; stops: [number, number][]; end?: number; bad?: boolean }> = ({ cy, s = 130, n = 6, cx = 960, stops, end, bad }) => {
  const f = useCurrentFrame();
  const o = win(f, stops[0][0], end);
  if (o <= 0) return null;
  let cur = stops[0][1];
  for (let i = 1; i < stops.length; i++) cur += (stops[i][1] - stops[i - 1][1]) * ease(f, stops[i][0], 10);
  const x = tx(cur, n, s, cx);
  const w = 3 * s + 32 + 28;
  const col = bad ? RED : GREEN;
  return <rect x={x - w / 2} y={cy - s / 2 - 20} width={w} height={s + 40} rx={26} fill={bad ? 'rgba(239,67,67,0.08)' : 'none'} stroke={col} strokeWidth={9} strokeDasharray={bad ? '16 12' : undefined} opacity={o} />;
};

/** Bracket over (up) or under (down) tiles a..b of an n-tile row. */
const Br: React.FC<{ a: number; b: number; n?: number; cx?: number; cy: number; s: number; dir: 'up' | 'down'; start: number; end?: number; color?: string }> = ({ a, b, n = 6, cx = 960, cy, s, dir, start, end, color = GREEN }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const x1 = tx(a, n, s, cx) - s / 2, x2 = tx(b, n, s, cx) + s / 2;
  const y = dir === 'up' ? cy - s / 2 - 8 : cy + s / 2 + 8;
  const d = dir === 'up' ? `M ${x1} ${y} V ${y - 22} H ${x2} V ${y}` : `M ${x1} ${y} V ${y + 22} H ${x2} V ${y}`;
  return <path d={d} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
};

/** Mini card: a word on a white card, letters ~36 px (texture). hl = [from, to] tile indices. */
const Card: React.FC<{ word?: string; cx: number; cy: number; start?: number; end?: number; hl?: [number, number]; ring?: string; rot?: number; tally?: number; tallyAt?: number; dim?: number }> = ({ word, cx, cy, start = -999, end, hl, ring, rot = 0, tally, tallyAt = NEVER, dim = 1 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end) * dim;
  if (o <= 0) return null;
  const s = 36, p = 40, w = 6 * p + 12, h = s + 22;
  return (
    <g opacity={o} transform={`translate(${cx} ${cy}) rotate(${rot})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill="#fff" stroke={ring ?? C.line} strokeWidth={ring ? 8 : 4} />
      {hl && <rect x={-w / 2 + 6 + hl[0] * p - 2} y={-h / 2 + 4} width={(hl[1] - hl[0] + 1) * p + 2} height={h - 8} rx={10} fill="rgba(12,194,129,0.28)" stroke={GREEN} strokeWidth={4} />}
      {range(6).map((k) => {
        const ch = word?.[k];
        return ch ? <Tile key={k} cx={-w / 2 + 6 + p / 2 + k * p} cy={0} s={s} ch={ch} /> : null;
      })}
      {tally !== undefined && f >= tallyAt && (
        <g transform={`translate(${w / 2 - 6} ${-h / 2 - 4})`}>
          <circle r={30} fill={tally === 2 ? GREEN : tally === 0 ? GREY : PURPLE} />
          <text y={17} textAnchor="middle" fontSize={44} fontWeight={900} fill="#fff">{tally}</text>
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------- choices + question card
const CHOICES = ['\\dfrac{1}{5}', '\\dfrac{3}{10}', '\\dfrac{2}{5}', '\\dfrac{1}{2}', '\\dfrac{4}{5}'];
const Choices5: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; gap?: number; pulse?: (i: number) => number; always?: boolean }> = ({ x, y, start, size = 60, gap = 28, pulse, always }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((t, i) => {
        const pl = pulse ? ease(f, pulse(i), 10) * (1 - ease(f, pulse(i) + 10, 10)) : 0;
        return (
          <div key={i} style={{ ...(always ? {} : fadeUp(f, start(i), 10)), background: C.card, color: C.ink, borderRadius: 20, padding: '18px 24px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', border: `4px solid ${pl > 0.02 ? PURPLE : 'transparent'}`, transform: `scale(${1 + 0.08 * pl})` }}>
            <span style={{ color: C.muted, fontSize: size * 0.7, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={size} />
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size: number; hl?: number[] }> = ({ x, y, w, size, hl = [] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    The letters of PEPPER are arranged in a <Hl on={hl[0] ?? NEVER}>random order</Hl>, with each different arrangement <Hl on={hl[1] ?? NEVER}>equally likely</Hl>. What is the <Hl on={hl[2] ?? NEVER}>expected number</Hl> of times <Hl on={hl[3] ?? NEVER}>PEP</Hl> appears as three letters in a row? (For example, PEPEPR counts 2.)
  </div>
);

const VCard: React.FC<{ x: number; y: number; w: number; size: number; start?: number }> = ({ x, y, w, size, start = -999 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 12) }}>
      The seven letters of BANANAS are arranged at random, with each different arrangement equally likely. What is the expected number of times ANA appears as three letters in a row?
    </div>
  );
};

// ============================================================ intro
const SHUF = [5, 0, 1, 2, 3, 4]; // R P E P P E from P E P P E R
const Intro: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const cross = ease(f, a(1, 0.68), 10);
  return (
    <>
      <Svg>
        <Hop word="PEPPER" cy={330} stops={[[a(0, 0.12), SHUF]]} />
        <rect x={tx(1) - 65 - 8} y={330 - 65 - 12} width={3 * 146 - 16 + 16} height={154} rx={24} fill="none" stroke={GREEN} strokeWidth={10} opacity={ease(f, a(0, 0.72), 10)} />
        {/* outline sits on tiles 2-4 once shuffled */}
      </Svg>
      <TexRow x={960} y={480} w={600} size={128} tex={'\\dfrac{3}{10}'} color={C.ink} start={a(1, 0.12)} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d="M 800 490 L 1120 790 M 1120 490 L 800 790" stroke={RED} strokeWidth={16} strokeLinecap="round" strokeDasharray={1} pathLength={1} opacity={cross} style={{ strokeDasharray: 1, strokeDashoffset: 1 - cross }} />
      </svg>
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const c2 = ease(f, a(2, 0.55), 10);
  return (
    <>
      <QCard x={90} y={90} w={1740} size={44} hl={[a(0, 0.35), a(0, 0.75), a(1, 0.3), a(1, 0.75)]} />
      <Svg>
        <Row word="PEPEPR" cy={430} s={110} cx={760} start={a(2, 0.15)} />
        <Br a={0} b={2} cx={760} cy={430} s={110} dir="up" start={a(2, 0.4)} />
        <Br a={2} b={4} cx={760} cy={430} s={110} dir="down" start={a(2, 0.55)} />
      </Svg>
      <Lbl x={1470} y={380} w={500} size={72} color={GREEN} weight={900} start={a(2, 0.6)}>counts 2</Lbl>
      <Choices5 x={90} y={590} start={() => 0} size={60} gap={28} always pulse={(i) => a(3, 0.15 + i * 0.16)} />
      <div style={{ display: 'none' }}>{c2}</div>
    </>
  );
};

// ============================================================ asked
const FAN = ['EEPPPR', 'PEPPER', 'PRPEPE', 'PEPEPR', 'RPEPEP', 'PPPEER', 'EPRPEP', 'ERPPEP'];
const Asked: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const fx = (k: number) => 420 + (k % 4) * 360;
  const fy = (k: number) => 300 + Math.floor(k / 4) * 140;
  const rot = [-4, 3, -2, 4, 3, -3, 2, -4];
  return (
    <>
      <QCard x={110} y={90} w={1700} size={30} />
      <Svg>
        {FAN.map((w, k) => <Card key={k} word={w} cx={fx(k)} cy={fy(k) + 60} rot={rot[k]} start={a(1, 0.45 + k * 0.05)} end={a(3, 0)} tally={cnt(w)} tallyAt={a(2, 0.15 + k * 0.05)} />)}
        <Row word="PEPEPR" cy={420} s={130} start={a(3, 0.05)} />
        <Br a={0} b={2} cy={420} s={130} dir="up" start={a(3, 0.3)} />
        <Br a={2} b={4} cy={420} s={130} dir="down" start={a(3, 0.55)} />
        <Tile cx={tx(2)} cy={420} s={130} ch="P" glow={ease(useCurrentFrame(), a(3, 0.8), 10)} op={ease(useCurrentFrame(), a(3, 0.8), 10)} />
      </Svg>
      <Chip x={960} y={560} start={a(1, 0.2)} end={a(3, 0)} color={PURPLE} solid size={52}>expected number = average</Chip>
      <Lbl x={960} y={650} w={1500} size={56} color={C.ink} start={a(2, 0.45)} end={a(3, 0)}>total PEPs ÷ number of cards</Lbl>
      <Lbl x={960} y={600} w={900} size={52} color={GREEN} start={a(3, 0.55)}>PEP here, and again here</Lbl>
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={110} y={100} w={1500} size={40} />
    <Choices5 x={110} y={560} start={() => 0} always size={52} gap={20} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ============================================================ sol1-cards
const WALL = range(60);
const Sol1Cards: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Lbl x={960} y={90} w={1000} size={72} color={PURPLE} weight={900} start={a(0, 0.15)} end={a(1, 0)}>How many cards?</Lbl>
      <Svg>
        <Hop word="PEPPER" cy={360} start={a(1, 0.05)} end={a(4, 0.02)} tags={['P₁', 'E₁', 'P₂', 'P₃', 'E₂', 'R']}
          stops={[[a(2, 0.12), [2, 1, 3, 0, 4, 5]], [a(2, 0.42), [3, 1, 0, 2, 4, 5]], [a(2, 0.72), [0, 1, 2, 3, 4, 5]], [a(3, 0.15), [0, 4, 2, 3, 1, 5]], [a(3, 0.6), [0, 1, 2, 3, 4, 5]]]} />
        {WALL.map((k) => <rect key={k} x={285 + (k % 10) * 150 - 66} y={230 + Math.floor(k / 10) * 78 - 28} width={132} height={56} rx={12} fill="#fff" stroke={C.line} strokeWidth={4} opacity={win(useCurrentFrame(), a(4, 0.55) + (k % 10) * 2 + Math.floor(k / 10) * 3)} />)}
      </Svg>
      <TexRow x={960} y={560} w={1000} size={64} tex={'6 \\cdot 5 \\cdot 4 \\cdot 3 \\cdot 2 \\cdot 1 = 720'} start={a(1, 0.55)} end={a(4, 0)} />
      <TexRow x={620} y={680} w={600} size={64} tex={'3 \\cdot 2 \\cdot 1 = 6'} color={GREEN} start={a(2, 0.55)} end={a(4, 0)} />
      <TexRow x={1300} y={680} w={600} size={64} tex={'2 \\cdot 1 = 2'} color={PURPLE} start={a(3, 0.5)} end={a(4, 0)} />
      <TexRow x={560} y={100} w={800} size={60} tex={'6 \\times 2 = 12'} start={a(4, 0.1)} />
      <TexRow x={1340} y={100} w={1000} size={60} tex={`720 \\div 12 = ${tG('60')} \\text{ cards}`} start={a(4, 0.45)} />
      <svg style={{ position: 'absolute', left: 0, top: 0, display: 'none' }} />
    </>
  );
};

// ============================================================ sol1-spots
const Sol1Spots: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const CY = 360;
  return (
    <>
      <Svg>
        <Row cy={CY} />
        {range(6).map((k) => <text key={k} x={tx(k)} y={CY + 130} textAnchor="middle" fontSize={52} fontWeight={800} fill={C.muted}>{k + 1}</text>)}
        {range(4).map((k) => <circle key={k} cx={tx(k)} cy={CY + 185} r={14} fill={GREEN} opacity={win(f, a(0, 0.36 + k * 0.17)) * 0.55} />)}
        <rect x={tx(6) - 65} y={CY - 65} width={130} height={130} rx={24} fill="none" stroke={GREY} strokeWidth={5} strokeDasharray="14 10" opacity={win(f, a(1, 0.1), a(1, 0.65))} />
        <Win cy={CY} stops={[[a(0, 0.32), 1], [a(0, 0.52), 2], [a(0, 0.7), 3], [a(0, 0.88), 4]]} end={a(1, 0.1)} />
        <Win cy={CY} bad stops={[[a(1, 0.12), 5]]} end={a(1, 0.62)} />
      </Svg>
      <Lbl x={tx(5.5)} y={CY - 205} w={900} size={48} color={RED} start={a(1, 0.3)} end={a(1, 0.62)}>runs off the end</Lbl>
      <Chip x={960} y={640} start={a(1, 0.7)} color={GREEN} solid size={64}>4 spots</Chip>
      <TexRow x={960} y={750} w={800} size={52} tex={'6 - 3 + 1 = 4'} start={a(1, 0.82)} />
    </>
  );
};

// ============================================================ sol1-fill + double (shared grid)
const GRID: string[][] = [
  ['PEPPER', 'PEPPRE', 'PEPEPR', 'PEPERP', 'PEPRPE', 'PEPREP'],
  ['PPEPER', 'PPEPRE', 'EPEPPR', 'EPEPRP', 'RPEPPE', 'RPEPEP'],
  ['PEPEPR', 'PRPEPE', 'EPPEPR', 'ERPEPP', 'RPPEPE', 'REPEPP'],
  ['PERPEP', 'PREPEP', 'EPRPEP', 'ERPPEP', 'RPEPEP', 'REPPEP'],
];
const gx = (c: number) => 456 + c * 258;
const gy = (r: number) => 465 + r * 72;
const GRIDLABELS = ['spot 1', 'spot 2', 'spot 3', 'spot 4'];
const GridRows: React.FC<{ rowStart: number[]; rowEnd?: number; dim?: number; ringCells?: [number, number][]; ringAt?: number }> = ({ rowStart, rowEnd, dim = 1, ringCells = [], ringAt = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <>
      {GRID.map((row, r) => row.map((w, c) => (
        <Card key={`${r}-${c}`} word={w} cx={gx(c)} cy={gy(r)} hl={[r, r + 2]} start={rowStart[r] + c * 4} end={rowEnd} dim={ringCells.some(([rr, cc]) => rr === r && cc === c) && f >= ringAt ? 1 : dim}
          ring={ringCells.some(([rr, cc]) => rr === r && cc === c) && f >= ringAt ? PURPLE : undefined} />
      )))}
      {GRIDLABELS.map((t, r) => (
        <text key={t} x={200} y={gy(r) + 17} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.ink} opacity={win(f, rowStart[r]) * dim * (rowEnd ? 1 - ease(f, rowEnd, 8) : 1)}>{t}</text>
      ))}
    </>
  );
};

const Sol1Fill: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const PCX = 720, PY = 220, PS = 100, SY = 355, SS = 80;
  const off = (f < a(3, 0.15) ? 0 : 1) + ease(f, a(3, 0.15), 14) * 0 + 0;
  // PEP window offset along the places row: 0 -> 1 (line 3) -> 2 -> 3 (line 4)
  const o = ease(f, a(3, 0.15), 16) + ease(f, a(4, 0.12), 16) + ease(f, a(4, 0.5), 16);
  void off;
  const drop = ease(f, a(0, 0.35), 14);
  const SUP = 'PPPEER';
  const used = [0, 1, 3];
  const spx = (k: number) => tx(k, 6, SS, PCX) - (SS - 80) / 2;
  const lit = ease(f, a(1, 0.55), 10);
  const emp = ease(f, a(3, 0.45), 10);
  return (
    <>
      <Svg>
        {range(6).map((k) => {
          const inPep = k >= Math.round(o) && k <= Math.round(o) + 2 && drop > 0.5;
          const empty = !inPep;
          return <Tile key={k} cx={tx(k, 6, PS, PCX)} cy={PY} s={PS} dashed={empty && emp > 0.5 && f > a(3, 0.45)} ring={empty && emp > 0.5 && f > a(3, 0.45) ? AMBER : undefined} />;
        })}
        {range(3).map((k) => <Tile key={`d${k}`} cx={tx(k + o, 6, PS, PCX)} cy={PY - (1 - drop) * 90} s={PS} ch={'PEP'[k]} op={drop} />)}
        {range(6).map((k) => {
          const isUsed = used.includes(k);
          const dimv = isUsed ? 1 - 0.75 * ease(f, a(0, 0.65), 10) : 1;
          const leftover = !isUsed && lit > 0;
          return <Tile key={`s${k}`} cx={spx(k)} cy={SY} s={SS} ch={SUP[k]} op={dimv} ring={leftover ? AMBER : undefined} />;
        })}
        {[3, 4, 5].map((k, i) => <text key={k} x={tx(k, 6, PS, PCX)} y={PY - 68} textAnchor="middle" fontSize={56} fontWeight={900} fill={PURPLE} opacity={win(f, a(2, 0.28 + i * 0.2), a(3, 0.1))}>{3 - i}</text>)}
        <GridRows rowStart={[a(2, 0.75), a(3, 0.8), a(4, 0.2), a(4, 0.5)]} />
      </Svg>
      <TexRow x={1500} y={190} w={600} size={64} tex={'3 \\cdot 2 \\cdot 1 = 6'} start={a(2, 0.5)} />
      <TexRow x={960} y={742} w={1200} size={52} tex={`4 \\times 6 = ${tG('24')} \\text{ sightings}`} start={a(4, 0.62)} />
    </>
  );
};

const Sol1Double: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const ln = ease(f, a(0, 0.55), 14);
  return (
    <>
      <Svg>
        <GridRows rowStart={[-999, -999, -999, -999]} rowEnd={a(1, 0)} dim={0.35} ringCells={[[0, 2], [2, 0]]} ringAt={a(0, 0.45)} />
        <path d={`M ${gx(2) - 60} ${gy(0) + 34} L ${gx(0) + 60} ${gy(2) - 34}`} stroke={PURPLE} strokeWidth={8} strokeDasharray="14 10" opacity={ln * (1 - ease(f, a(1, 0), 8))} />
        <Row word="PEPEPR" cy={300} s={130} start={a(1, 0.05)} />
        <Br a={0} b={2} cy={300} s={130} dir="up" start={a(1, 0.2)} />
        <Br a={2} b={4} cy={300} s={130} dir="down" start={a(1, 0.4)} />
      </Svg>
      <Lbl x={960} y={540} w={1400} size={64} weight={900} start={a(1, 0.6)}>scores 2 = counted 2 times</Lbl>
      <Mk x={1560} y={525} start={a(1, 0.75)} size={80} />
    </>
  );
};

// ============================================================ sol1-answer
const Sol1Answer: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TexRow x={960} y={110} w={1400} size={76} tex={'\\dfrac{24 \\text{ sightings}}{60 \\text{ cards}}'} start={a(0, 0.35)} />
      <TexRow x={900} y={380} w={1200} size={84} tex={'\\dfrac{24}{60} = \\phantom{\\dfrac{2}{5}}'} start={a(1, 0.12)} />
      <TexRow x={900} y={380} w={1200} size={84} tex={`\\phantom{\\dfrac{24}{60} = }${tG('\\dfrac{2}{5}')}`} start={a(1, 0.58)} />
      <Lbl x={1560} y={430} w={600} size={48} color={C.muted} start={a(1, 0.4)}>÷ 12 top and bottom</Lbl>
      <Badge x={960} y={660} start={endOf(scene, 1) - 4}><span>C</span><Tex tex={'\\dfrac{2}{5}'} size={64} color="#fff" /></Badge>
      <Chime at={endOf(scene, 1)} />
    </>
  );
};

// ============================================================ sol2-one
const Sol2One: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const PY = 230, PS = 120;
  const bag = [['P', 0, 3], ['P', 1, -1], ['P', 2, 5], ['E', 3, 1], ['E', 4, -1], ['R', 5, -1]] as const;
  const bp = (i: number): [number, number] => [170 + (i % 3) * 100, 510 + Math.floor(i / 3) * 100];
  // [letter, bag index, place index, departure frame]
  const mv: [string, number, number, number][] = [['P', 0, 0, a(2, 0.55)], ['E', 3, 1, a(3, 0.55)], ['P', 1, 2, a(4, 0.55)]];
  void bag;
  const tokens = [['P', 0], ['P', 1], ['P', 2], ['E', 3], ['E', 4], ['R', 5]] as const;
  return (
    <>
      <Svg>
        <Row cy={PY} s={PS} />
        <Win cy={PY} s={PS} stops={[[a(0, 0.45), 1]]} />
        <rect x={110} y={450} width={340} height={210} rx={44} fill="#f3e3c3" stroke="#d2b98a" strokeWidth={6} opacity={win(f, a(1, 0.15))} />
        {tokens.map(([ch, i]) => {
          const m = mv.find((q) => q[1] === i);
          const [bx, by] = bp(i);
          let x = bx, y = by, s = 76;
          if (m) {
            const q = ease(f, m[3], 18);
            x = bx + (tx(m[2], 6, PS) - bx) * q; y = by + (PY - by) * q - Math.sin(Math.PI * q) * 40; s = 76 + (PS - 76) * q;
          }
          return <Tile key={i} cx={x} cy={y} s={s} ch={ch} op={win(f, a(1, 0.2) + i * 3)} />;
        })}
      </Svg>
      <Lbl x={280} y={668} w={300} size={44} color={C.muted} start={a(1, 0.3)}>bag</Lbl>
      <Chip x={1230} y={470} start={a(1, 0.55)} end={a(2, 0)} color={PURPLE} size={52}>1 card = 12 tile orders</Chip>
      <TexRow x={tx(0, 6, PS)} y={320} w={300} size={64} tex={'\\dfrac{3}{6}'} color={PURPLE} start={a(2, 0.7)} />
      <TexRow x={tx(1, 6, PS)} y={320} w={300} size={64} tex={'\\dfrac{2}{5}'} color={PURPLE} start={a(3, 0.7)} />
      <TexRow x={tx(2, 6, PS)} y={320} w={300} size={64} tex={'\\dfrac{2}{4}'} color={PURPLE} start={a(4, 0.7)} />
      <TexRow x={1250} y={600} w={1300} size={60} tex={`\\dfrac{3}{6} \\cdot \\dfrac{2}{5} \\cdot \\dfrac{2}{4} = \\dfrac{12}{120} = ${tG('\\dfrac{1}{10}')}`} start={a(5, 0.5)} />
    </>
  );
};

// ============================================================ sol2-add
const Sol2Add: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const CY = 290;
  const ss = [a(0, 0.25), a(0, 0.45), a(0, 0.65), a(0, 0.85)];
  const t1 = ease(f, a(2, 0.4), 22), t2 = ease(f, a(2, 0.65), 22);
  const bx = 1500, by = 280;
  const cntv = (t1 >= 1 ? 1 : 0) + (t2 >= 1 ? 1 : 0);
  return (
    <>
      <Svg>
        <Row cy={CY} end={a(2, 0)} />
        <Win cy={CY} stops={[[ss[0], 1], [ss[1], 2], [ss[2], 3], [ss[3], 4]]} end={a(2, 0)} />
        <Row word="PEPEPR" cy={CY} s={110} cx={700} start={a(2, 0.05)} end={a(3, 0)} />
        <Br a={0} b={2} cx={700} cy={CY} s={110} dir="up" n={6} start={a(2, 0.2)} end={a(3, 0)} />
        <Br a={2} b={4} cx={700} cy={CY} s={110} dir="down" n={6} start={a(2, 0.35)} end={a(3, 0)} />
        <g opacity={win(f, a(2, 0.15), a(3, 0))}>
          <rect x={bx - 130} y={by - 20} width={260} height={150} rx={26} fill="#fff" stroke={PURPLE} strokeWidth={6} />
          <text x={bx} y={by + 25} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.muted}>total</text>
          <text x={bx} y={by + 100} textAnchor="middle" fontSize={72} fontWeight={900} fill={PURPLE}>{cntv}</text>
        </g>
        {[[t1, tx(1, 6, 110, 700), CY - 100], [t2, tx(3, 6, 110, 700), CY + 100]].map(([q, sx, sy], i) => q > 0 && q < 1 ? (
          <g key={i} transform={`translate(${sx + (bx - sx) * q} ${sy + (by + 40 - sy) * q})`}>
            <circle r={36} fill={GREEN} /><text y={14} textAnchor="middle" fontSize={44} fontWeight={900} fill="#fff">+1</text>
          </g>
        ) : null)}
      </Svg>
      {range(4).map((k) => <TexRow key={k} x={tx(k)} y={CY + 95} w={300} size={64} tex={'\\dfrac{1}{10}'} color={PURPLE} start={ss[k] + 6} end={a(1, 0.9)} />)}
      <TexRow x={960} y={600} w={1300} size={72} tex={'\\dfrac{6}{60} = \\dfrac{1}{10}'} start={a(1, 0.45)} end={a(2, 0)} />
      <TexRow x={960} y={400} w={1500} size={72} tex={`4 \\times \\dfrac{1}{10} = \\dfrac{4}{10} = ${tG('\\dfrac{2}{5}')}`} start={a(3, 0.35)} />
      <Mk x={1480} y={410} start={a(3, 0.8)} size={72} />
      <Chime at={endOf(scene, 3)} />
      <div style={{ position: 'absolute', left: 160, top: 620, width: 1600, whiteSpace: 'nowrap', textAlign: 'center', fontSize: 56, fontWeight: 800, background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, a(4, 0.35), 12), opacity: win(f, a(4, 0.35)) }}>
        Too many arrangements to count? <span style={{ color: GREEN }}>Go spot by spot.</span>
      </div>
    </>
  );
};

// ============================================================ traps
const TrapCard: React.FC<{ letter: string; tex: string; start: number; end?: number }> = ({ letter, tex, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 560, top: 70, width: 800, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <div style={{ background: '#fff', border: `6px solid ${RED}`, borderRadius: 28, padding: '10px 50px', display: 'flex', alignItems: 'center', gap: 24, fontSize: 64, fontWeight: 900, color: RED }}>
        <span>{letter}</span><Tex tex={tex} size={56} color={RED} /><span style={{ fontSize: 64 }}>✗</span>
      </div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const CY = 360, S = 120;
  const L = [a(0, 0), a(1, 0), a(2, 0), a(3, 0), a(4, 0), a(5, 0)];
  const E = [L[1], L[2], L[3], L[4], L[5], 1e9];
  return (
    <>
      <TrapCard letter="B" tex={'\\dfrac{3}{10}'} start={L[0]} end={E[0]} />
      <TrapCard letter="D" tex={'\\dfrac{1}{2}'} start={L[1]} end={E[1]} />
      <TrapCard letter="A" tex={'\\dfrac{1}{5}'} start={L[2]} end={E[2]} />
      <TrapCard letter="E" tex={'\\dfrac{4}{5}'} start={L[3]} end={E[3]} />
      <Svg>
        {/* B: spots 2,3,4 only */}
        <Row cy={CY} s={S} start={L[0] + 6} end={E[0]} />
        <Win cy={CY} s={S} stops={[[a(0, 0.2), 2], [a(0, 0.35), 3], [a(0, 0.5), 4]]} end={E[0]} />
        {range(4).map((k) => <circle key={k} cx={tx(k, 6, S)} cy={CY + 105} r={14} fill={k === 0 ? 'none' : GREEN} stroke={k === 0 ? RED : 'none'} strokeWidth={5} strokeDasharray={k === 0 ? '8 6' : undefined} opacity={win(f, a(0, k === 0 ? 0.55 : 0.2 + k * 0.15), E[0])} />)}
        {/* D: spot 5 hangs off */}
        <Row cy={CY} s={S} start={L[1] + 6} end={E[1]} />
        <Win cy={CY} s={S} bad stops={[[a(1, 0.4), 5]]} end={E[1]} />
        <rect x={tx(6, 6, S) - S / 2} y={CY - S / 2} width={S} height={S} rx={22} fill="none" stroke={GREY} strokeWidth={5} strokeDasharray="14 10" opacity={win(f, a(1, 0.35), E[1])} />
        {range(5).map((k) => <circle key={k} cx={tx(k, 6, S)} cy={CY + 105} r={14} fill={k === 4 ? RED : GREEN} opacity={win(f, a(1, 0.1 + k * 0.05), E[1])} />)}
        {/* A: P E ? */}
        <Tile cx={tx(0, 3, 130)} cy={CY} s={130} ch="P" op={win(f, L[2] + 6, E[2])} />
        <Tile cx={tx(1, 3, 130)} cy={CY} s={130} ch="E" op={win(f, L[2] + 12, E[2])} />
        <g opacity={win(f, a(2, 0.55), E[2])}>
          <Tile cx={tx(2, 3, 130)} cy={CY} s={130} dashed ring={RED} num="?" />
        </g>
        {/* E: PE counted */}
        <Tile cx={tx(0, 2, 130)} cy={CY} s={130} ch="P" op={win(f, L[3] + 6, E[3])} />
        <Tile cx={tx(1, 2, 130)} cy={CY} s={130} ch="E" op={win(f, L[3] + 12, E[3])} />
        <rect x={tx(0, 2, 130) - 80} y={CY - 85} width={tx(1, 2, 130) - tx(0, 2, 130) + 160} height={170} rx={26} fill="none" stroke={RED} strokeWidth={9} opacity={win(f, a(3, 0.45), E[3])} />
        {/* the two cards that score 2 */}
        <Card word="PEPEPR" cx={700} cy={240} start={a(5, 0.5)} tally={2} tallyAt={a(5, 0.5)} rot={-2} />
        <Card word="RPEPEP" cx={1220} cy={240} start={a(5, 0.5)} tally={2} tallyAt={a(5, 0.5)} rot={2} />
      </Svg>
      <TexRow x={960} y={520} w={1300} size={64} tex={'3 \\times \\dfrac{1}{10} = \\dfrac{3}{10}'} color={RED} start={a(0, 0.45)} end={E[0]} />
      <TexRow x={960} y={690} w={1300} size={60} tex={'6 - 3 + 1 = 4'} start={a(0, 0.8)} end={E[0]} />
      <TexRow x={960} y={520} w={1300} size={64} tex={'5 \\times \\dfrac{1}{10} = \\dfrac{1}{2}'} color={RED} start={a(1, 0.45)} end={E[1]} />
      <TexRow x={960} y={520} w={1300} size={64} tex={'\\dfrac{3}{6} \\times \\dfrac{2}{5} = \\dfrac{1}{5}'} color={RED} start={a(2, 0.3)} end={E[2]} />
      <TexRow x={960} y={520} w={1300} size={64} tex={'4 \\times \\dfrac{1}{5} = \\dfrac{4}{5}'} color={RED} start={a(3, 0.25)} end={E[3]} />
      <Chip x={960} y={700} start={a(3, 0.55)} end={E[3]} color={RED} size={52}>counts PE, not PEP</Chip>
      <Chip x={960} y={330} start={a(4, 0.3)} end={E[4]} color={GREEN} solid size={60}>how many times (average) ✓</Chip>
      <Chip x={960} y={470} start={a(4, 0.6)} end={E[4]} color={RED} solid size={60}>at least once ✗</Chip>
      <TexRow x={960} y={540} w={1500} size={64} tex={'20 \\times 1 + 2 \\times 2 = 24'} start={a(5, 0.6)} />
      <Lbl x={960} y={400} w={1400} size={56} color={C.ink} start={a(5, 0.08)}>20 + 2 = 22 cards show PEP</Lbl>
          </>
  );
};

// ============================================================ variant
const Variant: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Svg><Row word="BANANAS" n={7} cy={560} s={130} start={a(0, 0.1)} /></Svg>
      <VCard x={110} y={100} w={1700} size={44} start={a(1, 0.02)} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={110} y={125} w={1250} size={46} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ============================================================ variant-answer
const VariantAnswer: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const PY = 220, PS = 120;
  const bp = (i: number): [number, number] => [150 + (i % 4) * 92, 530 + Math.floor(i / 4) * 92];
  const tokens = ['A', 'A', 'A', 'N', 'N', 'B', 'S'];
  const mv: [number, number, number][] = [[0, 0, a(1, 0.72)], [3, 1, a(2, 0.2)], [1, 2, a(2, 0.62)]]; // [token, place, frame]
  return (
    <>
      <Svg>
        <Row n={7} cy={PY} s={PS} />
        <Win n={7} cy={PY} s={PS} stops={[[a(0, 0.3), 1], [a(0, 0.45), 2], [a(0, 0.58), 3], [a(0, 0.7), 4], [a(0, 0.82), 5], [a(1, 0.0), 1]]} />
        <rect x={100} y={475} width={376} height={200} rx={44} fill="#f3e3c3" stroke="#d2b98a" strokeWidth={6} opacity={win(f, a(1, 0.05))} />
        {tokens.map((ch, i) => {
          const m = mv.find((q) => q[0] === i);
          const [bx, by] = bp(i);
          let x = bx, y = by, s = 70;
          if (m) {
            const q = ease(f, m[2], 18);
            x = bx + (tx(m[1], 7, PS) - bx) * q; y = by + (PY - by) * q - Math.sin(Math.PI * q) * 40; s = 70 + (PS - 70) * q;
          }
          return <Tile key={i} cx={x} cy={y} s={s} ch={ch} op={win(f, a(1, 0.1) + i * 3)} />;
        })}
      </Svg>
      <TexRow x={960} y={350} w={900} size={60} tex={'7 - 3 + 1 = 5'} start={a(0, 0.88)} end={a(1, 0.3)} />
      <Chip x={1640} y={195} start={a(0, 0.9)} color={GREEN} solid size={52}>5 spots</Chip>
      <Lbl x={288} y={685} w={300} size={44} color={C.muted} start={a(1, 0.15)}>bag</Lbl>
      <TexRow x={tx(0, 7, PS)} y={315} w={300} size={64} tex={'\\dfrac{3}{7}'} color={PURPLE} start={a(1, 0.55)} />
      <TexRow x={tx(1, 7, PS)} y={315} w={300} size={64} tex={'\\dfrac{2}{6}'} color={PURPLE} start={a(2, 0.15)} />
      <TexRow x={tx(2, 7, PS)} y={315} w={300} size={64} tex={'\\dfrac{2}{5}'} color={PURPLE} start={a(2, 0.55)} />
      <TexRow x={1260} y={493} w={1300} size={56} tex={`\\dfrac{3}{7} \\cdot \\dfrac{2}{6} \\cdot \\dfrac{2}{5} = \\dfrac{12}{210} = ${tG('\\dfrac{2}{35}')}`} start={a(3, 0.45)} />
      <TexRow x={1210} y={677} w={1300} size={56} tex={'5 \\times \\dfrac{2}{35} = \\dfrac{10}{35} = \\phantom{\\dfrac{2}{7}}'} start={a(4, 0.3)} />
      <TexRow x={1210} y={677} w={1300} size={56} tex={`\\phantom{5 \\times \\dfrac{2}{35} = \\dfrac{10}{35} = }${tG('\\dfrac{2}{7}')}`} start={a(4, 0.74)} />
      <Badge x={1730} y={656} start={endOf(scene, 4) - 4}><Tex tex={'\\dfrac{2}{7}'} size={56} color="#fff" /></Badge>
      <Chime at={endOf(scene, 4)} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const CY = 330;
  return (
    <>
      <Svg>
        <Row word="PEPPER" cy={CY} s={130} />
        <Win cy={CY} stops={[[a(0, 0.15), 1], [a(0, 0.3), 2], [a(0, 0.45), 3], [a(0, 0.6), 4]]} />
        {range(4).map((k) => (
          <g key={k} opacity={win(f, a(1, 0.1 + k * 0.2))}>
            <circle cx={tx(k)} cy={165} r={38} fill={GREEN} />
            <text x={tx(k)} y={182} textAnchor="middle" fontSize={52} fontWeight={900} fill="#fff">{k + 1}</text>
          </g>
        ))}
      </Svg>
      {range(4).map((k) => <TexRow key={k} x={tx(k)} y={CY + 100} w={300} size={64} tex={'\\dfrac{1}{10}'} color={PURPLE} start={a(0, 0.2 + k * 0.15)} />)}
      {range(3).map((k) => <Lbl key={k} x={(tx(k) + tx(k + 1)) / 2} y={CY + 125} w={80} size={64} color={C.muted} start={a(0, 0.3 + k * 0.15)}>+</Lbl>)}
      <SignOff start={at(scene, 2, 0.1)} text="Go bananas!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-cards': Sol1Cards,
  'sol1-spots': Sol1Spots,
  'sol1-fill': Sol1Fill,
  'sol1-double': Sol1Double,
  'sol1-answer': Sol1Answer,
  'sol2-one': Sol2One,
  'sol2-add': Sol2Add,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: tiles PEPEPR in two rows of three, first row outlined, a "?" badge. No answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">How</span>, <span key="b" style={{ color: RED }}>Often?</span>]}>
    <svg width={640} height={640} viewBox="0 0 640 640">
      {['P', 'E', 'P'].map((ch, k) => <Tile key={k} cx={134 + k * 186} cy={190} s={170} ch={ch} />)}
      <rect x={20} y={90} width={600} height={200} rx={36} fill="none" stroke={GREEN} strokeWidth={12} />
      {['E', 'P', 'R'].map((ch, k) => <Tile key={k} cx={134 + k * 186} cy={430} s={170} ch={ch} />)}
      <circle cx={580} cy={90} r={52} fill={PURPLE} />
      <text x={580} y={125} textAnchor="middle" fontSize={92} fontWeight={900} fill="#fff">?</text>
    </svg>
  </ThumbFrame>
);
