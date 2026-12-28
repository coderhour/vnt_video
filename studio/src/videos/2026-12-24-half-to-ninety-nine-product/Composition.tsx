import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-half-to-ninety-nine-product';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const INK = C.ink;
const OK = C.green;
const RED = C.red;
const PV = C.violet; // the product P
const QA = '#f59e0b'; // bigger partners, ceiling
const RB = '#3b82f6'; // smaller partners, floor
const col = (c: string, s: string) => T`\textcolor{${c}}{${s}}`;
const Pt = col(PV, 'P');
const Qt = col(QA, 'Q');
const Rt = col(RB, 'R');
const P2 = col(PV, 'P^2');

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i; `skip` = words into the phrase. Throws when it isn't spoken. */
const wf = (s: Scene, i: number, phrase: string, skip = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) return s.lines[i].from + ws[k + skip][1];
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- pieces ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: (from <= 0 ? 1 : ease(f, from, 8)) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

/** Parts of one row, each fading in when spoken. Strings are KaTeX. */
const Eq: React.FC<{ x: number; y: number; parts: [React.ReactNode, number][]; size?: number; center?: boolean }> = ({ x, y, parts, size = 62, center }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, height: 150, display: 'flex', gap: 16, alignItems: 'center', whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, display: 'inline-block', fontSize: 52, fontWeight: 800 }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; center?: boolean; soft?: boolean; size?: number; children: React.ReactNode }> = ({ x, y, start, color, center, soft, size = 50, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, opacity: ease(f, start, 6), whiteSpace: 'nowrap', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, color = INK, size = 52, center, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, lineHeight: 1.2, opacity: ease(f, start, 8) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** One digit group of a fraction, struck out at `cut`. */
const Num: React.FC<{ v: string; size: number; cut?: number; keep?: number; glow?: number }> = ({ v, size, cut = INF, keep = INF, glow = INF }) => {
  const f = useCurrentFrame();
  const p = ease(f, cut, 10);
  const k = Math.max(ease(f, keep, 10), ease(f, glow, 10));
  return (
    <span style={{ position: 'relative', fontSize: size, lineHeight: 1.12, fontWeight: 900, padding: '0 8px', borderRadius: 10, background: k > 0 ? `rgba(33,196,93,${0.28 * k})` : undefined }}>
      <span style={{ opacity: 1 - 0.6 * p }}>{v}</span>
      {p > 0 && <span style={{ position: 'absolute', left: 0, top: '46%', width: `${100 * p}%`, height: 7, borderRadius: 4, background: RED, transform: 'rotate(-18deg)' }} />}
    </span>
  );
};
type FracP = { n: string; d: string; size?: number; color?: string; sn?: number; sd?: number; kn?: number; kd?: number; gd?: number };
const Frac: React.FC<FracP> = ({ n, d, size = 56, color = INK, sn, sd, kn, kd, gd }) => (
  <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', color, verticalAlign: 'middle' }}>
    <Num v={n} size={size} cut={sn} keep={kn} />
    <span style={{ alignSelf: 'stretch', height: Math.max(5, size * 0.09), background: color, borderRadius: 3, margin: '3px 0' }} />
    <Num v={d} size={size} cut={sd} keep={kd} glow={gd} />
  </span>
);

/** A tile of the train. `fill` = frame when the numbers replace the "?"; `ring` = highlight; `x` = strike the whole tile. */
type Cell = (FracP & { c: string; at?: number; fill?: number; ring?: number; x?: number }) | { t: string; at?: number };
const Train: React.FC<{ x: number; y: number; cells: Cell[]; size?: number; tw?: number; gap?: number; sep?: string }> = ({ x, y, cells, size = 56, tw = 130, gap = 14, sep = '×' }) => {
  const f = useCurrentFrame();
  const h = size * 2.24 + 40;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, alignItems: 'center', height: h, whiteSpace: 'nowrap' }}>
      {cells.map((c, i) => {
        const a = c.at ?? -99;
        const prev = cells[i - 1];
        const bare = (z?: Cell) => !z || ('t' in z && z.t !== '⋯');
        const o = ease(f, a, 8);
        return (
          <span key={i} style={{ display: 'contents' }}>
            {!bare(prev) && !bare(c) && <span style={{ fontSize: 48, fontWeight: 900, color: C.muted, opacity: o }}>{sep}</span>}
            {'t' in c ? (
              <span style={{ minWidth: c.t === '⋯' ? 70 : undefined, textAlign: 'center', fontSize: 64, fontWeight: 900, color: INK, opacity: o }}>{c.t}</span>
            ) : (
              <span style={{ position: 'relative', boxSizing: 'border-box', width: tw, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 22, background: '#fff', border: `5px ${f < (c.fill ?? -99) ? 'dashed' : 'solid'} ${c.c}`, opacity: o, transform: `scale(${(a < 0 ? 1 : 0.8 + 0.2 * Math.min(1.1, pop(f, a))) * (1 + 0.08 * ease(f, c.ring ?? INF, 10))})`, boxShadow: f >= (c.ring ?? INF) ? `0 0 0 8px ${c.c}44` : '0 4px 14px rgba(30,40,80,0.08)' }}>
                {f < (c.fill ?? -99) ? <span style={{ fontSize: 64, fontWeight: 900, color: c.c }}>?</span> : <Frac {...c} size={size} color={c.c} />}
                {f >= (c.x ?? INF) && <span style={{ position: 'absolute', left: -6, right: -6, top: '48%', height: 10, borderRadius: 5, background: RED, transform: 'rotate(-40deg)' }} />}
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
};

// ---------- question card and choices ----------
const F1: [string, string][] = [['1', '2'], ['3', '4'], ['5', '6'], ['99', '100']];
const F2: [string, string][] = [['1', '2'], ['3', '4'], ['23', '24']];
/** `say` = frame each fraction is read; `den` = frame each denominator lights up. */
const QCard: React.FC<{ fr: [string, string][]; mark?: number; say?: number[]; den?: number[]; w?: number }> = ({ fr, mark = -99, say = [], den = [], w = 1200 }) => {
  const f = useCurrentFrame();
  const big = w > 1300;
  return (
    <div style={{ position: 'absolute', left: 90, top: 140, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px 26px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={{ fontSize: 58, fontWeight: 600, marginBottom: 14 }}>Which is <Mark on={mark}>closest</Mark> to</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: big ? 40 : 26, fontSize: big ? 80 : 60, fontWeight: 900 }}>
        {fr.map(([n, d], i) => {
          const p = say[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - say[i]) / 34)));
          return (
            <span key={i} style={{ display: 'contents' }}>
              {i > 0 && <span style={{ color: C.muted }}>×</span>}
              {i === fr.length - 1 && <><span>⋯</span><span style={{ color: C.muted }}>×</span></>}
              <span style={{ transform: `scale(${1 + 0.14 * p})` }}><Frac n={n} d={d} size={big ? 100 : 76} color={p > 0.05 ? PV : INK} gd={den[i]} /></span>
            </span>
          );
        })}
        <span>?</span>
      </div>
    </div>
  );
};

type Val = string | [string, string];
const CH: Val[] = ['0.0001', '0.01', '0.08', '0.5', '1'];
const VCH: Val[] = [['1', '100'], ['1', '25'], ['1', '6'], ['3', '8'], ['1', '2']];
const ChoiceRow: React.FC<{ vals: Val[]; x?: number; y: number; start?: number; say?: number[]; greenAt?: number }> = ({ vals, x = 90, y, start = -99, say = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {vals.map((v, i) => {
        const p = say[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - say[i]) / 40)));
        const g = i === 2 && f >= greenAt; // the right choice is C in both questions
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, background: g ? OK : C.card, color: g ? '#fff' : INK, border: `4px solid ${g ? OK : p > 0.05 ? PV : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: 54, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.08 * p) * (g ? Math.min(1.08, pop(f, greenAt)) : 1)})` }}>
            <span style={{ color: g ? '#fff' : PV }}>{'ABCDE'[i]}</span>
            {typeof v === 'string' ? v : <Frac n={v[0]} d={v[1]} size={52} color={g ? '#fff' : INK} />}
            {g && <span>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- number line ----------
const NY = 670;
const NX = (v: number) => 240 + v * 12000; // 0 to 0.12
const VX = (v: number) => 200 + v * 3200; // 0 to 1/2
const LineBar: React.FC<{ start?: number; to: number }> = ({ start = -99, to }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 200, top: NY - 4, width: (to - 200) * ease(f, start, 14), height: 8, borderRadius: 4, background: '#b9c0cf' }} />;
};
const NTick: React.FC<{ x: number; dx?: number; start?: number; color?: string; dot?: boolean; children: React.ReactNode }> = ({ x, dx = 0, start = -99, color = INK, dot, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: ease(f, start, 8) }}>
      <div style={{ position: 'absolute', left: x - 3, top: NY - 18, width: 6, height: 36, borderRadius: 3, background: color }} />
      {dot && <div style={{ position: 'absolute', left: x - 18, top: NY - 18, width: 36, height: 36, borderRadius: 18, background: color, transform: `scale(${pop(f, start)})` }} />}
      <div style={{ position: 'absolute', left: x + dx, top: NY + 24, transform: 'translateX(-50%)', fontSize: 50, fontWeight: 900, color, lineHeight: 1.1 }}>{children}</div>
    </div>
  );
};
const Pin: React.FC<{ x: number; start?: number; color: string; children: React.ReactNode }> = ({ x, start = -99, color, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  return (
    <div style={{ opacity: p, transform: `translateY(${(1 - p) * -60}px)` }}>
      <div style={{ position: 'absolute', left: x - 5, top: NY - 74, width: 10, height: 56, background: color }} />
      <div style={{ position: 'absolute', left: x - 18, top: NY - 28, width: 0, height: 0, borderLeft: '18px solid transparent', borderRight: '18px solid transparent', borderTop: `24px solid ${color}` }} />
      <div style={{ position: 'absolute', left: x, top: NY - 78, transform: 'translate(-50%, -100%)', textAlign: 'center', whiteSpace: 'nowrap', fontSize: 52, fontWeight: 900, color, lineHeight: 1.1 }}>{children}</div>
    </div>
  );
};
const Shade: React.FC<{ a: number; b: number; start: number }> = ({ a, b, start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: a, top: NY - 50, width: (b - a) * ease(f, start, 16), height: 100, background: 'rgba(12,194,129,0.22)', borderRadius: 8 }} />;
};
/** A measured gap under the line, label below. */
const Gap: React.FC<{ a: number; b: number; start: number; color: string; arrow?: boolean; children: React.ReactNode }> = ({ a, b, start, color, arrow, children }) => {
  const f = useCurrentFrame();
  const y = NY + 100;
  return (
    <div style={{ opacity: ease(f, start, 6) }}>
      <div style={{ position: 'absolute', left: a, top: y, width: (b - a) * ease(f, start, 14), height: 8, background: color, borderRadius: 4 }} />
      <div style={{ position: 'absolute', left: a, top: y - 12, width: 6, height: 32, background: color }} />
      {arrow
        ? <div style={{ position: 'absolute', left: b - 4, top: y - 14, width: 0, height: 0, borderTop: '18px solid transparent', borderBottom: '18px solid transparent', borderLeft: `26px solid ${color}` }} />
        : <div style={{ position: 'absolute', left: b - 6, top: y - 12, width: 6, height: 32, background: color }} />}
      <div style={{ position: 'absolute', left: (a + b) / 2, top: y + 16, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 50, fontWeight: 900, color, lineHeight: 1.1 }}>{children}</div>
    </div>
  );
};

