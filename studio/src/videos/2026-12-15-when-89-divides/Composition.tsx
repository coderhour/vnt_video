import { Fragment } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-when-89-divides';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const GOLD = C.amber;
const GREY = '#c4cad8';
const WORK = '#6b7280';

// ---------- timing ----------
/** Frame (scene-relative) where `phrase` is spoken in line i, estimated from its place in the text. */
const tf = (s: Scene, i: number, phrase: string, off = 0) => {
  const l = s.lines[i];
  const idx = l.text.toLowerCase().indexOf(phrase.toLowerCase());
  if (idx < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  return l.from + Math.round(l.frames * Math.min(0.95, 0.04 + 0.86 * (idx / l.text.length))) + off;
};
/** Start frames of each comma/period separated chunk of line i. */
const seq = (s: Scene, i: number): number[] => {
  const l = s.lines[i];
  const toks = l.text.split(/(?<=[,.!?])\s+/);
  let off = 0;
  return toks.map((t) => {
    const idx = l.text.indexOf(t, off);
    off = idx + t.length;
    return l.from + Math.round(l.frames * Math.min(0.95, 0.04 + 0.86 * (idx / l.text.length)));
  });
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;
const vis = (f: number, a: number, b = INF) => ease(f, a, 8) * (1 - ease(f, b - 8, 8));

// ---------- html building blocks ----------
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: vis(f, start, end) }}>{children}</div>
  );
};
const Box: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = GRN, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 28, padding: '14px 26px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: vis(f, start, end), transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)`, fontSize: 48, fontWeight: 800, lineHeight: 1.25 }}>
      {children}
    </div>
  );
};
const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 60, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: vis(f, start, end), transform: `${center ? 'translateX(-50%) ' : ''}translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
    <defs>
      {[['vio', VIO], ['grn', OK], ['red', RED], ['gld', GOLD]].map(([k, c]) => (
        <marker key={k} id={`ah-${k}`} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill={c} /></marker>
      ))}
    </defs>
    {children}
  </svg>
);
/** Red X drawn over (x, y). */
const Cross: React.FC<{ x: number; y: number; size: number; start: number; end?: number }> = ({ x, y, size, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a = ease(f, start, 8);
  const b = ease(f, start + 6, 8);
  const h = size / 2;
  return (
    <g opacity={1 - ease(f, end - 7, 7)} stroke={RED} strokeWidth={12} strokeLinecap="round">
      <line x1={x - h} y1={y - h} x2={x - h + size * a} y2={y - h + size * a} />
      <line x1={x + h} y1={y - h} x2={x + h - size * b} y2={y - h + size * b} />
    </g>
  );
};
/** Curved/straight path that draws itself. */
const Path: React.FC<{ d: string; start: number; end?: number; color: string; w?: number; arrow?: string; dash?: string; len?: number }> = ({ d, start, end = INF, color, w = 8, arrow, dash, len = 2400 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ?? `${len}`} strokeDashoffset={dash ? 0 : len * (1 - p)} opacity={vis(f, start, end) * (dash ? p : 1)} markerEnd={arrow ? `url(#ah-${arrow})` : undefined} />;
};
/** A square bracket over x1..x2 at line height y, opening downward. */
const Bracket: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color: string; up?: boolean }> = ({ x1, x2, y, start, end = INF, color, up = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = up ? 1 : -1;
  return <path d={`M ${x1} ${y + 26 * s} V ${y} H ${x2} V ${y + 26 * s}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={vis(f, start, end)} />;
};
const Hl: React.FC<{ on: number; off?: number; children: React.ReactNode }> = ({ on, off = INF, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 16) * (1 - ease(f, off, 10));
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 10, padding: '2px 8px', margin: '0 -8px', boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{children}</span>
  );
};

// ---------- the term strip ----------
const SX = [330, 580, 830, 1080, 1330, 1580];
const TY = 300;
const VALS = ['1', '4', '25', '169', '1156', '…'];
const Tile: React.FC<{ cx: number; cy: number; start: number; end?: number; text: React.ReactNode; from?: [number, number]; w?: number; h?: number; fs?: number; bg?: string; fg?: string; border?: string; pulse?: number; label?: React.ReactNode; op?: number }> = ({ cx, cy, start, end = INF, text, from, w = 170, h = 110, fs = 64, bg = '#fff', fg = C.ink, border = VIO, pulse = INF, label, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  const x = from ? from[0] + (cx - from[0]) * p : cx;
  const y = from ? from[1] + (cy - from[1]) * p : cy;
  const bump = f >= pulse && f < pulse + 16 ? Math.sin(((f - pulse) / 16) * Math.PI) * 0.16 : 0;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: op * ease(f, start, 6) * (1 - ease(f, end - 8, 8)), transform: `scale(${pop(f, start) + bump})` }}>
      <div style={{ width: w, height: h, boxSizing: 'border-box', background: bg, color: fg, border: `5px solid ${border}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: typeof text === 'string' && text.length > 3 ? fs - 8 : fs, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{text}</div>
      {label && <div style={{ position: 'absolute', left: 0, right: 0, top: h + 4, textAlign: 'center', color: C.muted, opacity: 0.95 }}>{label}</div>}
    </div>
  );
};
const subLabel = (k: number) => <Tex tex={`a_{${k}}`} size={48} color={C.muted} />;

// ---------- the question card (same position in the intro, question and pause scenes) ----------
type HlWin = [number, number];
const QCard: React.FC<{ start: number; w?: number; hl?: { a?: HlWin; b?: HlWin; c?: HlWin; d?: HlWin }; choices?: number[]; end?: number }> = ({ start, w = 1260, hl = {}, choices, end = INF }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  const W = (k: 'a' | 'b' | 'c' | 'd'): HlWin => hl[k] ?? [INF, INF];
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 130, width: w, height: 470, boxSizing: 'border-box', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 28, padding: '22px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
        <div style={{ height: 92, display: 'flex', alignItems: 'center' }}>
          <Hl on={W('a')[0]} off={W('a')[1]}><Tex tex={T`a_1 = 1,\;\; a_2 = 4`} size={62} /></Hl>
        </div>
        <div style={{ height: 100, display: 'flex', alignItems: 'center' }}>
          <Hl on={W('b')[0]} off={W('b')[1]}><Tex tex={T`a_{n+2} = 7a_{n+1} - a_n - 2`} size={62} /></Hl>
        </div>
        <div style={{ fontSize: 52, fontWeight: 700, lineHeight: 1.45, marginTop: 14 }}>
          For how many <Tex tex="n" size={52} />, <Hl on={W('c')[0]} off={W('c')[1]}><Tex tex={T`1 \le n \le 100`} size={52} /></Hl>, is <Tex tex="a_n" size={52} /> <Hl on={W('d')[0]} off={W('d')[1]}>divisible by 89</Hl>?
        </div>
      </div>
      <div style={{ position: 'absolute', left: 60, top: 636, display: 'flex', gap: 22, opacity: o }}>
        {['5', '8', '9', '10', '11'].map((c, i) => {
          const s = choices ? choices[i] : -999;
          return (
            <div key={i} style={{ opacity: ease(f, s, 10), transform: `translateY(${(1 - ease(f, s, 10)) * 24}px)`, background: C.card, borderRadius: 18, padding: '12px 26px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
              <span style={{ color: C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
              {c}
            </div>
          );
        })}
      </div>
    </>
  );
};

// ---------- the remainder table ----------
const TX = (k: number) => 160 + 128 * k;
type Cell = { v: string; at: number; bg?: string; bgAt?: number };
type RingT = { k: number; color: string; start: number; end?: number; dashed?: boolean };
const cellOf = (v: string, at = -999, bg?: string, bgAt?: number): Cell => ({ v, at, bg, bgAt });
const Table: React.FC<{ cells: (Cell | undefined)[]; y?: number; rings?: RingT[]; end?: number; start?: number; empty?: number[] }> = ({ cells, y = 340, rings = [], end = INF, start = -999, empty = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: vis(f, start, end) }}>
      {cells.map((c, k) => {
        const shown = c !== undefined && f >= c.at;
        const lit = shown && c!.bg && f >= (c!.bgAt ?? c!.at);
        return (
          <Fragment key={k}>
            <div style={{ position: 'absolute', left: TX(k) - 60, top: y - 108, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>{k + 1}</div>
            <div style={{ position: 'absolute', left: TX(k) - 60, top: y - 50, width: 120, height: 100, boxSizing: 'border-box', borderRadius: 20, border: `4px ${shown ? 'solid' : 'dashed'} ${lit ? c!.bg : shown ? '#9aa3b5' : '#d5d9e4'}`, background: lit ? c!.bg : '#fff', color: lit ? '#fff' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, transform: `scale(${shown ? pop(f, c!.at) : 1})`, boxShadow: shown ? '0 4px 12px rgba(30,40,80,0.08)' : undefined }}>
              {shown ? c!.v : empty.includes(k) ? '?' : ''}
            </div>
          </Fragment>
        );
      })}
      {rings.map((r, i) => (f >= r.start && f < (r.end ?? INF) ? (
        <div key={i} style={{ position: 'absolute', left: TX(r.k) - 70, top: y - 60, width: 140, height: 120, boxSizing: 'border-box', border: `8px ${r.dashed ? 'dashed' : 'solid'} ${r.color}`, borderRadius: 26, opacity: vis(f, r.start, r.end ?? INF) }} />
      ) : null))}
    </div>
  );
};
const RV = ['1', '4', '25', '80', '88', '0', '88', '80', '25', '4', '1', '1', '4'];

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const out = 1 - ease(f, 250, 14);
  const dropT = [tf(scene, 0, 'one'), tf(scene, 0, 'four'), tf(scene, 0, 'keeps'), tf(scene, 0, 'keeps', 9), tf(scene, 0, 'keeps', 18), tf(scene, 0, 'keeps', 27)];
  const tM = tf(scene, 1, 'millions');
  const tD = tf(scene, 1, 'eighty-nine');
  return (
    <>
      <div style={{ opacity: out }}>
        <div style={{ position: 'absolute', left: 740, top: 96, width: 440, height: 130, borderRadius: 30, background: VIO, boxShadow: '0 8px 26px rgba(123,97,255,0.35)', color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, 0)})` }}>number machine</div>
        <div style={{ position: 'absolute', left: 890, top: 218, width: 140, height: 16, borderRadius: 8, background: '#3c2d99' }} />
        {VALS.map((v, k) => (
          <Tile key={k} cx={SX[k]} cy={TY} start={dropT[k]} from={[960, 232]} text={v} fg={k === 5 ? C.muted : C.ink} border={k === 5 ? GREY : VIO} label={k < 5 ? subLabel(k + 1) : undefined} />
        ))}
        <Tile cx={700} cy={600} w={860} h={140} fs={80} start={tM} text={<Tex tex={T`a_{10} = 17{,}480{,}761`} size={80} />} border={GRN} />
        <Chip x={1500} y={528} start={tD} color={GOLD} size={80}>÷ 89 ?</Chip>
      </div>
      <QCard start={258} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const hl = {
    a: [tf(scene, 1, 'term one'), L(2, 0)] as HlWin,
    b: [L(2, 0.05), L(3, 0)] as HlWin,
    c: [tf(scene, 3, 'one to one hundred'), L(4, 0)] as HlWin,
    d: [tf(scene, 3, 'divisible'), L(4, 0)] as HlWin,
  };
  const ch = ['Choice A', 'B:', 'C:', 'D:', 'E:'].map((p) => tf(scene, 4, p));
  return (
    <>
      <QCard start={-999} hl={hl} choices={ch} />
      <Tile cx={1470} cy={250} start={tf(scene, 1, 'Term one')} text="1" label={subLabel(1)} />
      <Tile cx={1700} cy={250} start={tf(scene, 1, 'term two')} text="4" label={subLabel(2)} />
      <Box x={1380} y={470} w={480} start={L(2, 0.5)} end={L(3, 0)} color={VIO}>
        <div style={{ color: VIO }}>7 × newer</div>
        <div>− older − 2</div>
      </Box>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const o = ease(f, 0, 12);
  const t25 = tf(scene, 0, 'twenty-five');
  const t169 = tf(scene, 1, 'one hundred sixty-nine');
  const t3 = L(1, 0);
  return (
    <>
      {VALS.map((v, k) => (
        <Tile key={k} cx={SX[k]} cy={TY} start={-999} text={v} op={o} fg={k === 5 ? C.muted : C.ink} border={k === 5 ? GREY : VIO} label={k < 5 ? subLabel(k + 1) : undefined} pulse={k === 2 ? t25 : k === 3 ? t169 : INF} />
      ))}
      <Svg>
        <Bracket x1={SX[0]} x2={SX[2]} y={218} start={L(0, 0.08)} end={t3} color={VIO} />
        <Bracket x1={SX[1]} x2={SX[3]} y={218} start={t3 + 4} end={L(2, 0)} color={VIO} />
      </Svg>
      <Label x={SX[1]} y={140} start={L(0, 0.08)} end={L(2, 0)} size={46} color={VIO}>7 × newer − older − 2</Label>
      <TexAt x={430} y={480} start={L(0, 0.35)} tex={T`7 \times 4 - 1 - 2 = 25`} size={66} />
      <TexAt x={430} y={585} start={L(1, 0.3)} tex={T`7 \times 25 - 4 - 2 = 169`} size={66} />
      <TexAt x={560} y={700} start={L(2, 0.3)} tex={T`\ldots\; a_{100}`} size={96} color={C.muted} />
      <Chip x={1000} y={712} start={L(2, 0.5)} color={RED} size={52}>too big!</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard start={-999} choices={[-999, -999, -999, -999, -999]} />
    <Countdown scene={scene} seconds={5} x={1640} y={470} tick={TICK} />
  </>
);

const SolRem: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const t4 = tf(scene, 1, 'So term four');
  const t5 = tf(scene, 3, 'Eighty-eight');
  const t6 = tf(scene, 5, 'Remainder zero');
  const cells = [cellOf('1', L(0, 0.3)), cellOf('4', L(0, 0.5)), cellOf('25', L(0, 0.7)), cellOf('80', t4), cellOf('88', t5), cellOf('0', t6, OK), undefined, undefined, undefined, undefined, undefined, undefined, undefined].map((c, k) => (k < 6 ? c : undefined));
  const all = [...cells];
  while (all.length < 13) all.push(undefined);
  return (
    <>
      <Label x={960} y={130} start={4} size={46} color={C.muted} weight={700}>term n  →  remainder of aₙ ÷ 89</Label>
      <Table cells={all} rings={[
        { k: 2, color: VIO, start: L(2, 0.15), end: L(3, 0) }, { k: 3, color: VIO, start: L(2, 0.15), end: L(3, 0) },
        { k: 3, color: VIO, start: L(4, 0.15), end: L(5, 0) }, { k: 4, color: VIO, start: L(4, 0.15), end: L(5, 0) },
      ]} />
      <Chip x={160} y={510} start={L(0, 0.2)} end={L(1, 0)} color={VIO} size={52}>same rule, on remainders</Chip>
      <TexAt x={430} y={500} start={L(1, 0.05)} end={L(2, 0)} tex={T`169 - 89 = 80`} />
      <TexAt x={430} y={500} start={L(2, 0.05)} tex={T`7 \times 80 - 25 - 2 = 533`} end={L(4, 0)} />
      <TexAt x={430} y={600} start={tf(scene, 3, 'Take away')} end={L(4, 0)} tex={T`533 - 5 \times 89 = 533 - 445 = 88`} />
      <TexAt x={430} y={500} start={L(4, 0.05)} tex={T`7 \times 88 - 80 - 2 = 534`} />
      <TexAt x={430} y={600} start={tf(scene, 5, 'And five hundred')} tex={T`534 = 6 \times 89`} color={OK} />
      <Chip x={TX(5)} y={418} center start={t6 + 6} color={GOLD} size={46}>a₆ ✓</Chip>
    </>
  );
};

const SolTable: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const c20 = [L(2, 0.12), L(2, 0.32), L(2, 0.52), L(2, 0.72)];
  const t12 = tf(scene, 3, 'term twelve');
  const t13 = tf(scene, 3, 'term thirteen');
  const tSame = tf(scene, 3, 'started');
  const cells: (Cell | undefined)[] = RV.map((v, k) => {
    if (k < 5) return cellOf(v);
    if (k === 5) return cellOf(v, -999, OK);
    if (k === 6) return cellOf(v, tf(scene, 1, 'again'));
    if (k <= 10) return cellOf(v, c20[k - 7]);
    const link = VIO + '';
    return cellOf(v, k === 11 ? t12 : t13, link, tSame);
  });
  cells[0] = cellOf('1', -999, VIO, tSame);
  cells[1] = cellOf('4', -999, VIO, tSame);
  const rows = [
    [T`7 \times 88 - 0 - 2 = 614,\;\; 614 - 534 = 80`, 480],
    [T`7 \times 80 - 88 - 2 = 470,\;\; 470 - 445 = 25`, 560],
    [T`7 \times 25 - 80 - 2 = 93,\;\; 93 - 89 = 4`, 640],
    [T`7 \times 4 - 25 - 2 = 1`, 720],
  ] as const;
  const arcA = `M ${TX(0)} 395 Q ${(TX(0) + TX(11)) / 2} 520 ${TX(11)} 395`;
  const arcB = `M ${TX(1)} 395 Q ${(TX(1) + TX(12)) / 2} 470 ${TX(12)} 395`;
  const tFade = L(4, 0);
  return (
    <>
      <Label x={960} y={130} start={4} end={L(5, 0)} size={46} color={C.muted} weight={700}>term n  →  remainder of aₙ ÷ 89</Label>
      <Table cells={cells} rings={[
        { k: 0, color: VIO, start: tSame, end: tFade }, { k: 1, color: VIO, start: tSame, end: tFade },
        { k: 11, color: VIO, start: tSame, end: tFade }, { k: 12, color: VIO, start: tSame, end: tFade },
      ]} />
      {f >= L(4, 0.1) && (
        <>
          <div style={{ position: 'absolute', left: TX(13) - 60, top: 232, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, L(4, 0.1), 8) * (1 - ease(f, L(5, 0.1), 8)) }}>14</div>
          <div style={{ position: 'absolute', left: TX(13) - 60, top: 290, width: 120, height: 100, boxSizing: 'border-box', borderRadius: 20, border: '4px dashed #9aa3b5', background: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, L(4, 0.1), 8) * (1 - ease(f, L(5, 0.1), 8)) }}>?</div>
        </>
      )}
      <TexAt x={430} y={500} start={L(0, 0.05)} end={L(2, 0)} tex={T`7 \times 0 - 88 - 2 = -90`} />
      <TexAt x={430} y={590} start={L(1, 0.05)} end={L(2, 0)} tex={T`-90 + 2 \times 89 = 88`} />
      {rows.map(([tex, y], i) => (
        <TexAt key={i} x={330} y={y} start={c20[i]} end={L(3, 0)} tex={tex} color={WORK} />
      ))}
      <TexAt x={560} y={520} start={t12} end={tFade} tex={T`7 \times 1 - 4 - 2 = 1`} />
      <TexAt x={560} y={615} start={t13} end={tFade} tex={T`7 \times 1 - 1 - 2 = 4`} />
      <Svg>
        <Path d={arcA} start={tSame} end={tFade} color={VIO} w={6} />
        <Path d={arcB} start={tSame + 6} end={tFade} color={VIO} w={6} />
        <Path d={`M ${TX(11)} 400 Q ${TX(12) - 20} 470 ${TX(13) - 30} 410`} start={L(4, 0.15)} end={L(5, 0)} color={GRN} w={8} arrow="grn" len={400} />
        <Path d={`M ${TX(12)} 400 Q ${TX(13) - 70} 450 ${TX(13) - 18} 410`} start={L(4, 0.25)} end={L(5, 0)} color={GRN} w={8} arrow="grn" len={400} />
        <Bracket x1={TX(0) - 62} x2={TX(10) + 62} y={196} start={L(5, 0.1)} color={GOLD} />
      </Svg>
      <Chip x={900} y={560} center start={L(4, 0.35)} end={L(5, 0)} color={GRN} size={50}>each term needs only the two before</Chip>
      <Label x={TX(5)} y={118} start={L(5, 0.1)} size={56} color={GOLD} weight={900}>repeats every 11</Label>
      <TexAt x={560} y={560} start={L(5, 0.3)} tex={T`1, 4, 25, 80, 88, 0, \ldots`} color={GOLD} />
    </>
  );
};

const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  // faint 1–100 grid in the background; the counted values get big chips in a row on top
  const GX = 600, GY = 310, P = 50;
  const pos = (n: number): [number, number] => [GX + ((n - 1) % 11) * P, GY + Math.floor((n - 1) / 11) * P];
  const HITS = [6, 17, 28, 39, 50, 61, 72, 83, 94];
  const RX = (i: number) => 300 + 145 * i;
  const RY = 128;
  const st = seq(scene, 1);
  const lit: Record<number, number> = { 6: tf(scene, 0, 'term six') };
  HITS.forEach((n, i) => { if (i > 0) lit[n] = st[i]; });
  const tVal = tf(scene, 3, 'nine values');
  const tC = lineEnd(scene, 3);
  const g = ease(f, 0, 14);
  const t105 = L(2, 0.3);
  return (
    <>
      <div style={{ opacity: g }}>
        {range(100).map((i) => {
          const n = i + 1;
          const [x, y] = pos(n);
          const on = lit[n] !== undefined && f >= lit[n];
          const s = on ? pop(f, lit[n]) : 1;
          return (
            <div key={n} style={{ position: 'absolute', left: x, top: y, width: 44, height: 44, borderRadius: 10, boxSizing: 'border-box', background: on ? OK : '#fff', border: `3px solid ${on ? OK : '#e3e6ee'}`, color: on ? '#fff' : '#b8bfcc', fontSize: on ? 26 : 22, fontWeight: on ? 900 : 700, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, opacity: on ? 1 : 0.6, zIndex: on ? 2 : 0 }}>{n}</div>
          );
        })}
      </div>
      {HITS.map((n, i) => (
        <Chip key={n} x={RX(i)} y={RY} center start={lit[n]} color={OK} size={54} soft>{n}</Chip>
      ))}
      {HITS.slice(1).map((n, i) => (
        <Label key={n} x={(RX(i) + RX(i + 1)) / 2} y={214} start={lit[n]} size={48} color={VIO} weight={900}>+11</Label>
      ))}
      <Chip x={RX(9)} y={RY} center start={t105} color={RED} size={54} soft>105</Chip>
      <Svg><Cross x={RX(9)} y={RY + 40} size={64} start={L(2, 0.45)} /></Svg>
      <Label x={RX(9)} y={214} start={L(2, 0.5)} size={48} color={RED} weight={900}>{'> 100'}</Label>
      <Chip x={90} y={310} start={tf(scene, 0, 'term six')} color={OK} size={46} soft>first: n = 6</Chip>
      <Chip x={90} y={410} start={tf(scene, 0, 'every eleven')} color={VIO} size={46} soft>then +11, +11 …</Chip>
      <Chip x={1620} y={296} center start={tVal} color={GRN} size={60}>9 values</Chip>
      {['5', '8', '9', '10', '11'].map((c, i) => {
        const win = i === 2 && f >= tC;
        return (
          <div key={i} style={{ position: 'absolute', left: 1500, top: 400 + i * 82, width: 240, height: 70, boxSizing: 'border-box', borderRadius: 18, background: win ? OK : C.card, color: win ? '#fff' : C.ink, padding: '10px 26px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: ease(f, L(3, 0), 10), transform: win ? `scale(${1 + 0.1 * Math.sin(Math.min(1, (f - tC) / 14) * Math.PI)})` : undefined }}>
            <span style={{ color: win ? '#fff' : C.muted, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
      <Chime start={tC} />
    </>
  );
};

// Fibonacci row (places 1..11)
const FIB = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89];
const FX = (k: number) => 160 + 160 * k;
const SolSquares: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const SQ = ['1', '2', '5', '13', '34'];
  const sqT = [tf(scene, 1, 'One squared'), tf(scene, 1, 'two squared'), tf(scene, 1, 'five squared'), tf(scene, 1, 'thirteen squared'), tf(scene, 2, 'thirty-four squared')];
  const tFib = L(4, 0.02);
  const outA = 1 - ease(f, tFib, 10);
  const lights = seq(scene, 5);
  const tOdd = L(6, 0.22);
  const t35a = L(7, 0.05), t35b = tf(scene, 7, 'Term six');
  const sums: [number, string][] = [[0, T`1 + 1 = 2`], [1, T`1 + 2 = 3`], [2, T`2 + 3 = 5`]];
  const tS = [L(4, 0.3), L(4, 0.55), L(4, 0.8)];
  const move = ease(f, L(3, 0.05), 24);
  return (
    <>
      <div style={{ opacity: outA }}>
        {VALS.slice(0, 5).map((v, k) => (
          <Tile key={k} cx={SX[k]} cy={TY} start={k < 4 ? -999 : L(2, 0.0)} text={v} op={ease(f, 0, 12)} />
        ))}
        {SQ.map((s, k) => (
          <TexAt key={k} x={SX[k]} y={k === 4 ? 372 : 375} center start={sqT[k]} tex={T`= ${s}^2`} size={68} color={VIO} />
        ))}
        {SQ.map((s, k) => (f >= L(3, 0.0) ? (
          <div key={k} style={{ position: 'absolute', left: SX[k] - 50, top: 440 + move * 150, width: 100, height: 100, borderRadius: '50%', background: GOLD, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, L(3, 0.0), 8), boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>{s}</div>
        ) : null))}
      </div>
      {/* Fibonacci row */}
      <Label x={960} y={150} start={tFib} size={54} color={C.muted} weight={800}>Fibonacci numbers</Label>
      {FIB.map((v, k) => {
        const on = k < 11 && f >= lights[k];
        const odd = k % 2 === 0;
        const ring = f >= tOdd + k * 3 && odd;
        const fade = f >= tOdd && !odd ? 0.25 : 1;
        const op = ease(f, tFib, 12) * fade;
        return (
          <Fragment key={k}>
            <div style={{ position: 'absolute', left: FX(k) - 60, top: 296, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: op }}>{k + 1}</div>
            <div style={{ position: 'absolute', left: FX(k) - 60, top: 364, width: 120, height: 120, borderRadius: '50%', boxSizing: 'border-box', background: on ? C.primarySoft : '#fff', border: `${ring ? 10 : 4}px solid ${ring ? OK : on ? GRN : '#9aa3b5'}`, color: C.ink, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: op, transform: `scale(${ring ? 1.1 : 1})` }}>{v}</div>
          </Fragment>
        );
      })}
      <Svg>
        {sums.map(([k], i) => (
          <Fragment key={k}>
            <Path d={`M ${FX(k)} 488 Q ${(FX(k) + FX(k + 2)) / 2} 575 ${FX(k + 2)} 490`} start={tS[i]} end={i < 2 ? tS[i + 1] : tOdd} color={VIO} w={6} len={600} arrow="vio" />
            <Path d={`M ${FX(k + 1)} 488 Q ${FX(k + 1) + 70} 540 ${FX(k + 2) - 8} 492`} start={tS[i]} end={i < 2 ? tS[i + 1] : tOdd} color={VIO} w={6} len={300} arrow="vio" />
          </Fragment>
        ))}
      </Svg>
      {sums.map(([k, tex], i) => (
        <TexAt key={k} x={FX(k + 2)} y={590} center start={tS[i] + 6} end={i < 2 ? tS[i + 1] : tOdd} tex={tex} size={60} color={VIO} />
      ))}
      <Chip x={960} y={590} center start={tOdd + 6} end={t35a} color={OK} size={50} soft>places 1, 3, 5, …</Chip>
      <TexAt x={960} y={580} center start={t35a} tex={T`a_n = (\text{Fibonacci at place } 2n - 1)^2`} size={60} />
      <TexAt x={760} y={685} center start={t35b} tex={T`a_6 = 89^2 = 7921`} size={64} color={OK} />
      <Chip x={1330} y={690} center start={t35b + 10} color={OK} size={44} soft>remainder 0 ✓</Chip>
      {f >= t35b + 10 && <div style={{ position: 'absolute', left: FX(10) - 72, top: 348, width: 144, height: 144, borderRadius: '50%', border: `8px solid ${GOLD}`, boxSizing: 'border-box', opacity: ease(f, t35b + 10, 8) }} />}
    </>
  );
};

// place strip 1..199
const PX = (p: number) => 160 + ((p - 1) * 1600) / 198;
const PlaceStrip: React.FC<{ y: number; start: number; oddAt?: number; dotsAt?: number; lit?: Record<number, number>; dimAt?: number; end?: number }> = ({ y, start, oddAt = INF, dotsAt = INF, lit = {}, dimAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  return (
    <g opacity={o}>
      <line x1={PX(1)} x2={PX(199)} y1={y} y2={y} stroke={GREY} strokeWidth={4} />
      {range(199).map((i) => {
        const p = i + 1;
        const odd = p % 2 === 1;
        const g = f >= oddAt;
        return <line key={p} x1={PX(p)} x2={PX(p)} y1={y} y2={y - (odd ? 26 : 14)} stroke={g && odd ? OK : GREY} strokeWidth={odd ? 4 : 3} opacity={g && !odd ? 0.3 : 1} />;
      })}
      {range(18).map((i) => {
        const p = 11 * (i + 1);
        if (f < dotsAt + i * 2) return null;
        const on = lit[p] !== undefined && f >= lit[p];
        const even = p % 2 === 0;
        const dim = f >= dimAt && even;
        return <circle key={p} cx={PX(p)} cy={y - 48} r={on ? 17 : 12} fill={on ? OK : dim ? GREY : GOLD} opacity={dim ? 0.6 : 1} />;
      })}
      <text x={PX(1)} y={y + 50} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.muted}>1</text>
      <text x={PX(199)} y={y + 50} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.muted}>199</text>
    </g>
  );
};

// Fibonacci places 8..16 (rows aligned for L37-39)
const F2 = [21, 34, 55, 89, 144, 233, 377, 610, 987];
const R2 = ['21', '34', '55', '0', '55', '55', '21', '76', '8'];
const GX2 = (k: number) => 400 + 160 * k;
const SolFib89: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const tRow = L(1, 0.1);
  const tRem = [tf(scene, 2, 'Place eleven'), tf(scene, 2, 'Place twelve')];
  const t39 = L(3, 0.05);
  const tEnd3 = L(4, 0);
  const mult = [0, 1, 1, 2, 3, 5];
  const c40 = FIB.length;
  const chips40 = [0, ...FIB];
  const X4 = (k: number) => 170 + 150 * k;
  const dots41 = tf(scene, 5, 'eleven,', 20);
  const g41 = [tf(scene, 5, 'eleven,'), tf(scene, 5, 'twenty-two'), tf(scene, 5, 'thirty-three'), tf(scene, 5, 'and so on')];
  return (
    <>
      <Box x={260} y={190} w={1400} h={360} start={4} end={L(1, 0)} color={VIO}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: VIO, fontWeight: 900, fontSize: 56 }}>89 is prime</div>
          <div style={{ marginTop: 14 }}><Tex tex={T`89 \mid x^2 \;\Longrightarrow\; 89 \mid x`} size={74} /></div>
          <div style={{ marginTop: 18, fontSize: 46, color: C.muted, fontWeight: 700 }}>89 divides the square → 89 divides the number</div>
        </div>
      </Box>
      {/* aligned rows for places 8..16 */}
      <div style={{ opacity: vis(f, tRow, tEnd3) }}>
        <div style={{ position: 'absolute', left: 60, top: 290, width: 270, textAlign: 'right', fontSize: 40, fontWeight: 800, color: C.muted }}>place</div>
        <div style={{ position: 'absolute', left: 60, top: 372, width: 270, textAlign: 'right', fontSize: 40, fontWeight: 800, color: C.muted }}>Fibonacci</div>
        {F2.map((v, k) => {
          const p = k + 8;
          const hot = p === 11 && f >= tRem[0];
          return (
            <Fragment key={k}>
              <div style={{ position: 'absolute', left: GX2(k) - 65, top: 286, width: 130, textAlign: 'center', fontSize: 48, fontWeight: 800, color: hot ? GOLD : C.muted }}>{p}</div>
              <div style={{ position: 'absolute', left: GX2(k) - 65, top: 340, width: 130, height: 100, boxSizing: 'border-box', borderRadius: 20, border: `4px solid ${hot ? GOLD : '#9aa3b5'}`, background: hot ? 'rgba(245,159,10,0.12)' : '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>
            </Fragment>
          );
        })}
      </div>
      <div style={{ opacity: vis(f, tRem[0], tEnd3) }}>
        <div style={{ position: 'absolute', left: 60, top: 500, width: 270, textAlign: 'right', fontSize: 40, fontWeight: 800, color: C.muted, opacity: ease(f, tRem[0], 8) }}>÷ 89 leaves</div>
        {R2.map((v, k) => {
          const show = (k === 3 && f >= tRem[0]) || (k === 4 && f >= tRem[1]) || (k >= 5 && k <= 7 && f >= t39 + (k - 5) * 8) || (k < 3 && f >= tRem[0] - 4) || (k === 8 && f >= t39 + 24);
          if (!show) return null;
          const z = k === 3;
          return (
            <div key={k} style={{ position: 'absolute', left: GX2(k) - 65, top: 490, width: 130, height: 90, boxSizing: 'border-box', borderRadius: 18, border: `4px solid ${z ? OK : '#9aa3b5'}`, background: z ? OK : '#fff', color: z ? '#fff' : C.ink, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, k === 3 ? tRem[0] : k === 4 ? tRem[1] : t39)})` }}>{v}</div>
          );
        })}
      </div>
      <TexAt x={GX2(3) - 130} y={600} start={tRem[0] + 20} end={tRem[1]} tex={T`89 - 89 = 0`} size={56} color={WORK} />
      <TexAt x={GX2(4) - 130} y={600} start={tRem[1] + 6} end={t39} tex={T`144 - 89 = 55`} size={56} color={WORK} />
      <div style={{ opacity: vis(f, t39 + 10, tEnd3) }}>
        <div style={{ position: 'absolute', left: 60, top: 606, width: 270, textAlign: 'right', fontSize: 52, fontWeight: 900, color: GOLD }}>55 ×</div>
        {mult.map((m, j) => (
          <div key={j} style={{ position: 'absolute', left: GX2(3 + j) - 75, top: 606, width: 150, height: 70, textAlign: 'center', fontSize: 52, fontWeight: 900, color: GOLD, whiteSpace: 'nowrap', opacity: ease(f, t39 + 10 + j * 6, 8) }}>{m}</div>
        ))}
      </div>
      <Chip x={GX2(4)} y={176} center start={tf(scene, 3, 'just fifty-five')} end={tEnd3} color={GOLD} size={48}>55 × the start of the list</Chip>
      <Label x={960} y={688} start={tf(scene, 3, 'just fifty-five', 10)} end={tEnd3} size={44} color={C.muted}>then take the remainder by 89:</Label>
      <TexAt x={960} y={746} center start={tf(scene, 3, 'just fifty-five', 18)} end={tEnd3} tex={T`55 \times 2 = 110 \to 21,\quad 55 \times 3 = 165 \to 76,\quad 55 \times 5 = 275 \to 8`} size={52} color={WORK} />
      {/* L40: 0,1,1,2,...,89 */}
      <div style={{ opacity: vis(f, tEnd3 + 4, L(5, 0)) }}>
        {chips40.map((v, k) => {
          const last = k === c40;
          return (
            <Fragment key={k}>
              <div style={{ position: 'absolute', left: X4(k) - 50, top: 280, width: 100, textAlign: 'center', fontSize: 44, fontWeight: 800, color: C.muted }}>{k}</div>
              <div style={{ position: 'absolute', left: X4(k) - 52, top: 340, width: 104, height: 104, borderRadius: '50%', boxSizing: 'border-box', border: `5px solid ${k === 0 || last ? OK : '#9aa3b5'}`, background: k === 0 || last ? 'rgba(33,196,93,0.14)' : '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, tEnd3 + 4 + k * 3, 8) }}>{v}</div>
            </Fragment>
          );
        })}
        <div style={{ position: 'absolute', left: X4(c40) - 60, top: 456, width: 120, textAlign: 'center', fontSize: 50, fontWeight: 900, color: OK, opacity: ease(f, tf(scene, 4, 'next zero'), 8) }}>→ 0</div>
      </div>
      <Svg>
        <Bracket x1={X4(0)} x2={X4(c40)} y={540} start={tf(scene, 4, 'eleven places')} end={L(5, 0)} color={GOLD} up={false} />
      </Svg>
      <Label x={(X4(0) + X4(c40)) / 2} y={590} start={tf(scene, 4, 'eleven places')} end={L(5, 0)} size={58} color={GOLD} weight={900}>11 places</Label>
      {/* L41 */}
      {['11', '22', '33', '44', '…'].map((v, i) => (
        <Chip key={v} x={420 + i * 220} y={290} center start={g41[Math.min(i, 3)] + (i === 4 ? 6 : 0)} color={GOLD} size={64}>{v}</Chip>
      ))}
      <Svg>
        <PlaceStrip y={600} start={L(5, 0.05)} dotsAt={dots41} />
      </Svg>
    </>
  );
};

