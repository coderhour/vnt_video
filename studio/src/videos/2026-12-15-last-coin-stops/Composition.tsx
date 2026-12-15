import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-last-coin-stops';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const GRY = '#c9ced6';

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken occurrence of `word` in line i (words.json). */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, fr] of ws) {
    if (w === word.toLowerCase() && seen++ === nth) return s.lines[i].from + fr + off;
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- generic blocks ----------
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 60, color = C.ink, lastColor, end = INF, gap = 12,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A fraction (KaTeX) + a text, on one row; both fade in at their own frames. */
const Note: React.FC<{ x: number; y: number; frac: string; fracAt: number; text: string; textAt: number; color: string; end?: number; size?: number }> = ({ x, y, frac, fracAt, text, textAt, color, end = INF, size = 60 }) => {
  const f = useCurrentFrame();
  if (f < fracAt || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7) }}>
      <span style={{ opacity: ease(f, fracAt, 8), transform: `translateY(${(1 - ease(f, fracAt, 10)) * 12}px)` }}><Tex tex={frac} size={size} color={color} /></span>
      <span style={{ opacity: ease(f, textAt, 8), fontSize: 50, fontWeight: 900, color, transform: `translateY(${(1 - ease(f, textAt, 10)) * 12}px)` }}>{text}</span>
    </div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

// ---------- coins and the timeline ----------
const Coin: React.FC<{ x?: number; y?: number; cs: number; v: string; fs?: number; o?: number; sc?: number; glow?: boolean; abs?: boolean }> = ({ x = 0, y = 0, cs, v, fs, o = 1, sc = 1, glow = false, abs = true }) => (
  <div style={{ position: abs ? 'absolute' : 'relative', left: abs ? x : undefined, top: abs ? y : undefined, flex: 'none', width: cs, height: cs, borderRadius: '50%', background: v === 'H' ? GRN : GRY, color: v === 'H' ? '#fff' : '#4b5260', display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: fs ?? (cs >= 64 ? 48 : Math.round(cs * 0.62)), fontWeight: 900, lineHeight: 1, opacity: o, transform: `scale(${sc})`, boxShadow: glow ? `0 0 34px 10px rgba(33,196,93,0.65)` : '0 3px 8px rgba(30,40,80,0.18)', border: glow ? `5px solid ${OK}` : 'none', boxSizing: 'border-box' }}>
    {v}
  </div>
);

const ROWS_A = [['T', 'T', 'T', 'T', 'H'], ['H'], ['T', 'H']];
const TL: React.FC<{
  x: number; y: number; cs: number; gap: number; rp: number; rows?: string[][]; per?: number; t0?: number; lineAt?: number; label?: number; pulse?: number; fs?: number; glow?: boolean;
  tokens?: boolean; ghostAt?: number; ghostN?: number; ghostO?: number; o?: number;
}> = ({ x, y, cs, gap, rp, rows = ROWS_A, per = 0, t0 = -100, lineAt = -100, label = INF, pulse = INF, fs, glow = false, tokens = true, ghostAt = INF, ghostN = 5, ghostO = 1, o = 1 }) => {
  const f = useCurrentFrame();
  const pitch = cs + gap;
  const n = Math.max(...rows.map((r) => r.length));
  const d = Math.round(cs * 0.7);
  const lh = 2 * rp + cs + 28;
  const pl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 28)));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {rows.map((r, ri) => {
        const cy = y + ri * rp;
        const stopAt = t0 + r.length * per;
        return (
          <React.Fragment key={ri}>
            {tokens && (
              <div style={{ position: 'absolute', left: x - d - 18, top: cy + (cs - d) / 2, width: d, height: d, borderRadius: '50%', boxSizing: 'border-box', border: `5px solid ${VIO}`, background: '#fff', opacity: ease(f, Math.max(0, t0 - 4), 8) }} />
            )}
            {tokens && ri === 0 && f >= label && (
              <div style={{ position: 'absolute', left: x - d - 18 - 12 - 220, width: 220, textAlign: 'right', top: cy + cs / 2 - 32, fontSize: 52, fontWeight: 900, color: VIO, opacity: ease(f, label, 8), transform: `scale(${1 + 0.18 * pl})`, transformOrigin: '100% 50%', whiteSpace: 'nowrap' }}>Pascal</div>
            )}
            {range(n).map((c) => {
              const px = x + c * pitch;
              if (c < r.length) {
                const s = t0 + c * per;
                if (f < s) return null;
                const e = per ? ease(f, s, 8) : 1;
                return <Coin key={c} x={px} y={cy + (1 - e) * -50} cs={cs} v={r[c]} fs={fs} o={e} sc={per ? 0.7 + 0.3 * pop(f, s) : 1} glow={glow && ri === 0 && c === r.length - 1} />;
              }
              return <div key={c} style={{ position: 'absolute', left: px, top: cy, width: cs, height: cs, borderRadius: '50%', background: 'rgba(201,206,214,0.28)', opacity: ease(f, stopAt, 8) }} />;
            })}
          </React.Fragment>
        );
      })}
      {f >= lineAt && (
        <div style={{ position: 'absolute', left: x + n * pitch - gap / 2 - 4, top: y - 14, width: 8, height: lh * ease(f, lineAt, 14), borderRadius: 4, background: OK }} />
      )}
      {rows.map((_, ri) =>
        range(ghostN).map((j) => {
          const s = ghostAt + j * 3;
          if (f < s) return null;
          return <div key={`${ri}-${j}`} style={{ position: 'absolute', left: x + (n + j) * pitch, top: y + ri * rp, width: cs, height: cs, borderRadius: '50%', boxSizing: 'border-box', border: '5px dashed #b4bccb', opacity: ease(f, s, 8) * ghostO }} />;
        }),
      )}
    </div>
  );
};