// ================= scenes =================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const roll = (1 - ease(f, -6, 40)) * 900;
  return (
    <>
      <Chip x={960} y={180} center start={0} color={PV} size={72}>50 fractions</Chip>
      <div style={{ position: 'absolute', inset: 0, transform: `translateX(${roll}px)` }}>
        <Train x={170} y={390} size={92} tw={230} gap={24} cells={[{ n: '1', d: '2', c: PV }, { n: '3', d: '4', c: PV }, { n: '5', d: '6', c: PV }, { t: '⋯' }, { n: '99', d: '100', c: PV }]} />
      </div>
      <Label x={1540} y={415} size={150} start={wf(scene, 0, 'where')} color={QA}>= ?</Label>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard fr={F1} w={1740} mark={wf(scene, 1, 'closest')} say={[wf(scene, 0, 'one half'), wf(scene, 0, 'three quarters'), wf(scene, 0, 'five sixths'), wf(scene, 0, 'ninety-nine')]} />
    <ChoiceRow vals={CH} y={550} say={[wf(scene, 2, 'one ten'), wf(scene, 2, 'one hundredth'), wf(scene, 2, 'eight hundredths'), wf(scene, 3, 'one half'), wf(scene, 3, 'e one', 1)]} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const t2 = wf(scene, 0, 'two to');
  return (
    <>
      <QCard fr={F1} w={1740} den={[t2, t2 + 5, t2 + 10, t2 + 20]} />
      <ChoiceRow vals={CH} y={550} />
      <Win to={wf(scene, 1, 'we only need')}>
        <Chip x={90} y={700} start={wf(scene, 0, 'fifty fractions')} color={PV} size={56}>50 fractions</Chip>
        <Chip x={560} y={700} start={wf(scene, 0, 'each less')} color={PV} soft size={56}>each &lt; 1</Chip>
      </Win>
      <Chip x={90} y={700} start={wf(scene, 1, 'we only need')} color={C.primary} size={56}>nearest choice, not the exact product</Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard fr={F1} />
    <ChoiceRow vals={CH} y={540} />
    <Countdown scene={scene} seconds={5} x={1590} y={500} tick={TICK} />
  </>
);

const Sol1Start: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tF = wf(scene, 0, 'floor');
  const tC = wf(scene, 0, 'ceiling');
  const beam = (y: number, t: number, c: string, dy: number) => <div style={{ position: 'absolute', left: 300, top: y + (1 - ease(f, t, 14)) * dy, width: 1320, height: 22, borderRadius: 11, background: c, opacity: ease(f, t, 10) }} />;
  return (
    <>
      {beam(270, tC, QA, -80)}
      <Label x={960} y={180} center start={tC} color={QA} size={64}>ceiling = ?</Label>
      {beam(690, tF, RB, 80)}
      <Label x={960} y={725} center start={tF} color={RB} size={64}>floor = ?</Label>
      <Train x={590} y={390} size={66} tw={168} cells={[{ n: '1', d: '2', c: PV }, { n: '3', d: '4', c: PV }, { n: '5', d: '6', c: PV }, { t: '⋯' }, { n: '99', d: '100', c: PV }]} />
      <Label x={360} y={410} size={120} start={wf(scene, 0, 'product p', 1)} color={PV}>P =</Label>
    </>
  );
};