const SolCount2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const sA = seq(scene, 1);
  const sB = seq(scene, 2);
  const odd = [11, 33, 55, 77, 99, 121, 143, 165, 187];
  const lit: Record<number, number> = {};
  odd.forEach((p, i) => { lit[p] = i < 5 ? sA[i] : sB[i - 5]; });
  const tDim = L(2, 0.55);
  const tPanel = L(3, 0);
  const tW = L(4, 0);
  return (
    <>
      <Svg>
        <PlaceStrip y={470} start={4} oddAt={tf(scene, 0, 'odd')} dotsAt={L(1, 0)} lit={lit} dimAt={tDim} />
      </Svg>
      <Label x={1560} y={528} start={tf(scene, 0, 'one hundred ninety-nine')} size={50} color={GOLD}>199 = 2 × 100 − 1</Label>
      <Label x={330} y={528} start={tf(scene, 0, 'odd')} size={44} color={OK} weight={800}>odd places only</Label>
      {odd.map((p, i) => (
        <Chip key={p} x={280 + 170 * i} y={200} center start={lit[p]} color={OK} size={54} soft>{p}</Chip>
      ))}
      <TexAt x={960} y={600} center start={tPanel} end={tW} tex={T`9 \text{ places} \to 9 \text{ terms}`} size={64} color={OK} />
      <TexAt x={960} y={690} center start={tf(scene, 3, 'Same answer')} end={tW} tex={T`\text{place } 11 \to n = 6,\;\; 33 \to 17,\;\; \ldots,\;\; 187 \to 94`} size={54} />
      <TexAt x={960} y={775} center start={tf(scene, 3, 'Same answer', 6)} end={tW} tex={T`n = (\text{place} + 1) \div 2`} size={56} color={VIO} />
      <Box x={260} y={650} w={1400} start={tW} color={VIO}>
        <div style={{ textAlign: 'center' }}>
          <span style={{ color: VIO, fontWeight: 900 }}>When to pick it: </span>
          the first terms look like a famous list
        </div>
      </Box>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const tA = L(2, 0);
  const tB = L(3, 0);
  const tE = L(4, 0);
  const cells: Cell[] = RV.map((v, k) => cellOf(v, -999, k === 5 ? OK : undefined));
  const tBut = tf(scene, 1, 'But a repeat');
  const t12 = tf(scene, 1, 'term twelve');
  const tg = tf(scene, 0, 'term eleven');
  const chips = [11, 33, 55, 77, 99, 121, 143, 165];
  const tFlash = tf(scene, 3, 'forgot');
  const tag = (x: string, s: number, e: number) => <Chip x={160} y={130} start={s} end={e} color={RED} size={52}>{x}</Chip>;
  return (
    <>
      {tag('D · 10', 6, tA)}
      <Table cells={cells} y={340} end={tA} rings={[
        { k: 0, color: RED, start: tg, end: tA }, { k: 10, color: RED, start: tg, end: tA },
        { k: 0, color: VIO, start: tBut, end: tA }, { k: 1, color: VIO, start: tBut, end: tA },
        { k: 11, color: GRN, start: t12, end: tA }, { k: 12, color: GRN, start: t12, end: tA },
      ]} />
      <Svg>
        <Path d={`M ${TX(0)} 396 Q ${(TX(0) + TX(10)) / 2} 500 ${TX(10)} 396`} start={tg + 6} end={tA} color={RED} w={7} dash="14 12" />
      </Svg>
      <Label x={(TX(0) + TX(10)) / 2} y={452} start={tg + 10} end={L(1, 0)} size={54} color={RED} weight={900}>gap 10?</Label>
      <TexAt x={330} y={510} start={L(1, 0.03)} end={tA} tex={T`6, 16, 26, \ldots, 96 \to 10 \;\textcolor{#ef4343}{\times}`} />
      <TexAt x={330} y={605} start={tBut} end={tA} tex={T`\textcolor{#ef4343}{(1, 4) \ne (1, 1)}`} />
      <TexAt x={330} y={700} start={t12} end={tA} tex={T`\text{cells } 12\text{–}13 = (1, 4) \;\checkmark\; \text{ gap } 11`} color={OK} />
      {/* A */}
      {tag('A · 5', tA + 4, tB)}
      <TexAt x={330} y={250} start={tA + 8} end={tB} tex={T`6, 28, 50, 72, 94 \to 5 \;\textcolor{#ef4343}{\times}`} />
      <TexAt x={330} y={380} start={tf(scene, 2, 'twenty-two')} end={tB} tex={T`\text{places: } 11 \to 33 \quad \text{gap } 22`} color={GOLD} />
      <TexAt x={330} y={510} start={tf(scene, 2, 'not in terms')} end={tB} tex={T`\text{terms: } 6 \to 17 \quad \text{gap } 11`} color={OK} />
      {/* B */}
      {tag('B · 8', tB + 4, tE)}
      {chips.map((p, i) => (
        <Chip key={p} x={200 + 190 * i} y={300} center start={tB + 10 + i * 4} end={tE} color={GRN} size={54} soft>{p}</Chip>
      ))}
      <Chip x={200 + 190 * 8} y={300} center start={tFlash} end={tE} color={OK} size={54}>187</Chip>
      <TexAt x={1500} y={400} center start={tFlash + 8} end={tE} tex={T`187 \le 199 \;\checkmark`} color={OK} />
      <TexAt x={960} y={560} center start={tf(scene, 3, 'forgot', 10)} end={tE} tex={T`\textcolor{#ef4343}{8 \;\times} \qquad \textcolor{#21c45d}{9 \;\checkmark}`} size={84} />
      {/* E */}
      {tag('E · 11', tE + 4, INF)}
      <Box x={260} y={300} w={560} start={tE + 8} color={GOLD}><div style={{ textAlign: 'center', fontSize: 70 }}>gap = 11</div></Box>
      <Box x={1000} y={300} w={560} start={tf(scene, 4, 'counting the terms')} color={OK}><div style={{ textAlign: 'center', fontSize: 70 }}>count = 9</div></Box>
      <TexAt x={960} y={520} center start={tf(scene, 4, 'answered with')} tex={T`\text{count} = 11\;?`} size={80} />
      <Svg><Cross x={1150} y={558} size={70} start={tf(scene, 4, 'instead')} /></Svg>
      {f < 0 && null}
    </>
  );
};