// ---------- the ladder ----------
const LX = 60, LW = 440, LH = 90;
const LY = (n: number) => 130 + (3 - n) * 170;
const Ladder: React.FC<{ lit: Record<number, number>; tags?: Record<number, [string, number]>; pulses?: Record<number, number[]> }> = ({ lit, tags = {}, pulses = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, 0, 10) }}>
      {[3, 2, 1, 0].map((n) => {
        const l = lit[n] ?? INF;
        const lp = ease(f, l, 10);
        const pl = (pulses[n] ?? []).reduce((a, p) => Math.max(a, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - p) / 26)))), 0);
        const tg = tags[n];
        return (
          <div key={n} style={{ position: 'absolute', left: LX, top: LY(n), width: LW, height: LH, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 26px',
            background: lp > 0.5 ? '#fff' : '#eceff5', border: `5px solid ${pl > 0.05 ? AMB : lp > 0.5 ? GRN : '#d5d9e4'}`, opacity: 0.45 + 0.55 * lp, transform: `scale(${1 + 0.07 * pl})`, boxShadow: lp > 0.5 ? '0 4px 14px rgba(30,40,80,0.10)' : 'none' }}>
            <span style={{ fontSize: 52, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>{n} left</span>
            {tg && <span style={{ fontSize: 48, fontWeight: 900, color: VIO, opacity: ease(f, tg[1], 8), whiteSpace: 'nowrap' }}>{tg[0]}</span>}
          </div>
        );
      })}
      {[3, 2, 1].map((n) => (
        <div key={n} style={{ position: 'absolute', left: LX + LW / 2 - 3, top: LY(n) + LH + 8, width: 6, height: 54, borderRadius: 3, background: '#cfd4e2', opacity: ease(f, 0, 10) }} />
      ))}
    </div>
  );
};

/** "W" with the chip under it ("2 friends"). */
const WBlock: React.FC<{ chipAt: number; wAt: number; label: string; x?: number; y?: number }> = ({ chipAt, wAt, label, x = 1700, y = 130 }) => (
  <>
    <Label x={x} y={y} start={wAt} size={96} weight={900} color={VIO} center>W</Label>
    <Chip x={x} y={y + 120} start={chipAt} color={VIO} size={48} center>{label}</Chip>
  </>
);