/** P's train over its partners' train, in the same columns. */
const Rows: React.FC<{ low: Cell[]; name: string; c: string; nameAt: number }> = ({ low, name, c, nameAt }) => (
  <>
    <Label x={100} y={178} size={84} start={-99} color={PV}>P =</Label>
    <Train x={270} y={140} tw={140} cells={[{ n: '1', d: '2', c: PV }, { n: '3', d: '4', c: PV }, { n: '5', d: '6', c: PV }, { t: '⋯' }, { n: '99', d: '100', c: PV }]} />
    <Label x={100} y={418} size={84} start={nameAt} color={c}>{name} =</Label>
    <Train x={270} y={380} tw={140} cells={low} />
  </>
);

const UnitBar: React.FC<{ y: number; n: string; frac: number; c: string; at: number; gapAt: number; gap: string }> = ({ y, n, frac, c, at, gapAt, gap }) => {
  const f = useCurrentFrame();
  const W = 1000;
  return (
    <div style={{ opacity: ease(f, at, 8) }}>
      <Label x={250} y={y} start={-99} color={c} size={54}>{n}</Label>
      <div style={{ position: 'absolute', left: 370, top: y, width: W, height: 64, boxSizing: 'border-box', borderRadius: 12, border: '4px solid #b9c0cf', background: '#fff' }} />
      <div style={{ position: 'absolute', left: 370, top: y, width: W * frac * ease(f, at, 16), height: 64, borderRadius: 12, background: c }} />
      <div style={{ position: 'absolute', left: 370 + W * frac, top: y, width: W * (1 - frac), height: 64, borderRadius: 12, background: RED, opacity: 0.75 * ease(f, gapAt, 8) }} />
      <Label x={1400} y={y} start={gapAt} color={RED} size={54}>{gap} short of 1</Label>
    </div>
  );
};