const Variant: SceneComponent = () => (
  <>
    <Chip x={60} y={140} start={4} color={VIO} size={52}>Same list</Chip>
    <Box x={60} y={230} w={1500} start={8} color={VIO}>
      <div style={{ padding: '6px 10px' }}>
        <Tex tex={T`a_1 = 1,\;\; a_2 = 4,\;\; a_{n+2} = 7a_{n+1} - a_n - 2`} size={60} />
        <div style={{ fontSize: 52, fontWeight: 700, lineHeight: 1.5, marginTop: 18 }}>
          For how many <Tex tex="n" size={52} />, <Tex tex={T`1 \le n \le 50`} size={52} />, is <Tex tex="a_n" size={52} /> divisible by <span style={{ color: VIO, fontWeight: 900 }}>13</span>?
        </div>
      </div>
    </Box>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Box x={60} y={230} w={1260} start={-999} color={VIO}>
      <div style={{ padding: '6px 10px' }}>
        <Tex tex={T`a_1 = 1,\;\; a_2 = 4`} size={60} />
        <div style={{ marginTop: 6 }}><Tex tex={T`a_{n+2} = 7a_{n+1} - a_n - 2`} size={60} /></div>
        <div style={{ fontSize: 52, fontWeight: 700, lineHeight: 1.5, marginTop: 14 }}>
          For how many <Tex tex="n" size={52} />, <Tex tex={T`1 \le n \le 50`} size={52} />, is <Tex tex="a_n" size={52} /> divisible by <span style={{ color: VIO, fontWeight: 900 }}>13</span>?
        </div>
      </div>
    </Box>
    <Countdown scene={scene} seconds={5} x={1640} y={470} tick={TICK} />
  </>
);