// ---------- question card, choices ----------
const CHOICES: [string, string][] = [['A', T`\dfrac83`], ['B', T`\dfrac{22}{7}`], ['C', T`\dfrac{11}{3}`], ['D', T`\dfrac{94}{21}`], ['E', T`\dfrac{14}{3}`]];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; start?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      Three friends each flip a fair coin {mk(m1, 'once every minute')}. Each friend {mk(m2, 'stops flipping after their first head')}. What is the expected number of minutes {mk(m3, 'until all three friends have stopped')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map(([L, tex], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{L}</span>
            <Tex tex={tex} size={size} />
            {green && <span>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// small mini timeline for the card scenes
const MiniTL: React.FC<{ y: number; label?: number; pulse?: number }> = ({ y, label = 0, pulse }) => <TL x={420} y={y} cs={64} gap={10} rp={74} label={label} pulse={pulse} />;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fe = wd(scene, 0, 'forever');
  const ex = wd(scene, 0, 'exact');
  return (
    <>
      <TL x={420} y={260} cs={90} gap={16} rp={140} per={8} t0={2} lineAt={46} label={0} ghostAt={fe} ghostN={5} />
      <Eq x={1590} y={310} start={fe + 14} tex={T`\infty`} size={190} color={VIO} />
      <div style={{ position: 'absolute', left: 1660, top: 575, transform: `translateX(-50%) scale(${0.9 + 0.1 * ease(f, ex, 12)})`, opacity: ease(f, ex, 10), background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
        <Tex tex={T`\dfrac{a}{b}\ ?`} size={76} />
      </div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wd(scene, 3, 'eight'), wd(scene, 3, 'twenty-two'), wd(scene, 3, 'eleven'), wd(scene, 4, 'ninety-four'), wd(scene, 4, 'fourteen')];
  return (
    <>
      <TL x={420} y={260 - 130 * k} cs={90 - 26 * k} gap={16 - 6 * k} rp={140 - 66 * k} label={wd(scene, 0, 'pascal')} pulse={wd(scene, 0, 'pascal')} ghostAt={-100} ghostN={5} ghostO={1 - k} />
      <QCard x={60} y={365} w={1800} sz={50} m1={wd(scene, 0, 'once')} m2={wd(scene, 1, 'stops')} m3={wd(scene, 2, 'until')} />
      <ChoiceRow x={60} y={660} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a1 = wd(scene, 0, 'expected');
  const a2 = wd(scene, 0, 'all');
  const arrowAt = wd(scene, 0, 'last');
  return (
    <>
      <MiniTL y={130} label={-100} />
      <QCard x={60} y={365} w={1800} sz={48} />
      <ChoiceRow x={60} y={650} size={48} />
      <Label x={900} y={130} start={a1} size={48} weight={900} color={GRN}>Expected = average game length</Label>
      <Label x={900} y={200} start={a2} size={48} weight={900} w={960}>All flip together; the game ends at the LAST head</Label>
      {f >= arrowAt && (
        <div style={{ position: 'absolute', left: 820, top: 238, width: 100, height: 14, opacity: ease(f, arrowAt, 10) }}>
          <svg width={100} height={40} viewBox="0 0 100 40" style={{ position: 'absolute', left: 0, top: -10 }}>
            <path d="M96 20 L14 20 M32 6 L12 20 L32 34" stroke={OK} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      )}
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1300} sz={48} />
    <ChoiceRow x={60} y={452} size={48} />
    <MiniTL y={612} label={-100} />
    <Countdown scene={scene} seconds={5} x={1650} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: one friend ----------
const S1One: SceneComponent = ({ scene }) => {
  const oneF = wd(scene, 0, 'one');
  const half = wd(scene, 0, 'half');
  const twoMin = wd(scene, 1, 'two');
  const start = wd(scene, 1, 'start');
  const w1 = wd(scene, 1, 'w');
  return (
    <>
      <Ladder lit={{ 1: oneF, 0: half }} tags={{ 1: ['2 min', twoMin] }} pulses={{ 0: [half], 1: [start] }} />
      <WBlock chipAt={oneF} wAt={w1} label="1 friend" />
      {/* one friend token */}
      <Win from={oneF}>
        <div style={{ position: 'absolute', left: 600, top: 160, width: 90, height: 90, borderRadius: '50%', boxSizing: 'border-box', border: `6px solid ${VIO}`, background: '#fff' }} />
      </Win>
      {/* outcomes */}
      <Win from={half}>
        <div style={{ position: 'absolute', left: 560, top: 330, width: 640, height: 190, boxSizing: 'border-box', background: '#fff', border: `6px solid ${OK}`, borderRadius: 30, display: 'flex', alignItems: 'center', gap: 26, padding: '0 34px', whiteSpace: 'nowrap' }}>
          <Coin cs={100} v="H" abs={false} fs={56} />
          <Tex tex={T`\dfrac12`} size={64} color={OK} />
          <span style={{ fontSize: 56, fontWeight: 900, color: OK }}>→ 0 left</span>
        </div>
      </Win>
      <Win from={start}>
        <div style={{ position: 'absolute', left: 1230, top: 330, width: 640, height: 190, boxSizing: 'border-box', background: '#fff', border: `6px solid ${AMB}`, borderRadius: 30, display: 'flex', alignItems: 'center', gap: 26, padding: '0 34px', whiteSpace: 'nowrap' }}>
          <Coin cs={100} v="T" abs={false} fs={56} />
          <Tex tex={T`\dfrac12`} size={64} color={AMB} />
          <div style={{ lineHeight: 1.15, fontSize: 52, fontWeight: 900, color: AMB }}>↺ 1 left<br />start over</div>
        </div>
      </Win>
      <EqSplit x={600} y={580} size={72} parts={[[T`W =`, w1], [T`1`, wd(scene, 1, 'one')], [T`+ \dfrac12 W`, wd(scene, 1, 'plus')]]} />
      <EqSplit x={1200} y={600} size={88} color={GRN} parts={[[T`W = 2`, twoMin]]} />
      <Label x={722} y={768} start={wd(scene, 1, 'one')} size={48} color={C.muted} weight={700}>this minute</Label>
    </>
  );
};

// ---------- solution 1: two friends ----------
const PAIRS: [string, number, number][] = [['TT', 0, 0], ['TH', 1, 0], ['HT', 0, 1], ['HH', 1, 1]];
const S1Two: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tw = wd(scene, 0, 'two');
  const wAt = wd(scene, 0, 'w');
  const four = wd(scene, 0, 'four');
  const hh = wd(scene, 1, 'head');
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const exact = wd(scene, 2, 'exactly');
  const GX = 560, GY = 300;
  const cellApp = [four, four + 12, four + 24, four + 36];
  const hot = (i: number) => {
    if (i === 0) return f >= wd(scene, 1, 'tails') && f < hh - 4;
    if (i === 3) return f >= hh && f < L3;
    return f >= exact + 20 && f < L4;
  };
  const colr = (i: number) => (i === 0 ? AMB : i === 3 ? OK : VIO);
  return (
    <>
      <Ladder lit={{ 2: 0, 1: 0, 0: 0 }} tags={{ 1: ['2 min', -1], 2: ['8/3 min', wd(scene, 3, 'eight')] }} pulses={{ 2: [wd(scene, 1, 'back')], 0: [wd(scene, 1, 'done')], 1: [wd(scene, 2, 'two', 1)] }} />
      <WBlock chipAt={tw} wAt={wAt} label="2 friends" />
      {PAIRS.map(([p, c, r], i) => {
        const s = cellApp[i];
        if (f < s) return null;
        const pp = pop(f, s);
        const h = hot(i);
        return (
          <div key={p} style={{ position: 'absolute', left: GX + c * 254, top: GY + r * 132, width: 230, height: 120, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `6px solid ${h ? colr(i) : '#e3e6ee'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, opacity: ease(f, s, 6), transform: `scale(${Math.min(1, pp) * (h ? 1.05 : 1)})`, boxShadow: h ? `0 0 0 6px ${colr(i)}22` : '0 4px 14px rgba(30,40,80,0.08)' }}>
            <Coin cs={72} v={p[0]} abs={false} fs={48} />
            <Coin cs={72} v={p[1]} abs={false} fs={48} />
          </div>
        );
      })}
      {/* notes */}
      <Note x={1100} y={285} frac={T`\dfrac14`} fracAt={wd(scene, 1, 'one')} text="TT: back to start" textAt={wd(scene, 1, 'back')} color={AMB} end={L3 + 45} />
      <Note x={1100} y={485} frac={T`\dfrac14`} fracAt={wd(scene, 1, 'one', 1)} text="HH: done" textAt={wd(scene, 1, 'done')} color={OK} end={L3 + 45} />
      <Note x={1100} y={385} frac={T`\dfrac24`} fracAt={wd(scene, 2, 'two')} text="1 left, then 2 min" textAt={wd(scene, 2, 'then')} color={VIO} />
      <EqSplit x={560} y={610} size={64} parts={[[T`W =`, wd(scene, 3, 'w')], [T`1`, wd(scene, 3, 'one')], [T`+ \dfrac14 W`, wd(scene, 3, 'plus')], [T`+ \dfrac12 \times 2`, wd(scene, 3, 'plus', 1)]]} />
      <EqSplit x={1340} y={615} size={80} color={GRN} parts={[[T`W = \dfrac83`, wd(scene, 3, 'eight')]]} />
    </>
  );
};

// ---------- solution 1: three friends ----------
const GROUPS: string[][] = [['TTT'], ['HTT', 'THT', 'TTH'], ['HHT', 'HTH', 'THH'], ['HHH']];
const GCOL = [AMB, VIO, GRN, OK];
const GROW0 = [130, 216, 430, 644];
const S1Three: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const each = wd(scene, 0, 'each');
  const nw = wd(scene, 0, 'new');
  const ends = [L3, L3, L4, L3];
  void ends;
  const act: [number, number][] = [[L2, wd(scene, 1, 'three', 1) - 6], [L3, L4], [L4, L5], [wd(scene, 1, 'three', 1) - 6, L3]];
  let idx = 0;
  const rowsEls = GROUPS.map((g, gi) =>
    g.map((r, ri) => {
      const s = each + idx++ * 7;
      const y = GROW0[gi] + ri * 64;
      if (f < s) return null;
      const p = pop(f, s);
      return (
        <div key={`${gi}${ri}`} style={{ position: 'absolute', left: 560, top: y, width: 184, height: 56, opacity: ease(f, s, 6), transform: `scale(${Math.min(1, p)})` }}>
          {r.split('').map((v, ci) => <Coin key={ci} x={ci * 64} y={0} cs={56} v={v} fs={48} />)}
        </div>
      );
    }),
  );
  const gcenter = (gi: number) => GROW0[gi] + (GROUPS[gi].length * 64 - 8) / 2;
  const ans = wd(scene, 8, 'twenty-two', 0, 6);
  const end7 = lineEnd(scene, 8);
  return (
    <>
      <Ladder lit={{ 3: 0, 2: 0, 1: 0, 0: 0 }} tags={{ 1: ['2 min', -1], 2: ['8/3 min', -1] }} pulses={{ 3: [wd(scene, 1, 'back')], 0: [wd(scene, 1, 'done')], 2: [wd(scene, 2, 'two')], 1: [wd(scene, 3, 'one')] }} />
      <WBlock chipAt={wd(scene, 0, 'three')} wAt={wd(scene, 0, 'w')} label="3 friends" />
      <Win from={each - 4} to={L5}>
        {GROUPS.map((g, gi) => {
          const [a, b] = act[gi];
          const on = f >= a && f < b;
          return (
            <React.Fragment key={gi}>
              <div style={{ position: 'absolute', left: 548, top: GROW0[gi] - 4, width: 208, height: g.length * 64 - 0, borderRadius: 22, background: on ? `${GCOL[gi]}26` : 'transparent', border: on ? `4px solid ${GCOL[gi]}` : '4px solid transparent', boxSizing: 'border-box' }} />
              <div style={{ position: 'absolute', left: 774, top: GROW0[gi] + 2, width: 8, height: g.length * 64 - 12, borderRadius: 4, background: GCOL[gi], opacity: 0.7 }} />
            </React.Fragment>
          );
        })}
        {rowsEls}
      </Win>
      <Win from={0} to={L5}>
        <Note x={800} y={gcenter(0) - 46} frac={T`\dfrac18`} fracAt={wd(scene, 1, 'one')} text="↺ 3 left" textAt={wd(scene, 1, 'back')} color={AMB} end={L3} size={56} />
        <Note x={800} y={gcenter(3) - 46} frac={T`\dfrac18`} fracAt={wd(scene, 1, 'one', 1)} text="→ 0 left" textAt={wd(scene, 1, "everyone's")} color={OK} end={L3} size={56} />
        <Note x={800} y={gcenter(1) - 46} frac={T`\dfrac38`} fracAt={wd(scene, 2, 'three')} text="→ 2 left" textAt={wd(scene, 2, 'two')} color={VIO} end={L4} size={56} />
        <Label x={1090} y={gcenter(1) - 28} start={wd(scene, 2, 'eight', 1)} end={L4} size={50} weight={900} color={VIO}>8/3 min</Label>
        <Note x={800} y={gcenter(2) - 46} frac={T`\dfrac38`} fracAt={wd(scene, 3, 'three')} text="→ 1 left" textAt={wd(scene, 3, 'one')} color={GRN} end={L5} size={56} />
        <Label x={1090} y={gcenter(2) - 28} start={wd(scene, 3, 'two', 1)} end={L5} size={50} weight={900} color={GRN}>2 min</Label>
      </Win>
      {/* equations */}
      <EqSplit x={580} y={130} size={64} end={at(scene, 8) + 4} parts={[
        [T`W =`, wd(scene, 4, 'w')],
        [T`1`, wd(scene, 4, 'one')],
        [T`+ \dfrac18 W`, wd(scene, 4, 'eighth')],
        [T`+ \dfrac38`, wd(scene, 5, 'three')],
        [T`\times \dfrac83`, wd(scene, 5, 'eight')],
        [T`+ \dfrac38`, wd(scene, 5, 'three', 2)],
        [T`\times 2`, wd(scene, 5, 'two')],
      ]} />
      <EqSplit x={580} y={300} size={64} end={at(scene, 8) + 4} parts={[[T`\dfrac78 W =`, wd(scene, 6, 'seven')], [T`\dfrac{11}{4}`, wd(scene, 6, 'eleven')]]} />
      <Eq x={1180} y={315} start={wd(scene, 6, 'eleven', 0, 24)} end={at(scene, 8) + 4} tex={T`1 + 1 + \dfrac34`} size={52} color={C.muted} />
      <EqSplit x={580} y={470} size={64} end={at(scene, 8) + 4} parts={[[T`W = \dfrac{11}{4}`, wd(scene, 7, 'multiply')], [T`\times \dfrac87`, wd(scene, 7, 'eight')]]} />
      <EqSplit x={580} y={300} size={130} color={OK} parts={[[T`W = \dfrac{22}{7}`, ans]]} />
      <ChoiceRow x={540} y={640} size={48} start={wd(scene, 8, 'twenty-two')} greenAt={wd(scene, 8, 'b')} />
      <Confetti x={1000} y={420} start={ans} seed={7} />
      <Chime start={end7} />
    </>
  );
};

// ---------- solution 2: add up the chances ----------
const BARS = [1, 7 / 8, 37 / 64, 169 / 512, 721 / 4096, 2977 / 32768];
const BarChart: React.FC<{ x: number; base: number; maxH: number; bw: number; gap: number; axisAt: number; barAt: number; per: number; end?: number; titleAt?: number; title?: boolean }> = ({ x, base, maxH, bw, gap, axisAt, barAt, per, end = INF, titleAt = INF, title = false }) => {
  const f = useCurrentFrame();
  if (f < axisAt || f >= end) return null;
  const W = BARS.length * (bw + gap) + gap;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, axisAt, 10) * (1 - ease(f, end - 8, 8)) }}>
      <div style={{ position: 'absolute', left: x, top: base - maxH - 20, width: 6, height: maxH + 20, background: '#8d9ab3', borderRadius: 3 }} />
      <div style={{ position: 'absolute', left: x, top: base, width: W * ease(f, axisAt, 16), height: 6, background: '#8d9ab3', borderRadius: 3 }} />
      {BARS.map((v, i) => {
        const s = barAt + i * per;
        const h = maxH * v * ease(f, s, 14);
        return <div key={i} style={{ position: 'absolute', left: x + gap + i * (bw + gap) + 6, top: base - h, width: bw, height: h, borderRadius: '10px 10px 0 0', background: i === 0 ? GRN : `rgba(12,194,129,${0.9 - i * 0.08})` }} />;
      })}
      {title && f >= titleAt && <div style={{ position: 'absolute', left: x, top: base - maxH - 180, fontSize: 50, fontWeight: 900, lineHeight: 1.2, opacity: ease(f, titleAt, 10), whiteSpace: 'nowrap' }}>Chance the game is<br />still going, minute by minute</div>}
    </div>
  );
};

const ROWS_S = [['T', 'T', 'T', 'H'], ['H'], ['T', 'H']];
const S2Tail: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7), L9 = at(scene, 8), L10 = at(scene, 9);
  const RX = 900;
  const cnt = [wd(scene, 1, 'one'), wd(scene, 1, 'two'), wd(scene, 1, 'three'), wd(scene, 1, 'and', 0, 10)];
  const kx = (k: number) => 160 + k * 300;
  const chart = BarChart({ x: 100, base: 740, maxH: 440, bw: 90, gap: 22, axisAt: wd(scene, 0, 'add'), barAt: wd(scene, 0, 'minute'), per: 10, end: L7, titleAt: wd(scene, 0, 'chance'), title: true });
  return (
    <>
      {chart}
      <Win from={L2} to={L3}>
        <TL x={1010} y={200} cs={80} gap={16} rp={100} rows={ROWS_S} tokens={false} per={0} t0={-100} lineAt={-100} />
        {range(4).map((c) => {
          const s = cnt[c];
          if (f < s) return null;
          return (
            <React.Fragment key={c}>
              <div style={{ position: 'absolute', left: 1010 + c * 96 - 8, top: 190, width: 96, height: 320, borderRadius: 20, background: 'rgba(123,97,255,0.14)', border: `4px solid ${VIO}`, opacity: ease(f, s, 8), boxSizing: 'border-box' }} />
              <div style={{ position: 'absolute', left: 1010 + c * 96 - 8, top: 126, width: 96, textAlign: 'center', fontSize: 52, fontWeight: 900, color: VIO, opacity: ease(f, s, 8) }}>{c + 1}</div>
              <div style={{ position: 'absolute', left: 1010 + c * 96 - 8, top: 520, width: 96, textAlign: 'center', fontSize: 52, fontWeight: 900, color: OK, opacity: ease(f, s + 4, 8), transform: `translateY(${(1 - ease(f, s + 4, 10)) * -16}px)` }}>+1</div>
            </React.Fragment>
          );
        })}
        <Label x={1010} y={620} start={wd(scene, 1, 'counted')} size={60} weight={900} color={OK}>counted 4 times</Label>
      </Win>
      <Win from={L3} to={L7}>
        <Label x={RX} y={150} start={wd(scene, 2, 'lasts')} size={52}>The game lasts more than k minutes</Label>
        <Label x={RX} y={218} start={wd(scene, 2, 'unless')} size={52}>⇔ not all 3 have a head in k flips</Label>
      </Win>
      <Win from={L4} to={L7}>
        <EqSplit x={RX} y={300} size={68} parts={[[T`x =`, wd(scene, 3, 'x')], [T`\left(\dfrac12\right)^k`, wd(scene, 3, 'one', 1)]]} />
        <Label x={RX} y={530} start={wd(scene, 3, 'one')} size={48} color={C.muted}>chance one friend has no head yet</Label>
      </Win>
      <Win from={L5} to={L7}>
        <EqSplit x={RX} y={600} size={60} parts={[
          [T`\text{still going} =`, wd(scene, 4, 'chance')],
          [T`1 -`, wd(scene, 4, 'one')],
          [<Tex key="e" tex={f >= wd(scene, 4, 'cubed') ? T`(1 - x)^3` : T`(1 - x)^{\textcolor{transparent}{3}}`} size={60} />, wd(scene, 4, 'one', 1)],
        ]} />
      </Win>
      <Win from={L6} to={L7}>
        <EqSplit x={RX} y={700} size={64} parts={[[T`= 3x`, wd(scene, 5, 'three')], [T`- 3x^2`, wd(scene, 5, 'minus')], [T`+ x^3`, wd(scene, 5, 'plus')]]} />
      </Win>
      {/* L7-L9 */}
      <Win from={L7} to={L10 + 600}>
        <Eq x={160} y={130} start={L7} tex={T`\text{still going} = 3x - 3x^2 + x^3`} size={60} />
      </Win>
      <Win from={L7} to={L9}>
        {[0, 1, 2].map((k) => (
          <div key={k} style={{ position: 'absolute', left: kx(k), top: 270, width: 260, height: 250, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `5px solid ${VIO}`, opacity: ease(f, wd(scene, 6, ['zero', 'one', 'two'][k]), 8), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <Tex tex={`k = ${k}`} size={60} color={VIO} />
            <span style={{ opacity: ease(f, wd(scene, 6, 'one', k + 1), 8) }}>
              <Tex tex={k === 0 ? T`x = 1` : k === 1 ? T`x = \dfrac12` : T`x = \dfrac14`} size={60} />
            </span>
          </div>
        ))}
        <Eq x={1060} y={330} start={wd(scene, 6, 'fourth', 0, 14)} tex={T`\dots`} size={80} />
        <EqSplit x={1200} y={340} size={76} color={GRN} parts={[[T`\text{sum} = 2`, wd(scene, 6, 'total')]]} />
      </Win>
      <Win from={L8} to={L9}>
        <EqSplit x={160} y={535} size={64} parts={[[T`x^2 :`, wd(scene, 7, 'x')], [T`\text{sum} = \dfrac43`, wd(scene, 7, 'four')]]} />
        <Eq x={160} y={712} start={wd(scene, 7, 'four', 0, 20)} tex={T`1 + \dfrac14 + \dfrac1{16} + \dots = \dfrac43`} size={48} color={C.muted} />
        <Eq x={960} y={712} start={wd(scene, 7, 'eight', 0, 20)} tex={T`1 + \dfrac18 + \dfrac1{64} + \dots = \dfrac87`} size={48} color={C.muted} />
        <EqSplit x={960} y={535} size={64} parts={[[T`x^3 :`, wd(scene, 7, 'x', 1)], [T`\text{sum} = \dfrac87`, wd(scene, 7, 'eight')]]} />
      </Win>
      <Win from={L9} to={L10 + 600}>
        <EqSplit x={160} y={280} size={72} parts={[[T`3 \times 2`, wd(scene, 8, 'three')], [T`- 3 \times \dfrac43`, wd(scene, 8, 'minus')], [T`+ \dfrac87`, wd(scene, 8, 'plus')]]} />
        <EqSplit x={900} y={235} size={110} color={OK} parts={[[T`= \dfrac{22}{7}`, wd(scene, 8, 'twenty-two')]]} />
      </Win>
      <Win from={L10} to={L10 + 600}>
        <Label x={160} y={560} start={wd(scene, 9, 'choose')} size={50} color={C.muted}>When to use it</Label>
        <Chip x={160} y={630} start={wd(scene, 9, 'many')} color={GRN} soft size={50}>many friends → one formula, no chain of cases</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; on: [number, number]; letter: string; val: string; strike?: number; children: React.ReactNode }> = ({ x, y, w, h, start, on, letter, val, strike = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const act = f >= on[0] && f < on[1];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (act ? 1 : 0.4), transform: `scale(${act ? 1 : 0.985})` }}>
      <div style={{ position: 'absolute', left: 26, top: 14, display: 'flex', alignItems: 'center', gap: 18 }}>
        <div style={{ width: 66, height: 66, borderRadius: '50%', background: RED, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>{letter}</div>
        <div style={{ position: 'relative', marginLeft: 24 }}>
          <Tex tex={val} size={64} color={RED} />
          {f >= strike && <div style={{ position: 'absolute', left: -16, top: '62%', width: `${ease(f, strike, 12) * 140}%`, height: 8, borderRadius: 4, background: RED, transform: 'rotate(-32deg)', transformOrigin: '0 50%' }} />}
        </div>
      </div>
      {children}
    </div>
  );
};
const Abs: React.FC<{ x: number; y: number; children: React.ReactNode; o?: number }> = ({ x, y, children, o = 1 }) => <div style={{ position: 'absolute', left: x, top: y, opacity: o, whiteSpace: 'nowrap' }}>{children}</div>;

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const aOn: [number, number] = [L(0), L(1)], cOn: [number, number] = [L(1), L(3)], dOn: [number, number] = [L(3), L(5)], eOn: [number, number] = [L(5), INF];
  const fade = (s: number) => ease(f, s, 8);
  // card E bars: unit 55 px, 8/3 -> 147, 2 -> 110
  const waited = wd(scene, 5, 'waited');
  const slideOut = ease(f, waited, 24);
  const back = ease(f, wd(scene, 6, 'same'), 20);
  const shift = Math.max(0, slideOut - back) * 180;
  const pulse = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - wd(scene, 6, 'same')) / 24)));
  const BY = 430;
  return (
    <>
      {/* A */}
      <TCard x={40} y={110} w={780} h={300} start={wd(scene, 0, 'choice')} on={aOn} letter="A" val={T`\dfrac83`} strike={wd(scene, 0, 'not')}>
        <Abs x={270} y={30} o={fade(wd(scene, 0, 'two'))}><span style={{ fontSize: 56, fontWeight: 900, color: RED }}>2 friends,&nbsp;</span><span style={{ fontSize: 56, fontWeight: 900, color: RED, opacity: fade(wd(scene, 0, 'not')) }}>not 3</span></Abs>
        <Abs x={270} y={130} o={fade(wd(scene, 0, 'answer'))}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 22, height: 84, border: `5px solid ${GRN}`, borderRadius: 20, padding: '0 24px', fontSize: 50, fontWeight: 900, background: '#fff' }}>
            <span>2 left</span><span style={{ color: VIO }}>→ 8/3 min</span>
          </div>
        </Abs>
      </TCard>
      {/* C */}
      <TCard x={840} y={110} w={1040} h={300} start={wd(scene, 1, 'choice')} on={cOn} letter="C" val={T`\dfrac{11}{3}`} strike={wd(scene, 2, 'flips')}>
        <EqSplit x={270} y={20} size={60} parts={[[T`2 \times (1`, wd(scene, 1, 'two')], [T`+ \dfrac12`, wd(scene, 1, 'plus')], [T`+ \dfrac13)`, wd(scene, 1, 'plus', 1)], [T`= \dfrac{11}{3}`, wd(scene, 1, 'third', 0, 10)]]} />
        <Abs x={34} y={210} o={fade(wd(scene, 2, 'collect-all-the-prizes'))}><span style={{ fontSize: 50, fontWeight: 900, color: RED }}>collect-all-the-prizes pattern ✗ here</span></Abs>
      </TCard>
      {/* D */}
      <TCard x={40} y={BY} w={1090} h={390} start={wd(scene, 3, 'choice')} on={dOn} letter="D" val={T`\dfrac{94}{21}`} strike={wd(scene, 4, 'long')}>
        {[[T`\dfrac87`, 'first of 3 stops', wd(scene, 3, 'eight')], [T`\dfrac43`, 'first of 2 stops', wd(scene, 3, 'four')], [T`2`, 'last one', wd(scene, 3, 'two')]].map(([tex, lab, s], i) => (
          <React.Fragment key={i}>
            <div style={{ position: 'absolute', left: 290 + i * 280, top: 20, width: 240, textAlign: 'center', opacity: fade(s as number), transform: `translateY(${(1 - fade(s as number)) * 12}px)` }}>
              <Tex tex={tex as string} size={64} />
              <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, lineHeight: 1.15, marginTop: 8, whiteSpace: 'normal' }}>{lab}</div>
            </div>
            {i > 0 && <div style={{ position: 'absolute', left: 290 + i * 280 - 38, top: 36, fontSize: 64, fontWeight: 900, opacity: fade(s as number) }}>+</div>}
          </React.Fragment>
        ))}
        {f >= wd(scene, 4, 'two') && (
          <>
            <Abs x={34} y={290} o={fade(wd(scene, 4, 'two'))}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Coin cs={64} v="H" abs={false} /><Coin cs={64} v="H" abs={false} />
                <span style={{ fontSize: 48, fontWeight: 900, color: RED }}>two stop together</span>
              </div>
            </Abs>
            <Chip x={770} y={290} start={wd(scene, 4, 'too')} color={RED} size={48}>too long</Chip>
          </>
        )}
      </TCard>
      {/* E */}
      <TCard x={1135} y={BY} w={745} h={390} start={wd(scene, 5, 'choice')} on={eOn} letter="E" val={T`\dfrac{14}{3}`} strike={wd(scene, 6, 'time', 0, 6)}>
        <Abs x={250} y={22}><span style={{ fontSize: 48, fontWeight: 900, color: VIO }}>others</span></Abs>
        <Abs x={250} y={92}><span style={{ fontSize: 48, fontWeight: 900, color: AMB }}>third</span></Abs>
        <div style={{ position: 'absolute', left: 406, top: 22, width: 180, height: 56, borderRadius: 14, background: VIO }} />
        <div style={{ position: 'absolute', left: 406 + shift, top: 92, width: 135, height: 56, borderRadius: 14, background: AMB, transform: `scale(${1 + 0.14 * pulse})`, boxShadow: pulse > 0.1 ? `0 0 0 ${Math.round(8 * pulse)}px rgba(245,158,11,0.35)` : 'none' }} />
        <EqSplit x={24} y={200} size={60} parts={[[T`\dfrac83`, wd(scene, 6, 'eight')], [T`+ 2`, wd(scene, 6, 'plus')], [T`= \dfrac{14}{3}`, wd(scene, 6, 'two', 0, 6)]]} />
      </TCard>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; x: number; y: number; sz: number }> = ({ w, x, y, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      <span style={{ color: VIO, fontWeight: 900 }}>Four</span> friends each flip a fair coin once every minute. Each stops after their first head. Expected number of minutes until all four have stopped?
    </div>
  );
};
const Tokens4: React.FC<{ x: number; y: number; at?: number }> = ({ x, y, at: a = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(4).map((i) => (
        <div key={i} style={{ position: 'absolute', left: x + i * 130, top: y, width: 96, height: 96, borderRadius: '50%', boxSizing: 'border-box', border: `7px solid ${VIO}`, background: '#fff', opacity: ease(f, a + i * 6, 8), transform: `scale(${0.7 + 0.3 * pop(f, a + i * 6)})` }} />
      ))}
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard x={160} y={170} w={1600} sz={56} />
    <Tokens4 x={160} y={560} at={wd(scene, 0, 'four')} />
    <Chip x={720} y={575} start={wd(scene, 0, 'four')} color={VIO} size={56}>4 friends</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={170} w={1280} sz={52} />
    <Tokens4 x={60} y={580} />
    <Countdown scene={scene} seconds={5} x={1650} y={600} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ans = wd(scene, 4, 'three', 0, 8);
  const end5 = lineEnd(scene, 4);
  const X = 160;
  return (
    <>
      <EqSplit x={X} y={130} size={64} parts={[
        [T`\text{still going} =`, wd(scene, 0, 'chance')],
        [T`1 -`, wd(scene, 0, 'one')],
        [<Tex key="e" tex={f >= wd(scene, 0, 'fourth') ? T`(1 - x)^4` : T`(1 - x)^{\textcolor{transparent}{4}}`} size={64} />, wd(scene, 0, 'one', 1)],
      ]} />
      <EqSplit x={X} y={225} size={64} parts={[[T`= 4x`, wd(scene, 1, 'four')], [T`- 6x^2`, wd(scene, 1, 'minus')], [T`+ 4x^3`, wd(scene, 1, 'plus')], [T`- x^4`, wd(scene, 1, 'minus', 1)]]} />
      <EqSplit x={X} y={330} size={64} parts={[[T`x^4 :`, wd(scene, 2, 'x')], [T`\text{sum} = \dfrac{16}{15}`, wd(scene, 2, 'sixteen')]]} />
      <Eq x={X} y={500} start={at(scene, 3)} tex={T`4 \times 2 - 6 \times \dfrac43 + 4 \times \dfrac87 - \dfrac{16}{15}`} size={64} color={C.muted} />
      <EqSplit x={X} y={660} size={64} parts={[[T`8`, wd(scene, 3, 'eight')], [T`- 8`, wd(scene, 3, 'minus')], [T`+ \dfrac{32}{7}`, wd(scene, 3, 'thirty-two')], [T`- \dfrac{16}{15}`, wd(scene, 3, 'sixteen')]]} />
      <EqSplit x={1150} y={620} size={110} color={OK} parts={[[T`= \dfrac{368}{105}`, ans]]} />
      <Chip x={1150} y={500} start={wd(scene, 4, 'three', 1)} color={VIO} soft size={48}>3 friends: 22/7</Chip>
      <Confetti x={1100} y={500} start={ans} seed={11} />
      <Chime start={end5} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Win from={0} to={L2}>
        <Label x={100} y={190} start={wd(scene, 0, 'average')} size={88} weight={900} color={GRN}>Average wait</Label>
        <Label x={100} y={310} start={wd(scene, 0, 'sum')} size={56} weight={800} w={920}>= the sum, over every minute,</Label>
        <Label x={100} y={440} start={wd(scene, 0, 'chance')} size={56} weight={800} w={920} color={VIO}>of the chance the game is still going</Label>
        <BarChart x={1160} base={720} maxH={360} bw={70} gap={14} axisAt={wd(scene, 0, 'minute')} barAt={wd(scene, 0, 'minute', 0, 6)} per={9} />
      </Win>
      <SignOff start={at(scene, 1, 0.1)} text="Flip a coin with two friends tonight, and time who finishes last. Happy flipping!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  's1-one': S1One,
  's1-two': S1Two,
  's1-three': S1Three,
  's2-tail': S2Tail,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the three-row coin timeline, last head glowing. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Who', 'Stops', <span key="u" style={{ color: RED }}>Last?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 420 }}>
      <TL x={40} y={30} cs={100} gap={10} rp={126} fs={72} tokens={false} lineAt={-100} glow />
    </div>
  </ThumbFrame>
);

export type { Scene };
void clamp;