const Sol1Ceiling: SceneComponent = ({ scene }) => {
  const s = scene;
  const l = s.lines;
  const tB = wf(s, 4, 'line up', 1), tE = l[7].from;
  const blank = wf(s, 0, 'partner');
  const cut = wf(s, 5, 'cancels');
  const tO = wf(s, 4, 'and so on');
  const left = wf(s, 5, 'only one');
  return (
    <>
      <Win to={tB}>
        <Rows name="Q" c={QA} nameAt={wf(s, 3, 'that q', 1)} low={[
          { n: '2', d: '3', c: QA, at: blank, fill: wf(s, 1, 'two thirds') },
          { n: '4', d: '5', c: QA, at: blank + 4, fill: wf(s, 1, 'four fifths') },
          { n: '6', d: '7', c: QA, at: blank + 8, fill: wf(s, 1, 'the last') },
          { t: '⋯', at: blank + 10 },
          { n: '100', d: '101', c: QA, at: blank + 12, fill: wf(s, 1, 'gets one hundred', 1) },
        ]} />
        <Label x={1400} y={390} start={wf(s, 0, 'add one')} color={QA} size={60}>top + 1</Label>
        <Label x={1400} y={470} start={wf(s, 0, 'and one')} color={QA} size={60}>bottom + 1</Label>
        <Win from={l[2].from} to={l[3].from}>
          <UnitBar y={620} n="3/4" frac={3 / 4} c={PV} at={wf(s, 2, 'three quarters')} gapAt={wf(s, 2, 'a quarter')} gap="1/4" />
          <UnitBar y={720} n="4/5" frac={4 / 5} c={QA} at={wf(s, 2, 'four fifths')} gapAt={wf(s, 2, 'a fifth')} gap="1/5" />
        </Win>
        <Win from={l[3].from}>
          <Chip x={520} y={670} start={wf(s, 3, 'every partner')} color={QA} soft size={56}>every partner is bigger</Chip>
          <Eq x={1290} y={640} size={84} parts={[[T`${Pt} < ${Qt}`, wf(s, 3, 'so p', 1)]]} />
        </Win>
      </Win>

      <Win from={tB} to={tE}>
        <Eq x={58} y={155} size={66} parts={[[Pt, wf(s, 4, 'p times')], [T`\times`, wf(s, 4, 'times q')], [T`${Qt}\,=`, wf(s, 4, 'q one')]]} />
        <Train x={390} y={147} tw={132} gap={10} cells={[
          { n: '1', d: '2', c: PV, at: wf(s, 4, 'one half'), sd: cut, kn: left },
          { n: '2', d: '3', c: QA, at: wf(s, 4, 'two thirds'), sn: cut, sd: cut + 14 },
          { n: '3', d: '4', c: PV, at: wf(s, 4, 'three quarters'), sn: cut + 14, sd: cut + 28 },
          { n: '4', d: '5', c: QA, at: wf(s, 4, 'four fifths'), sn: cut + 28, sd: cut + 42 },
          { t: '⋯', at: tO },
          { n: '99', d: '100', c: PV, at: tO + 4, sn: cut + 56, sd: cut + 70 },
          { n: '100', d: '101', c: QA, at: tO + 8, sn: cut + 70, kd: left },
        ]} />
        <Eq x={90} y={350} size={66} parts={[
          [T`${Pt} \times ${Qt} = \dfrac{1}{101}`, wf(s, 5, 'one over')],
          [T`< \dfrac{1}{100}`, wf(s, 6, 'under one')],
        ]} />
        <Eq x={90} y={560} size={66} parts={[
          [T`${P2} = ${Pt} \times ${Pt}`, wf(s, 6, 'p squared')],
          [T`< ${Pt} \times ${Qt}`, wf(s, 6, 'smaller')],
          [T`< \dfrac{1}{100}`, wf(s, 6, 'still')],
        ]} />
        <Chip x={1290} y={590} start={wf(s, 6, 'because')} color={QA} soft size={54}>because P &lt; Q</Chip>
      </Win>

      <Win from={tE}>
        <Eq x={240} y={140} size={62} parts={[
          [T`${P2} < \dfrac{1}{100}`, tE],
          [T`= \left(\dfrac{1}{10}\right)^{\!2}`, wf(s, 7, 'one tenth squared')],
        ]} />
        <Eq x={240} y={340} size={62} parts={[
          [T`${Pt} < \dfrac{1}{10}`, wf(s, 7, 'p is under')],
          [T`= ${col(QA, '0.1')}`, wf(s, 7, 'under one tenth', 2)],
        ]} />
        <LineBar start={wf(s, 7, 'so p')} to={1760} />
        <NTick x={NX(0)} start={wf(s, 7, 'so p')}>0</NTick>
        <Pin x={NX(0.1)} start={wf(s, 7, 'under one tenth', 2)} color={QA}>ceiling</Pin>
        <NTick x={NX(0.1)} start={wf(s, 7, 'under one tenth', 2)} color={QA}>0.1</NTick>
      </Win>
    </>
  );
};

const Sol1Floor: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const l = s.lines;
  const tB = l[3].from, tE = l[4].from;
  const blank = wf(s, 0, 'partners');
  const tKeep = wf(s, 1, 'keep');
  const cut = wf(s, 3, 'chain');
  const left = wf(s, 3, 'leaves');
  const first: Cell = f < tKeep
    ? { n: '0', d: '1', c: RB, at: blank, fill: wf(s, 1, 'get zero'), x: wf(s, 1, 'zero') + 8 }
    : { n: '1', d: '2', c: RB, at: blank, ring: tKeep };
  return (
    <>
      <Win to={tB}>
        <Rows name="R" c={RB} nameAt={wf(s, 2, 'that r', 1)} low={[
          first,
          { n: '2', d: '3', c: RB, at: blank + 4, fill: wf(s, 1, 'two thirds') },
          { n: '4', d: '5', c: RB, at: blank + 8, fill: wf(s, 1, 'four fifths') },
          { t: '⋯', at: blank + 10 },
          { n: '98', d: '99', c: RB, at: blank + 12, fill: wf(s, 1, 'fifths') + 18 },
        ]} />
        <Label x={1400} y={390} start={wf(s, 0, 'take one')} color={RB} size={60}>top − 1</Label>
        <Label x={1400} y={470} start={wf(s, 0, 'and one')} color={RB} size={60}>bottom − 1</Label>
        <Eq x={270} y={640} size={84} parts={[[T`${Rt} < ${Pt}`, wf(s, 2, 'r is')]]} />
        <Eq x={860} y={640} size={84} parts={[[P2, wf(s, 2, 'p squared')], [T`> ${Pt} \times ${Rt}`, wf(s, 2, 'more')]]} />
      </Win>

      <Win from={tB} to={tE}>
        <Eq x={50} y={155} size={62} parts={[[T`${Pt} \times ${Rt}\,=`, tB]]} />
        <Train x={390} y={147} tw={126} gap={8} cells={[
          { n: '1', d: '2', c: RB, ring: wf(s, 3, 'extra') },
          { t: '× (' },
          { n: '1', d: '2', c: PV, sd: cut, kn: left },
          { n: '2', d: '3', c: RB, sn: cut, sd: cut + 6 },
          { n: '3', d: '4', c: PV, sn: cut + 6, sd: cut + 12 },
          { t: '⋯' },
          { n: '98', d: '99', c: RB, sn: cut + 18, sd: cut + 24 },
          { n: '99', d: '100', c: PV, sn: cut + 24, kd: left },
          { t: ')' },
        ]} />
        <Eq x={90} y={400} size={72} parts={[
          [T`${Pt} \times ${Rt} =`, wf(s, 3, 'one over')],
          [T`${col(RB, T`\dfrac{1}{2}`)} \times`, wf(s, 3, 'one over')],
          [T`\dfrac{1}{100}`, wf(s, 3, 'one over')],
          [T`= \dfrac{1}{200}`, wf(s, 3, 'one over two hundred')],
        ]} />
      </Win>

      <Win from={tE}>
        <Eq x={240} y={140} size={60} parts={[
          [T`${P2} > \dfrac{1}{200}`, tE],
          [T`= \dfrac{50}{10000}`, wf(s, 4, 'fifty')],
        ]} />
        <Eq x={240} y={325} size={60} parts={[
          [T`0.07^2`, wf(s, 4, 'seven hundredths')],
          [T`= \dfrac{49}{10000}`, wf(s, 4, 'forty-nine')],
          [T`< \dfrac{50}{10000}`, wf(s, 4, 'just under')],
        ]} />
        <Eq x={1240} y={220} size={84} parts={[[T`${Pt} >`, wf(s, 5, 'p is')], [col(RB, '0.07'), wf(s, 5, 'seven hundredths')]]} />
        <LineBar to={1760} />
        <NTick x={NX(0)}>0</NTick>
        <Pin x={NX(0.1)} color={QA}>ceiling</Pin>
        <NTick x={NX(0.1)} color={QA}>0.1</NTick>
        <Pin x={NX(0.07)} color={RB} start={wf(s, 5, 'seven hundredths')}>floor</Pin>
        <NTick x={NX(0.07)} color={RB} start={wf(s, 5, 'seven hundredths')}>0.07</NTick>
      </Win>
    </>
  );
};