const VariantSolve: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const s = seq(scene, 0);
  const V13 = ['1', '4', '12', '0', '12', '4', '1', '1', '4'];
  const cells: (Cell | undefined)[] = V13.map((v, k) => cellOf(v, s[k], k === 3 ? OK : undefined));
  const s2 = seq(scene, 2);
  const chips = [4, 11, 18, 25, 32, 39, 46];
  const tC = lineEnd(scene, 2);
  return (
    <>
      <Label x={960} y={130} start={4} end={L(1, 0)} size={46} color={C.muted} weight={700}>term n  →  remainder of aₙ ÷ 13</Label>
      <Table cells={cells} y={340} />
      <Chip x={TX(3)} y={420} center start={s[3] + 8} end={L(2, 0)} color={GOLD} size={44} soft>169 = 13 × 13</Chip>
      <Svg>
        <Bracket x1={TX(0) - 62} x2={TX(6) + 62} y={196} start={L(1, 0.05)} color={GOLD} />
      </Svg>
      <Label x={TX(3)} y={118} start={L(1, 0.05)} size={56} color={GOLD} weight={900}>repeats every 7</Label>
      {chips.map((n, i) => (
        <Fragment key={n}>
          <Chip x={300 + 200 * i} y={560} center start={s2[i]} color={OK} size={56} soft>{n}</Chip>
          {i > 0 && (
            <Label x={300 + 200 * i - 100} y={528} start={s2[i]} size={36} color={VIO} weight={900}>+7</Label>
          )}
        </Fragment>
      ))}
      <Chip x={960} y={700} center start={tf(scene, 2, 'Seven values')} color={GRN} size={64}>7 values</Chip>
      <Chime start={tC} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const steps = [['huge terms', tf(scene, 0, 'terms explode'), RED], ['keep remainders', tf(scene, 0, 'keep only'), GRN], ['find the repeat', tf(scene, 0, 'watch for'), GOLD]] as const;
  return (
    <>
      {steps.map(([t, s, c], i) => (
        <Fragment key={t}>
          <Chip x={330 + 630 * i} y={230} center start={s} color={c} size={58}>{t}</Chip>
          {i > 0 && <Label x={330 + 630 * i - 315} y={226} start={s} size={70} color={C.muted}>→</Label>}
        </Fragment>
      ))}
      <TexAt x={960} y={450} center start={L(1, 0.1)} tex={T`a_n = (\text{Fibonacci})^2:\;\; 1^2,\; 2^2,\; 5^2,\; 13^2,\; \ldots`} size={64} color={VIO} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rem': SolRem,
  'sol1-table': SolTable,
  'sol1-count': SolCount,
  'sol2-squares': SolSquares,
  'sol2-fib89': SolFib89,
  'sol2-count': SolCount2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-solve': VariantSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the term strip big with a gold "÷ 89 ?" badge. No table, squares, Fibonacci, 9, 11 or choices.
export const Thumb: React.FC = () => {
  const tile = (v: string, i: number, extra?: React.CSSProperties) => (
    <div key={i} style={{ width: 200, height: 150, boxSizing: 'border-box', background: '#fff', border: `7px solid ${VIO}`, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: v.length > 2 ? 84 : 100, fontWeight: 900, boxShadow: '0 6px 18px rgba(30,40,80,0.12)', ...extra }}>{v}</div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={["Think It's", <span key="n" style={{ color: RED }}>10?</span>]}>
      <div style={{ width: 660, display: 'flex', flexWrap: 'wrap', gap: 30, justifyContent: 'center' }}>
        {['1', '4', '25', '169'].map((v, i) => tile(v, i))}
        {tile('…', 4, { color: C.muted, borderColor: GREY })}
        <div style={{ width: 200, height: 150, background: GOLD, color: '#fff', borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 68, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 8px 22px rgba(245,159,10,0.4)', transform: 'rotate(-4deg)' }}>÷ 89 ?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