const Sol1Answer: SceneComponent = ({ scene }) => {
  const s = scene;
  const t8 = wf(s, 2, 'eight hundredths');
  const tC = wf(s, 2, 'choice c');
  const L3 = s.lines[3].from;
  const half = wf(s, 1, 'one half');
  return (
    <>
      <Eq x={960} y={270} center size={84} parts={[[col(RB, '0.07'), wf(s, 0, 'seven')], [T`< ${Pt} <`, wf(s, 0, 'seven') + 10], [col(QA, '0.1'), wf(s, 0, 'ten hundredths')]]} />
      <ChoiceRow vals={CH} x={330} y={150} start={0} greenAt={tC} />
      <Shade a={NX(0.07)} b={NX(0.1)} start={wf(s, 0, 'between')} />
      <LineBar to={1760} />
      <NTick x={NX(0)}>0</NTick>
      <Pin x={NX(0.1)} color={QA}>ceiling</Pin>
      <NTick x={NX(0.1)} color={QA}>0.1</NTick>
      <Pin x={NX(0.07)} color={RB}>floor</Pin>
      <NTick x={NX(0.07)} color={RB}>0.07</NTick>
      <NTick x={NX(0.01)} start={wf(s, 1, 'one hundredth')}>0.01</NTick>
      <Win to={L3}>
        <Gap a={NX(0.01)} b={NX(0.07)} start={wf(s, 1, 'six hundredths')} color={RED}>at least 0.06</Gap>
        <Label x={1710} y={NY - 80} start={half}>0.5 →</Label>
        <Gap a={NX(0.1)} b={1830} arrow start={wf(s, 1, 'forty')} color={RED}>at least 0.4</Gap>
      </Win>
      <NTick x={NX(0.08)} start={t8} color={OK} dot>0.08</NTick>
      <Win from={L3}>
        <Gap a={NX(0.07)} b={NX(0.08)} start={wf(s, 3, 'our floor')} color={OK}>0.01</Gap>
        <Gap a={NX(0.08)} b={NX(0.1)} start={wf(s, 3, 'two hundredths')} color={OK}>0.02</Gap>
      </Win>
      <Confetti x={960} y={190} start={lineEnd(s, 2)} seed={7} />
      <Chime start={lineEnd(s, 2)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const s = scene;
  const l = s.lines;
  const c2 = '#0a9a67';
  return (
    <>
      <Win to={l[7].from}>
        <Eq x={90} y={140} size={60} parts={[
          [T`${P2} =`, wf(s, 0, 'p squared')],
          [T`\dfrac{1 \cdot 1 \cdot 3 \cdot 3 \cdot 5 \cdot 5 \cdots 99 \cdot 99}{2 \cdot 2 \cdot 4 \cdot 4 \cdot 6 \cdot 6 \cdots 100 \cdot 100}`, wf(s, 0, 'every top')],
        ]} />
        <Chip x={1290} y={172} start={wf(s, 0, 'twice')} color={PV} soft>each one twice</Chip>
      </Win>

      <Win from={l[1].from} to={l[3].from}>
        <Eq x={240} y={310} size={72} parts={[[T`3 \times 5`, wf(s, 1, 'three times')], [T`= 15`, wf(s, 1, 'fifteen')]]} />
        <Chip x={740} y={345} start={wf(s, 1, 'one less')} color={c2}>1 less</Chip>
        <Eq x={1040} y={310} size={72} parts={[[T`4^2`, wf(s, 1, 'four squared')], [T`= 16`, wf(s, 1, 'sixteen')]]} />
        <Win from={wf(s, 2, 'the odd')}>
          <div style={{ position: 'absolute', left: 90, top: 470, width: 1740, boxSizing: 'border-box', background: '#fff', border: `6px solid ${c2}`, borderRadius: 26, padding: '14px 34px', fontSize: 52, fontWeight: 800, lineHeight: 1.25, textAlign: 'center', textWrap: 'balance' }}>
            The two odd neighbors of an even number multiply to <span style={{ color: c2 }}>1 less</span> than its square
          </div>
        </Win>
        <Eq x={240} y={650} size={72} parts={[[T`1 \times 3 = 3`, wf(s, 2, 'always')]]} />
        <Chip x={740} y={685} start={wf(s, 2, 'one less')} color={c2}>1 less</Chip>
        <Eq x={1040} y={650} size={72} parts={[[T`2^2 = 4`, wf(s, 2, 'its square')]]} />
      </Win>

      <Win from={l[3].from} to={wf(s, 5, 'pair')}>
        <Eq x={90} y={335} size={60} parts={[
          [T`${P2} =`, wf(s, 4, 'left over')],
          [T`\dfrac{1 \times 3}{2^2}`, wf(s, 3, 'one times three')],
          [T`\times \dfrac{3 \times 5}{4^2}`, wf(s, 3, 'three times five')],
          [T`\times \cdots \times`, wf(s, 3, 'up to')],
          [T`\dfrac{97 \times 99}{98^2}`, wf(s, 3, 'ninety-eight')],
          [T`\times ${col(QA, T`\dfrac{99}{100 \times 100}`)}`, wf(s, 4, 'left over')],
        ]} />
        <Chip x={290} y={515} start={wf(s, 4, 'every pair')} color={c2} soft>each pair &lt; 1</Chip>
        <Chip x={1190} y={515} start={wf(s, 4, 'left over')} color={QA} soft>left over</Chip>
        <Eq x={90} y={650} size={66} parts={[
          [T`${P2} < ${col(QA, T`\dfrac{99}{10000}`)}`, wf(s, 4, "that's under")],
          [T`< \dfrac{1}{100}`, wf(s, 4, 'one hundredth')],
        ]} />
        <Chip x={900} y={682} start={wf(s, 4, 'again')} color={QA}>same ceiling</Chip>
      </Win>

      <Win from={wf(s, 5, 'pair')} to={wf(s, 6, 'like it')}>
        <Eq x={240} y={330} size={72} parts={[[T`2 \times 4`, wf(s, 5, 'two times')], [T`= 8`, wf(s, 5, 'eight')]]} />
        <Chip x={740} y={365} start={wf(s, 5, 'one less')} color={c2}>1 less</Chip>
        <Eq x={1040} y={330} size={72} parts={[[T`3^2 = 9`, wf(s, 5, 'three squared')]]} />
        <Eq x={240} y={560} size={76} parts={[[T`\dfrac{3^2}{2 \times 4} = \dfrac{9}{8}`, wf(s, 5, 'nine over')], [T`> 1`, wf(s, 5, 'more')]]} />
      </Win>

      <Win from={wf(s, 6, 'like it')} to={l[7].from}>
        <Eq x={90} y={335} size={60} parts={[
          [T`${P2} =`, wf(s, 6, 'a two')],
          [T`\dfrac{3^2}{2 \times 4}`, wf(s, 6, 'like it')],
          [T`\times \dfrac{5^2}{4 \times 6} \times \cdots \times \dfrac{99^2}{98 \times 100}`, wf(s, 6, 'like it')],
          [T`\times ${col(RB, T`\dfrac{1}{2 \times 100}`)}`, wf(s, 6, 'a two')],
        ]} />
        <Chip x={290} y={515} start={wf(s, 6, 'like it', 1)} color={c2} soft>each pair &gt; 1</Chip>
        <Chip x={1190} y={515} start={wf(s, 6, 'are left', 1)} color={RB} soft>left over</Chip>
        <Eq x={90} y={650} size={66} parts={[[T`${P2} > ${col(RB, T`\dfrac{1}{200}`)}`, wf(s, 6, 'one over')]]} />
        <Chip x={620} y={682} start={wf(s, 6, 'same floor')} color={RB}>same floor</Chip>
      </Win>

      <Win from={l[7].from}>
        <Eq x={960} y={160} center size={84} parts={[[col(RB, '0.07'), wf(s, 7, 'floor')], [T`< ${Pt} <`, wf(s, 7, 'floor') + 8], [col(QA, '0.1'), wf(s, 7, 'ceiling')]]} />
        <ChoiceRow vals={CH} x={330} y={360} start={l[7].from} greenAt={wf(s, 7, 'choice c')} />
        <Win from={wf(s, 7, 'use this')}>
          <div style={{ position: 'absolute', left: 160, top: 560, width: 1600, boxSizing: 'border-box', background: '#fff', border: `6px solid ${c2}`, borderRadius: 26, padding: '18px 34px', fontSize: 54, fontWeight: 800, lineHeight: 1.25, textAlign: 'center' }}>
            Use it when tops and bottoms are <span style={{ color: c2 }}>next-door numbers</span>
          </div>
        </Win>
      </Win>
    </>
  );
};

/** The running product after 1, 2, …, 50 fractions. */
const PART = range(50).reduce<number[]>((a, i) => [...a, (a[i - 1] ?? 1) * ((2 * i + 1) / (2 * i + 2))], []);

const Trap: React.FC<{ from: number; to?: number; letter: string; val: string; strike: number; children: React.ReactNode }> = ({ from, to, letter, val, strike, children }) => {
  const f = useCurrentFrame();
  return (
    <Win from={from} to={to}>
      <div style={{ position: 'absolute', left: 90, top: 140, width: 1740, height: 670, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: 140, top: 180, display: 'flex', gap: 22, alignItems: 'center', border: `5px solid ${RED}`, borderRadius: 20, padding: '4px 30px', fontSize: 72, fontWeight: 900, color: RED }}>
        <span>{letter}</span><span style={{ color: INK }}>{val}</span>
        <span style={{ position: 'absolute', left: 6, top: '47%', width: `calc(${100 * ease(f, strike, 12)}% - 12px)`, height: 9, borderRadius: 5, background: RED }} />
      </div>
      {children}
    </Win>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const l = s.lines;
  const t4 = wf(s, 2, 'after four');
  const sh = wf(s, 3, 'but fifty');
  return (
    <>
      <Trap from={0} to={l[1].from} letter="A" val="0.0001" strike={wf(s, 0, 'but we')}>
        <Eq x={140} y={365} size={66} parts={[[T`\left(\dfrac{1}{100}\right)^{\!2}`, wf(s, 0, 'squared one')], [T`= \dfrac{1}{10000} = 0.0001`, wf(s, 0, 'hundredth')]]} />
        <Eq x={140} y={600} size={66} parts={[[<span key="u" style={{ color: OK, fontSize: 60, fontWeight: 900 }}>Undo it:</span>, wf(s, 0, 'but we')], [T`${P2} < \dfrac{1}{100}`, wf(s, 0, 'but we')], [T`\;\Rightarrow\; ${Pt} < \dfrac{1}{10}`, wf(s, 0, 'but we') + 12]]} />
      </Trap>
      <Trap from={l[1].from} to={l[2].from} letter="B" val="0.01" strike={wf(s, 1, 'not for')}>
        <Eq x={140} y={350} size={84} parts={[[T`${P2} < 0.01`, wf(s, 1, 'ceiling')], [<span key="c" style={{ color: QA, fontSize: 58, marginLeft: 40 }}>ceiling for P²</span>, wf(s, 1, 'ceiling')]]} />
        <Eq x={140} y={560} size={84} parts={[[Pt, wf(s, 1, 'p itself')], [T`> 0.07`, wf(s, 1, 'p itself', 1)], [<span key="f" style={{ color: RB, fontSize: 58, marginLeft: 40 }}>P is above 0.01</span>, wf(s, 1, 'p itself', 1) + 10]]} />
      </Trap>
      <Trap from={l[2].from} to={l[3].from} letter="D" val="0.5" strike={wf(s, 2, 'just')}>
        <Train x={140} y={350} size={66} tw={140} cells={[
          { n: '1', d: '2', c: PV, ring: wf(s, 2, 'first') },
          { n: '3', d: '4', c: PV, at: t4 }, { n: '5', d: '6', c: PV, at: t4 + 5 }, { n: '7', d: '8', c: PV, at: t4 + 10 },
        ]} />
        <Eq x={1010} y={365} size={76} parts={[[T`= \dfrac{35}{128}`, wf(s, 2, 'four fractions', 1)], [T`\approx 0.27`, wf(s, 2, 'four fractions', 1) + 10]]} />
        <Label x={140} y={610} start={wf(s, 2, 'first fraction')} color={RED} size={58}>0.5 is only the first fraction, and 49 more follow!</Label>
      </Trap>
      <Trap from={l[3].from} letter="E" val="1" strike={wf(s, 3, 'but fifty')}>
        <Win to={sh}>
          <Eq x={140} y={400} size={84} parts={[[T`1 \times 1 \times 1 \times \cdots \times 1`, wf(s, 3, 'rounding')], [T`= 1`, wf(s, 3, 'to one', 1)]]} />
        </Win>
        <Win from={sh}>
          <div style={{ position: 'absolute', left: 200, top: 740, width: 1560, height: 5, background: '#b9c0cf' }} />
          {PART.map((p, i) => <div key={i} style={{ position: 'absolute', left: 210 + i * 31, top: 740 - p * 800 * ease(f, sh + i * 0.6, 8), width: 23, height: p * 800 * ease(f, sh + i * 0.6, 8), borderRadius: '6px 6px 0 0', background: PV }} />)}
          <Label x={1700} y={600} center start={wf(s, 3, 'add up')} color={OK} size={58}>≈ 0.08</Label>
          <Label x={560} y={250} start={sh} size={58}>the product after 1, 2, 3, …, 50 fractions</Label>
        </Win>
      </Trap>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const s = scene;
  return (
    <>
      <QCard fr={F2} mark={wf(s, 1, 'closest')} say={[wf(s, 0, 'one half'), wf(s, 0, 'three quarters'), wf(s, 0, 'twenty-three')]} />
      <ChoiceRow vals={VCH} y={550} start={s.lines[1].from - 6} say={[wf(s, 1, 'one hundredth'), wf(s, 1, 'one twenty'), wf(s, 1, 'one sixth'), wf(s, 1, 'three eighths'), wf(s, 1, 'one half')]} />
      <Chip x={1360} y={250} start={wf(s, 0, 'stop sooner')} color={PV} size={56}>stops at 23/24</Chip>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard fr={F2} />
    <ChoiceRow vals={VCH} y={550} />
    <Countdown scene={scene} seconds={5} x={1590} y={500} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const s = scene;
  const l = s.lines;
  const cut = wf(s, 0, 'over twenty-five so');
  const left = wf(s, 0, 'so one');
  const L3 = l[3].from;
  const L1 = wf(s, 1, 'take'); // the ceiling stays 2 s
  const t6 = wf(s, 4, 'one sixth');
  const g = '#0a9a67';
  return (
    <>
      <Win to={L1}>
        <Eq x={58} y={155} size={66} parts={[[T`${Pt} \times ${Qt}\,=`, 0]]} />
        <Train x={390} y={147} tw={132} gap={10} cells={[
          { n: '1', d: '2', c: PV, sd: cut, kn: left }, { n: '2', d: '3', c: QA, sn: cut, sd: cut + 6 }, { n: '3', d: '4', c: PV, sn: cut + 6, sd: cut + 12 },
          { t: '⋯' }, { n: '23', d: '24', c: PV, sn: cut + 18, sd: cut + 24 }, { n: '24', d: '25', c: QA, ring: wf(s, 0, 'twenty-four'), sn: cut + 24, kd: left },
        ]} />
        <Eq x={1500} y={155} size={66} parts={[[T`= \dfrac{1}{25}`, wf(s, 0, 'one over')]]} />
        <Eq x={240} y={385} size={64} parts={[[P2, wf(s, 0, 'p squared')], [T`< \dfrac{1}{25}`, wf(s, 0, 'less than that')], [T`= \left(\dfrac{1}{5}\right)^{\!2}`, wf(s, 0, 'so p')]]} />
        <Eq x={240} y={610} size={66} parts={[[T`${Pt} <`, wf(s, 0, 'so p', 1)], [col(QA, T`\dfrac{1}{5}`), wf(s, 0, 'one fifth')]]} />
        <Chip x={620} y={643} start={wf(s, 0, 'one fifth') + 6} color={QA}>ceiling</Chip>
      </Win>
      <Win from={L1} to={L3}>
        <Eq x={240} y={145} size={62} parts={[[T`${Pt} \times ${Rt} =`, wf(s, 1, 'take')], [T`${col(RB, T`\dfrac{1}{2}`)} \times`, wf(s, 1, 'half')], [T`\dfrac{1}{24}`, wf(s, 1, 'one over')], [T`= \dfrac{1}{48}`, wf(s, 1, 'one over forty-eight')]]} />
        <Chip x={1080} y={175} start={wf(s, 1, 'one over')} color={RB} soft>the chain leaves 1/24</Chip>
        <Eq x={240} y={345} size={62} parts={[[P2, wf(s, 1, 'p squared')], [T`> \dfrac{1}{48}`, wf(s, 1, 'one over forty-eight')]]} />
        <Eq x={240} y={560} size={62} parts={[[T`\left(\dfrac{1}{7}\right)^{\!2}`, wf(s, 2, 'one seventh')], [T`= \dfrac{1}{49}`, wf(s, 2, 'one over')], [T`< \dfrac{1}{48}`, wf(s, 2, 'just under')]]} />
        <Eq x={1080} y={555} size={76} parts={[[T`${Pt} >`, wf(s, 2, 'p is')], [col(RB, T`\dfrac{1}{7}`), wf(s, 2, 'than one seventh', 1)]]} />
        <Chip x={1420} y={590} start={wf(s, 2, 'than one seventh', 1) + 6} color={RB}>floor</Chip>
      </Win>
      <Win from={L3}>
        <ChoiceRow vals={VCH} x={330} y={150} greenAt={wf(s, 4, 'third choice')} />
        <Eq x={1280} y={345} center size={66} parts={[[T`${col(RB, T`\dfrac{1}{7}`)} < ${Pt} < ${col(QA, T`\dfrac{1}{5}`)}`, L3]]} />
        <Shade a={VX(1 / 7)} b={VX(1 / 5)} start={wf(s, 3, 'one fifth')} />
        <LineBar to={1870} />
        <Pin x={VX(1 / 7)} color={RB} start={wf(s, 3, 'one seventh')}><Frac n="1" d="7" size={54} color={RB} /></Pin>
        <Pin x={VX(1 / 5)} color={QA} start={wf(s, 3, 'one fifth')}><Frac n="1" d="5" size={54} color={QA} /></Pin>
        {([[1 / 100, '1', '100'], [1 / 25, '1', '25'], [3 / 8, '3', '8'], [1 / 2, '1', '2']] as [number, string, string][]).map(([v, n, d]) => <NTick key={d} x={VX(v)} dx={d === '100' ? -20 : 0} start={wf(s, 3, 'nearest')}><Frac n={n} d={d} size={48} /></NTick>)}
        <Win to={t6}><NTick x={VX(1 / 6)} start={wf(s, 3, 'nearest')}><Frac n="1" d="6" size={50} /></NTick></Win>
        <Win from={t6}><NTick x={VX(1 / 6)} start={t6} color={g} dot><Frac n="1" d="6" size={50} color={g} /></NTick></Win>
        <Confetti x={960} y={220} start={lineEnd(s, 4)} seed={11} />
        <Chime start={lineEnd(s, 4)} />
      </Win>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const s = scene;
  const p = wf(s, 0, 'partner');
  const cut = wf(s, 0, 'whole chain');
  const L1 = s.lines[1].from;
  return (
    <>
      <Win to={L1}>
        <Label x={960} y={190} center start={wf(s, 0, 'give each')} size={64}>Give each fraction a <span style={{ color: QA }}>close partner</span></Label>
        <Train x={505} y={360} size={70} tw={150} gap={16} cells={[
          { n: '1', d: '2', c: PV, sd: cut }, { n: '2', d: '3', c: QA, fill: p, sn: cut, sd: cut + 8 }, { n: '3', d: '4', c: PV, sn: cut + 8, sd: cut + 16 }, { n: '4', d: '5', c: QA, fill: p + 5, sn: cut + 16, sd: cut + 24 }, { t: '⋯' },
        ]} />
        <Label x={960} y={660} center start={cut} size={64} color={C.primary}>the whole chain cancels</Label>
      </Win>
      <Win from={L1}>
        <Eq x={960} y={250} center size={96} parts={[[T`${col(RB, T`\text{floor}`)} < ${P2} < ${col(QA, T`\text{ceiling}`)}`, wf(s, 1, 'traps')]]} />
        <Chip x={960} y={520} center start={wf(s, 1, 'remember')} color={PV} size={72}>P², so undo the square!</Chip>
      </Win>
      <SignOff start={wf(s, 1, 'happy')} text="Happy trapping!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1,
  'sol1-start': Sol1Start, 'sol1-ceiling': Sol1Ceiling, 'sol1-floor': Sol1Floor, 'sol1-answer': Sol1Answer,
  sol2: Sol2, traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail: the train and a question mark, no answer, no choices, no partners.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Where', 'Does It', <span key="l" style={{ color: PV }}>Land?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 50 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 70, fontWeight: 900, color: C.muted }}>
        <Frac n="1" d="2" size={118} color={INK} />×<Frac n="3" d="4" size={118} color={INK} />×<span>⋯</span>×<Frac n="99" d="100" size={118} color={INK} />
      </div>
      <div style={{ background: QA, color: '#fff', borderRadius: 999, padding: '6px 60px', fontSize: 130, fontWeight: 900, lineHeight: 1.15 }}>≈ ?</div>
    </div>
  </ThumbFrame>
);
