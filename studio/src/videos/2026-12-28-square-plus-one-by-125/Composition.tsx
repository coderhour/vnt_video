import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-28-square-plus-one-by-125';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary;
const VIO = C.violet;
const OK = C.green;
const RED = C.red;
const INK = C.ink;
const GREY = '#b5bac6';
const SHADOW = '0 8px 30px rgba(30,40,80,0.07)';

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i; throws when the phrase is not there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- helpers ----------
const H: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  const o = q * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - q) * 16}px)`, pointerEvents: 'none' }}>{children}</div>;
};
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, size = 64, color = INK, center }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1, transform: center ? 'translateX(-50%)' : undefined }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
/** KaTeX at (x, y) that fades in at t and out at `out`. */
const TxH: React.FC<{ x: number; y: number; tex: string; t: number; out?: number; size?: number; color?: string; center?: boolean }> = ({ t, out, ...p }) => (
  <H t={t} out={out}>
    <Tx {...p} />
  </H>
);
const Tag: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t, out, color = INK, size = 52, center, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: 1.15, transform: center ? 'translateX(-50%)' : undefined }}>{children}</div>
  </H>
);
const Card: React.FC<{ x: number; y: number; w: number; children: React.ReactNode; border?: string; size?: number; t?: number; out?: number; center?: boolean }> = ({ x, y, w, children, border, size = 50, t = 0, out, center }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: border ? `6px solid ${border}` : undefined, borderRadius: 28, padding: '18px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: SHADOW, textAlign: center ? 'center' : undefined, whiteSpace: 'nowrap' }}>{children}</div>
  </H>
);
const Chip: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t, out, color = OK, size = 80, center, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, background: color, color: '#fff', borderRadius: 999, padding: '8px 52px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(30,40,80,0.18)' }}>{children}</div>
  </H>
);
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
/** Shifts a scene's layout down so its top row clears the chapter pill (which runs to y≈114). */
const DOWN = 35;
const Down: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translateY(${DOWN}px)` }}>{children}</div>
);
const pulse = (f: number, t: number, d = 24) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / d)));

const Mk: React.FC<{ ok: boolean; size?: number }> = ({ ok, size = 54 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
    {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
  </svg>
);
const MkAt: React.FC<{ x: number; y: number; ok: boolean; t: number; size?: number; out?: number }> = ({ x, y, ok, t, size, out }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y }}>
      <Mk ok={ok} size={size} />
    </div>
  </H>
);
/** A box with a number in it; fades and pops (shown only from `t`). */
const Box: React.FC<{ x: number; y: number; w: number; h: number; t: number; out?: number; size?: number; color?: string; bg?: string; mute?: boolean; children: React.ReactNode }> = ({ x, y, w, h, t, out, size = 56, color = C.line, bg = C.card, mute, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, border: `5px solid ${color}`, borderRadius: 22, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', color: mute ? GREY : INK, boxShadow: SHADOW }}>{children}</div>
  </H>
);
/** Several KaTeX parts on one baseline, each fading in at its own frame; `grey` fades one part to grey (not struck out). */
type Part = { tex: string; t: number; grey?: number };
const Parts: React.FC<{ x: number; y: number; parts: Part[]; size?: number; out?: number }> = ({ x, y, parts, size = 80, out }) => {
  const f = useCurrentFrame();
  if (f < parts[0].t) return null;
  const o = out === undefined ? 1 : fadeTo(f, out, 0, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', whiteSpace: 'nowrap', lineHeight: 1.1, opacity: o }}>
      {parts.map((p, i) => (
        <div key={i} style={{ opacity: ease(f, p.t, 10) }}>
          <Tex tex={p.tex} size={size} color={p.grey !== undefined && f >= p.grey ? GREY : INK} />
        </div>
      ))}
    </div>
  );
};

// ---------- the ladder: 5, 25, 125 ----------
type RK = 'lit' | 'ok' | 'bad';
const Rung: React.FC<{ x: number; y: number; w: number; h: number; p: string; appear?: number; st?: [number, RK][]; size?: number }> = ({ x, y, w, h, p, appear = -30, st = [], size = 84 }) => {
  const f = useCurrentFrame();
  const q = ease(f, appear, 12);
  if (q <= 0) return null;
  let kind: RK | undefined;
  let kt = 0;
  for (const [t, k] of st) if (f >= t) { kind = k; kt = t; }
  const lp = kind === 'lit' ? ease(f, kt, 10) : 0;
  const col = kind === 'ok' ? OK : kind === 'bad' ? RED : GRN;
  const bg = kind === 'ok' ? 'rgba(33,196,93,0.18)' : kind === 'bad' ? 'rgba(239,67,67,0.12)' : C.card;
  const mp = kind === 'ok' || kind === 'bad' ? pop(f, kt) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, border: `${6 + 4 * lp}px solid ${col}`, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, opacity: q, transform: `scale(${(0.9 + 0.1 * q) * (1 + 0.04 * lp)})`, boxShadow: lp > 0 ? `0 0 ${46 * lp}px rgba(12,194,129,0.55)` : SHADOW }}>
      <Tex tex={p} size={size} color={INK} />
      {(kind === 'ok' || kind === 'bad') && (
        <div style={{ transform: `scale(${Math.max(0, mp)})` }}>
          <Mk ok={kind === 'ok'} size={Math.round(h * 0.4)} />
        </div>
      )}
    </div>
  );
};
const LX = 1380, LW = 420, LH = 140;
const LY: Record<string, number> = { '5': 620, '25': 440, '125': 260 };
type LS = Partial<Record<'5' | '25' | '125', [number, RK][]>>;
const Ladder: React.FC<{ appear?: Partial<Record<'5' | '25' | '125', number>>; st?: LS; arrow?: number }> = ({ appear = {}, st = {}, arrow }) => (
  <>
    {(['5', '25', '125'] as const).map((p) => (
      <Rung key={p} x={LX} y={LY[p]} w={LW} h={LH} p={p} appear={appear[p]} st={st[p]} />
    ))}
    {arrow !== undefined && (
      <H t={arrow}>
        <svg style={{ position: 'absolute', left: LX - 80, top: 270 }} width={60} height={480} viewBox="0 0 60 480">
          <path d="M30 470 V16 M8 44 L30 12 L52 44" stroke={VIO} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </H>
    )}
  </>
);

// ---------- the jump line: number line 0..75, x = 160 + 15 n ----------
const AX = 620;
const PX = (n: number) => 160 + 15 * n;
const ARC_H = 110;
type JD = { n: number; t: number; side: 'up' | 'dn'; col?: string; ring?: number };
type JA = { a: number; b: number; t: number; col: string; side: 'up' | 'dn'; faint?: boolean };
const arrowHead = (cx: number, cy: number, ex: number, ey: number) => {
  const a = Math.atan2(ey - cy, ex - cx);
  const p = (d: number) => `${ex - 26 * Math.cos(a + d)},${ey - 26 * Math.sin(a + d)}`;
  return `M${p(0.5)} L${ex},${ey} L${p(-0.5)}`;
};
const JumpLine: React.FC<{ dots: JD[]; arcs: JA[]; out?: number; t?: number }> = ({ dots, arcs, out, t = -30 }) => {
  const f = useCurrentFrame();
  const o = (out === undefined ? 1 : fadeTo(f, out, 0, 10)) * ease(f, t, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
      <div style={{ position: 'absolute', left: 140, top: AX - 4, width: 1170, height: 8, borderRadius: 4, background: GREY }} />
      {[0, 75].map((n) => (
        <div key={n}>
          <div style={{ position: 'absolute', left: PX(n) - 3, top: AX - 16, width: 6, height: 32, background: C.muted }} />
          <div style={{ position: 'absolute', left: PX(n), top: AX + 18, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>{n}</div>
        </div>
      ))}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {arcs.map((a, i) => {
          const x1 = PX(a.a), x2 = PX(a.b), up = a.side === 'up';
          const cy = AX + (up ? -2 : 2) * ARC_H;
          const d = ease(f, a.t, 16);
          if (d <= 0) return null;
          return (
            <g key={i} opacity={a.faint ? 0.5 : 1}>
              <path d={`M${x1},${AX} Q${(x1 + x2) / 2},${cy} ${x2},${AX}`} stroke={a.col} strokeWidth={8} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d} />
              <path d={arrowHead((x1 + x2) / 2, cy, x2, AX)} stroke={a.col} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, a.t + 12, 6)} />
            </g>
          );
        })}
        {dots.map((d, i) => {
          const p = ease(f, d.t, 10);
          const r = d.ring === undefined ? 0 : ease(f, d.ring, 12);
          return p <= 0 ? null : (
            <g key={i} opacity={p}>
              <circle cx={PX(d.n)} cy={AX} r={15} fill={d.col ?? INK} />
              {r > 0 && <circle cx={PX(d.n)} cy={AX} r={27} stroke={OK} strokeWidth={8} fill="none" opacity={r} />}
            </g>
          );
        })}
      </svg>
      {arcs.map((a, i) => {
        const up = a.side === 'up';
        const d = ease(f, a.t + 8, 10);
        return d <= 0 ? null : (
          <div key={i} style={{ position: 'absolute', left: (PX(a.a) + PX(a.b)) / 2, top: up ? AX - ARC_H - 62 : AX + ARC_H + 8, transform: 'translateX(-50%)', fontSize: 48, lineHeight: 1.1, fontWeight: 900, color: a.col, opacity: d * (a.faint ? 0.6 : 1), whiteSpace: 'nowrap' }}>+25</div>
        );
      })}
      {dots.map((d, i) => {
        const p = ease(f, d.t, 10);
        return p <= 0 ? null : (
          <div key={i} style={{ position: 'absolute', left: PX(d.n), top: d.side === 'up' ? AX - 82 : AX + 20, transform: 'translateX(-50%)', fontSize: 52, fontWeight: 900, color: d.col ?? INK, opacity: p, whiteSpace: 'nowrap' }}>{d.n}</div>
        );
      })}
    </div>
  );
};

// ---------- choices / question cards ----------
const CHOICES = [7, 43, 57, 68, 118];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start?: (i: number) => number; hi?: number; t?: number }> = ({ x, y, size = 50, start = () => 0, hi, t = 0 }) => {
  const f = useCurrentFrame();
  const hl = hi !== undefined ? ease(f, t, 12) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: size * 0.4 }}>
      {CHOICES.map((c, i) => {
        const on = hi === i ? hl : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on > 0 ? `rgba(33,196,93,${0.2 + 0.5 * on})` : C.card, border: on > 0 ? `4px solid ${OK}` : '4px solid transparent', borderRadius: size * 0.4, padding: `${size * 0.2}px ${size * 0.4}px`, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: 48, marginRight: size * 0.2 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size?: number; texSize?: number; nT?: number; mT?: number; sT?: number }> = ({ x, y, w, size = 52, texSize = 64, nT = 1e6, mT = 1e6, sT = 1e6 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.5, boxShadow: SHADOW }}>
    What is the <Mark on={sT}><b style={{ fontWeight: 800 }}>smallest</b></Mark> positive integer <i>n</i> for which{' '}
    <Mark on={nT}>
      <Tex tex="n^2+1" size={texSize} />
    </Mark>{' '}
    is <Mark on={mT}><b style={{ fontWeight: 800 }}>divisible by</b></Mark>{' '}
    <Mark on={mT}>
      <Tex tex="125" size={texSize} />
    </Mark>
    ?
  </div>
);
/** The n^2+1 card, an arrow, and the "÷ 125, nothing left over" box. */
const Machine: React.FC<{ y: number; h: number; w?: number }> = ({ y, h, w = 760 }) => (
  <>
    <div style={{ position: 'absolute', left: 100, top: y, width: 540, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: SHADOW, whiteSpace: 'nowrap' }}>
      <Tex tex="n^2+1" size={100} color={INK} />
    </div>
    <svg style={{ position: 'absolute', left: 646, top: y + h / 2 - 30 }} width={110} height={60} viewBox="0 0 110 60">
      <path d="M6 30 H92 M72 10 L96 30 L72 50" stroke={VIO} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    <div style={{ position: 'absolute', left: 760, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `6px solid ${GRN}`, borderRadius: 30, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: SHADOW, whiteSpace: 'nowrap' }}>
      <div style={{ lineHeight: 1.1 }}>
        <Tex tex="\div125" size={84} color={INK} />
      </div>
      <div style={{ fontSize: 52, lineHeight: 1.3, fontWeight: 800, color: C.muted }}>nothing left over</div>
    </div>
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const pu = 1 + 0.06 * pulse(f, s(1, 0.1), 40);
  const strip: (string | number)[] = [1, 2, 3, '…', 125];
  return (
    <>
      <Machine y={150} h={220} />
      <div style={{ position: 'absolute', left: 100, top: 440, display: 'flex', gap: 22, alignItems: 'center' }}>
        {strip.map((v, i) => (
          <div key={i} style={{ ...fadeUp(f, s(0, 0.3 + 0.06 * i), 10), width: v === 125 ? 170 : 110, height: 96, boxSizing: 'border-box', background: C.card, border: `5px solid ${C.line}`, borderRadius: 22, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: SHADOW }}>{v}</div>
        ))}
      </div>
      <Chip x={900} y={440} t={wf(scene, 0, 'only two')} color={VIO} size={64}>
        only 2 pass
      </Chip>
      <H t={s(1, 0.05)}>
        <div style={{ position: 'absolute', left: 100, top: 640, display: 'flex', gap: 40, alignItems: 'center', transform: `scale(${pu})`, transformOrigin: 'left center' }}>
          <div style={{ width: 150, height: 120, boxSizing: 'border-box', background: C.card, border: `8px solid ${VIO}`, borderRadius: 28, fontSize: 84, fontWeight: 900, color: VIO, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 40px rgba(123,97,255,0.4)' }}>?</div>
          <div style={{ width: 150, height: 120, boxSizing: 'border-box', background: C.card, border: `5px solid ${C.line}`, borderRadius: 28, fontSize: 84, fontWeight: 900, color: C.muted, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: SHADOW }}>?</div>
          <div style={{ fontSize: 56, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>the smaller one</div>
        </div>
      </H>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = () => (
  <>
    <H t={0}>
      <QCard x={120} y={130} w={1680} />
    </H>
    <ChoiceRow x={452} y={470} size={64} start={(i) => 2 + i * 5} />
  </>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard x={120} y={130} w={1680} nT={wf(scene, 0, 'square')} mT={wf(scene, 0, 'multiple')} sT={wf(scene, 1, 'smallest')} />
      <div style={{ position: 'absolute', left: 150, top: 0 }}>
        <Machine y={385} h={220} />
      </div>
      <ChoiceRow x={452} y={735} size={64} />
      <Tag x={960} y={632} t={s(1, 0.3)} size={60} color={VIO} center>
        find the SMALLEST n that passes
      </Tag>
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={70} y={150} w={1250} size={48} texSize={56} />
    <Machine y={410} h={220} w={560} />
    <ChoiceRow x={100} y={690} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={540} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Card x={70} y={250} w={1250} size={60} border={VIO}>
      smallest positive <i>n</i> with
    </Card>
    <Tx x={110} y={430} tex="n^2+1\text{ divisible by }289" size={96} />
    <Countdown scene={scene} seconds={5} x={1600} y={540} tick={TICK} />
  </>
);

// ---------- sol1-five ----------
const SQ = [0, 1, 4, 9, 6, 5, 6, 9, 4, 1];
const Five: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const X0 = 180, ST = 110;
  const hits = [2, 3, 7, 8];
  const hitT = [wf(scene, 3, 'two'), wf(scene, 3, 'three'), wf(scene, 3, 'seven'), wf(scene, 3, 'eight')];
  return (
    <Down>
      <TxH x={700} y={80} tex="125=5\times5\times5" t={wf(scene, 0, 'is')} size={100} center />
      <Ladder appear={{ '125': wf(scene, 1, 'it'), '5': wf(scene, 1, 'five'), '25': wf(scene, 1, 'twenty-five') }} arrow={wf(scene, 1, 'climb')} st={{ '5': [[wf(scene, 2, 'start'), 'lit']] }} />
      <Tag x={680} y={290} t={wf(scene, 1, 'must')} out={s(2, 0)} size={56} color={VIO} center>
        multiple of 125 → multiple of 5 and 25
      </Tag>
      <TxH x={700} y={290} tex="n^2+1\text{ ends in }0\text{ or }5" t={wf(scene, 2, 'must')} out={s(3, 0)} size={84} center />
      <TxH x={700} y={290} tex="n^2\text{ ends in }9\text{ or }4" t={wf(scene, 3, 'nine')} size={84} center />
      <H t={s(3, 0.3)}>
        <Tag x={X0 + 542} y={410} t={s(3, 0.3)} size={50} color={C.muted} center>
          last digits
        </Tag>
        <Tx x={60} y={500} tex="n" size={64} />
        <Tx x={40} y={630} tex="n^2" size={64} />
        {SQ.map((q, d) => {
          const hi = hits.indexOf(d);
          const cp = hi >= 0 ? ease(f, hitT[hi], 10) : 0;
          const bx = { position: 'absolute' as const, width: 95, height: 90, boxSizing: 'border-box' as const, border: `5px solid ${cp > 0 ? OK : C.line}`, background: cp > 0 ? 'rgba(33,196,93,0.2)' : C.card, borderRadius: 20, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' };
          return (
            <div key={d}>
              <div style={{ ...bx, left: X0 + d * ST, top: 490 }}>{d}</div>
              <div style={{ ...bx, left: X0 + d * ST, top: 620, color: cp > 0 ? INK : C.muted }}>{q}</div>
            </div>
          );
        })}
      </H>
    </Down>
  );
};

// ---------- sol1-twentyfive ----------
const CANDS = [2, 3, 7, 8, 12, 13, 17, 18, 22, 23];
const VALS = [5, 10, 50, 65, 145, 170, 290, 325, 485, 530];
const Twenty: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'test');
  const resT = [wf(scene, 1, 'five'), wf(scene, 1, 'ten'), wf(scene, 1, 'fifty'), wf(scene, 1, 'sixty-five')];
  const good1 = wf(scene, 1, 'only fifty');
  const good2 = wf(scene, 2, 'eighteen');
  const six = wf(scene, 2, 'six');
  const chipOut = s(3, 0);
  const ST = 205;
  return (
    <Down>
      <Ladder st={{ '5': [[-30, 'ok']], '25': [[wf(scene, 0, 'rung'), 'lit'], [s(5, 0), 'ok']] }} />
      <H t={0} out={chipOut}>
        {CANDS.map((n, i) => {
          const row = i < 4 ? 0 : 1;
          const col = i < 4 ? i : i - 4;
          const x = 100 + col * ST, y = row === 0 ? 100 : 380;
          const p = ease(f, t0 + 4 * i, 10);
          const win = (i === 2 && f >= good1) || (i === 7 && f >= good2);
          const lose = (i < 4 && i !== 2 && f >= good1) || (i >= 4 && i !== 7 && f >= good2);
          const hasRes = i < 4 ? f >= resT[i] : f >= six;
          return (
            <div key={n} style={{ opacity: p }}>
              <div style={{ position: 'absolute', left: x, top: y, width: 175, height: 100, boxSizing: 'border-box', background: win ? 'rgba(33,196,93,0.22)' : C.card, border: `5px solid ${win ? OK : C.line}`, borderRadius: 22, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', color: lose ? GREY : INK, boxShadow: SHADOW }}>{n}</div>
              {hasRes && (
                <div style={{ ...fadeUp(f, i < 4 ? resT[i] : six + 2 * (i - 4), 10), position: 'absolute', left: x, top: y + 115, width: 175, textAlign: 'center', fontSize: 56, fontWeight: 900, color: win ? OK : lose ? GREY : INK }}>{VALS[i]}</div>
              )}
            </div>
          );
        })}
      </H>
      <TxH x={700} y={600} tex="325=13\times25" t={wf(scene, 2, 'thirteen')} out={chipOut} size={72} center />
      <TxH x={700} y={110} tex={f >= wf(scene, 3, 'adds') ? '(n+25)^2=n^2+\\textcolor{#7b61ff}{\\underline{50n}}+\\textcolor{#7b61ff}{\\underline{625}}' : '(n+25)^2=n^2+50n+625'} t={wf(scene, 3, 'adding')} out={s(5, 0)} size={76} center />
      <TxH x={700} y={260} tex="50n=25\times2n" t={wf(scene, 4, 'multiples')} out={s(5, 0)} size={76} center />
      <TxH x={700} y={380} tex="625=25\times25" t={wf(scene, 4, 'multiples', 0, 20)} out={s(5, 0)} size={76} center />
      <Tag x={700} y={520} t={wf(scene, 4, 'jump')} out={s(5, 0)} size={56} color={VIO} center>
        ÷ 25: same remainder after every jump
      </Tag>
      <JumpLine
        t={s(5, 0)}
        dots={[
          { n: 7, t: s(5, 0), side: 'dn' },
          { n: 18, t: s(5, 0), side: 'up' },
        ]}
        arcs={[
          { a: 7, b: 32, t: wf(scene, 5, 'seven'), col: GRN, side: 'up', faint: true },
          { a: 18, b: 43, t: wf(scene, 5, 'eighteen'), col: VIO, side: 'dn', faint: true },
        ]}
      />
    </Down>
  );
};

// ---------- sol1-list ----------
const ENDS = ['000', '125', '250', '375', '500', '625', '750', '875'];
const Endings: React.FC<{ y: number; t: number; lit?: number; litT?: number; step?: number }> = ({ y, t, lit, litT = 1e6, step = 152 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {ENDS.map((e, i) => {
        const on = lit === i && f >= litT;
        return (
          <Box key={e} x={100 + i * step} y={y} w={140} h={90} t={t + 6 * i} size={52} color={on ? OK : C.line} bg={on ? 'rgba(33,196,93,0.25)' : C.card}>
            {e}
          </Box>
        );
      })}
    </>
  );
};
const ListScene: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const names = [wf(scene, 0, 'seven'), wf(scene, 0, 'eighteen'), wf(scene, 0, 'thirty-two'), wf(scene, 0, 'forty-three')];
  const rows: { tex: string; end: string; t: number; tE: number; tX: number; y: number }[] = [
    { tex: '7^2+1=50', end: '050', t: wf(scene, 3, 'fifty'), tE: wf(scene, 3, 'fifty', 0, 14), tX: wf(scene, 3, 'neither'), y: 345 },
    { tex: '18^2+1=325', end: '325', t: wf(scene, 3, 'three hundred twenty-five'), tE: wf(scene, 3, 'three hundred twenty-five', 0, 14), tX: wf(scene, 3, 'neither', 0, 12), y: 453 },
    { tex: '32^2+1=1025', end: '025', t: wf(scene, 4, 'one thousand'), tE: wf(scene, 4, 'ending'), tX: wf(scene, 4, 'isn\'t'), y: 561 },
    { tex: '43^2+1=1850', end: '850', t: wf(scene, 5, 'one thousand'), tE: wf(scene, 5, 'ending'), tX: wf(scene, 5, 'fails'), y: 669 },
  ];
  return (
    <Down>
      <Ladder st={{ '5': [[-30, 'ok']], '25': [[-30, 'ok']], '125': [[wf(scene, 1, 'top'), 'lit']] }} />
      {[7, 18, 32, 43].map((n, i) => (
        <Box key={n} x={100 + i * 200} y={100} w={170} h={96} t={names[i]} size={60} color={i % 2 ? VIO : GRN}>
          {n}
        </Box>
      ))}
      <Box x={900} y={100} w={170} h={96} t={names[3] + 10} size={60} color={C.line} mute>
        ?
      </Box>
      <JumpLine
        out={s(1, 0)}
        dots={[
          { n: 7, t: names[0], side: 'dn' },
          { n: 18, t: names[1], side: 'up' },
          { n: 32, t: names[2], side: 'dn' },
          { n: 43, t: names[3], side: 'up' },
        ]}
        arcs={[
          { a: 7, b: 32, t: names[2] - 14, col: GRN, side: 'up', faint: true },
          { a: 18, b: 43, t: names[3] - 14, col: VIO, side: 'dn', faint: true },
        ]}
      />
      <TxH x={1560} y={105} tex="8\times125=1000" t={wf(scene, 1, 'eight')} size={72} center />
      <Endings y={226} t={wf(scene, 2, 'zero')} />
      {rows.map((r) => (
        <div key={r.tex}>
          <TxH x={110} y={r.y} tex={r.tex} t={r.t} size={72} />
          <Box x={760} y={r.y - 6} w={170} h={90} t={r.tE} size={60} color={RED} bg="rgba(239,67,67,0.1)">
            {r.end}
          </Box>
          <MkAt x={950} y={r.y + 4} ok={false} t={r.tX} size={64} />
        </div>
      ))}
    </Down>
  );
};

// ---------- sol1-answer ----------
const Answer1: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const t57 = wf(scene, 0, 'fifty-seven');
  const out2 = s(2, 0);
  return (
    <Down>
      <Ladder st={{ '5': [[-30, 'ok']], '25': [[-30, 'ok']], '125': [[-30, 'lit'], [wf(scene, 1, 'twenty-six'), 'ok']] }} />
      <JumpLine
        out={out2}
        dots={[
          { n: 7, t: -30, side: 'dn' },
          { n: 18, t: -30, side: 'up' },
          { n: 32, t: -30, side: 'dn' },
          { n: 43, t: -30, side: 'up' },
          { n: 57, t: t57, side: 'dn', col: OK },
        ]}
        arcs={[
          { a: 7, b: 32, t: wf(scene, 0, 'plus'), col: GRN, side: 'up' },
          { a: 32, b: 57, t: wf(scene, 0, 'jumps'), col: GRN, side: 'up' },
        ]}
      />
      <TxH x={700} y={85} tex="57^2+1=3250" t={wf(scene, 0, 'three')} out={out2} size={84} center />
      <H t={0} out={out2}>
        <Endings y={205} t={s(1, 0.05)} lit={2} litT={wf(scene, 1, 'two hundred fifty')} />
      </H>
      <TxH x={700} y={312} tex="3250=26\times125" t={wf(scene, 1, 'twenty-six')} out={out2} size={76} center />
      <Chip x={700} y={250} t={wf(scene, 2, 'fifty-seven')} size={120} center>
        57 · C
      </Chip>
      <H t={out2}>
        <ChoiceRow x={192} y={500} size={64} hi={2} t={wf(scene, 2, 'choice')} />
      </H>
      <Chime at={lineEnd(scene, 2)} />
    </Down>
  );
};

// ---------- sol2: counting the jumps ----------
const KTable: React.FC<{ y: number; label: string; top: string[]; bot: string[]; topT: number[]; botT: number[]; green: number; greenT: number; out?: number }> = ({ y, label, top, bot, topT, botT, green, greenT, out }) => {
  const f = useCurrentFrame();
  return (
    <>
      <TxH x={90} y={y + 12} tex="k" t={topT[0]} out={out} size={64} />
      <TxH x={40} y={y + 132} tex={label} t={botT[0]} out={out} size={60} />
      {top.map((v, i) => (
        <Box key={`t${i}`} x={360 + i * 190} y={y} w={150} h={96} t={topT[i]} out={out} size={60}>
          {v}
        </Box>
      ))}
      {bot.map((v, i) => {
        const g = i === green && f >= greenT;
        return (
          <Box key={`b${i}`} x={360 + i * 190} y={y + 120} w={150} h={96} t={botT[i]} out={out} size={60} color={g ? OK : C.line} bg={g ? 'rgba(33,196,93,0.25)' : C.card}>
            {v}
          </Box>
        );
      })}
    </>
  );
};
const Seven: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const out6 = s(6, 0);
  const lastGrey = wf(scene, 3, 'always');
  return (
    <Down>
      <H t={s(0, 0.25)} out={s(1, 0)}>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 150 + i * 330, top: 160, width: 260, height: 100, boxSizing: 'border-box', background: C.card, border: `5px solid ${GRN}`, borderRadius: 24, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s(0, 0.25 + 0.1 * i), 8) * (1 - 0.18 * i), color: VIO }}>+25</div>
        ))}
        <Tag x={960} y={330} t={wf(scene, 0, 'how')} size={84} color={C.muted} center>
          how many jumps?
        </Tag>
      </H>
      <TxH x={960} y={70} tex="n=7+25k" t={wf(scene, 1, 'seven')} size={96} center />
      <Tag x={960} y={195} t={wf(scene, 1, 'k')} size={56} color={VIO} center>
        k = number of jumps
      </Tag>
      <Parts x={960} y={280} size={76} parts={[{ tex: 'n^2+1=(7+25k)^2+1', t: wf(scene, 2, 'square') }, { tex: '{}=50', t: wf(scene, 2, 'fifty') }, { tex: '{}+350k', t: wf(scene, 2, 'three hundred fifty') }, { tex: '{}+625k^2', t: wf(scene, 2, 'six hundred twenty-five'), grey: lastGrey }]} />
      <TxH x={960} y={390} tex="625=5\times125" t={wf(scene, 3, 'five', 1)} out={s(4, 0)} size={84} center />
      <TxH x={960} y={390} tex="50+350k=25(2+14k)" t={wf(scene, 4, 'that')} size={84} center />
      <TxH x={960} y={510} tex="125=25\times5" t={wf(scene, 5, 'make')} out={out6} size={84} center />
      <Tag x={960} y={640} t={wf(scene, 5, 'must')} out={out6} size={56} color={VIO} center>
        2 + 14k must be a multiple of 5
      </Tag>
      <KTable y={540} label="2+14k" top={['0', '1', '2']} bot={['2', '16', '30']} topT={[wf(scene, 6, 'zero'), wf(scene, 6, 'one'), wf(scene, 6, 'two', 1)]} botT={[wf(scene, 6, 'two'), wf(scene, 6, 'sixteen'), wf(scene, 6, 'thirty')]} green={2} greenT={wf(scene, 6, 'thirty')} />
      <TxH x={1450} y={610} tex="7+2\times25=57" t={wf(scene, 7, 'fifty-seven')} size={84} center color={OK} />
    </Down>
  );
};
const Eighteen: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const out3 = s(3, 0);
  return (
    <Down>
      <TxH x={960} y={70} tex="n=18+25k" t={wf(scene, 0, 'eighteen')} out={out3} size={96} center />
      <Parts x={960} y={210} size={72} out={out3} parts={[{ tex: 'n^2+1=(18+25k)^2+1', t: wf(scene, 0, 'this') }, { tex: '{}=325', t: wf(scene, 0, 'three hundred twenty-five') }, { tex: '{}+900k', t: wf(scene, 0, 'nine hundred') }, { tex: '{}+625k^2', t: wf(scene, 0, 'same'), grey: wf(scene, 0, 'same') }]} />
      <TxH x={960} y={350} tex="325+900k=25(13+36k)" t={wf(scene, 1, 'that')} out={out3} size={84} center />
      <KTable y={500} label="13+36k" top={['0', '1', '2']} bot={['13', '49', '85']} topT={[wf(scene, 2, 'zero'), wf(scene, 2, 'one'), wf(scene, 2, 'two')]} botT={[wf(scene, 2, 'thirteen'), wf(scene, 2, 'forty-nine'), wf(scene, 2, 'eighty-five')]} green={2} greenT={wf(scene, 2, 'eighty-five')} out={out3} />
      <JumpLine
        t={s(3, 0)}
        dots={[
          { n: 7, t: s(3, 0), side: 'dn' },
          { n: 32, t: s(3, 0), side: 'dn' },
          { n: 57, t: s(3, 0), side: 'dn', ring: wf(scene, 3, 'fifty-seven') },
          { n: 18, t: s(3, 0), side: 'up' },
          { n: 43, t: s(3, 0), side: 'up' },
          { n: 68, t: wf(scene, 3, 'sixty-eight'), side: 'up', col: VIO },
        ]}
        arcs={[
          { a: 7, b: 32, t: s(3, 0), col: GRN, side: 'up' },
          { a: 32, b: 57, t: s(3, 0), col: GRN, side: 'up' },
          { a: 18, b: 43, t: s(3, 0), col: VIO, side: 'dn' },
          { a: 43, b: 68, t: wf(scene, 3, 'two'), col: VIO, side: 'dn' },
        ]}
      />
      <TxH x={960} y={110} tex="18+2\times25=68" t={wf(scene, 3, 'sixty-eight')} out={s(4, 0)} size={84} center color={VIO} />
      <Tag x={1060} y={AX - 190} t={wf(scene, 3, 'smaller')} size={52} color={OK}>
        57 is smaller
      </Tag>
      <Card x={290} y={130} w={1340} size={56} border={VIO} t={s(4, 0.15)} center>
        long list? count the jumps
      </Card>
    </Down>
  );
};

// ---------- traps ----------
const PIPX = [560, 960, 1360];
const PIPS = ['5', '25', '125'];
const TrapBlock: React.FC<{ letter: string; val: string; t0: number; t1?: number; rows: [string, number, number][]; pips: [boolean, boolean, boolean]; gT: number; note: string; nT: number; noteColor?: string }> = ({ letter, val, t0, t1, rows, pips, gT, note, nT, noteColor = RED }) => (
  <>
    <H t={t0} out={t1}>
      <div style={{ position: 'absolute', left: 120, top: 100, background: C.card, border: `6px solid ${RED}`, borderRadius: 28, padding: '10px 44px', fontSize: 72, fontWeight: 900, boxShadow: SHADOW, whiteSpace: 'nowrap' }}>
        <span style={{ color: RED }}>{letter}</span> · {val}
      </div>
    </H>
    {rows.map(([tex, t, y], i) => (
      <TxH key={i} x={1090} y={y} tex={tex} t={t} out={t1} size={68} center />
    ))}
    <H t={t0} out={t1}>
      {PIPS.map((p, i) => (
        <Rung key={p} x={PIPX[i] - 150} y={500} w={300} h={140} p={p} st={[[gT + i * 8, pips[i] ? 'ok' : 'bad']]} />
      ))}
    </H>
    <Tag x={960} y={680} t={nT} out={t1} size={60} color={noteColor} center>
      {note}
    </Tag>
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <Down>
      <TrapBlock letter="A" val="7" t0={wf(scene, 0, 'choice')} t1={s(1, 0)} rows={[['7^2+1=50', wf(scene, 0, 'fifty'), 150]]} pips={[true, true, false]} gT={wf(scene, 0, 'stopped')} note="stopped at 25" nT={wf(scene, 0, 'stopped')} />
      <TrapBlock letter="B" val="43" t0={s(1, 0)} t1={s(3, 0)} rows={[['18+25=43', wf(scene, 1, 'one jump'), 130], ['1850=74\\times25', wf(scene, 2, 'seventy-four'), 250]]} pips={[true, true, false]} gT={wf(scene, 2, 'isn\'t')} note="74 is not a multiple of 5" nT={wf(scene, 2, 'isn\'t')} />
      <TrapBlock letter="D" val="68" t0={s(3, 0)} t1={s(4, 0)} rows={[['68^2+1=4625=37\\times125', wf(scene, 3, 'really'), 150]]} pips={[true, true, true]} gT={wf(scene, 3, 'pass')} note="passes, but 57 is smaller" nT={wf(scene, 3, 'jumped')} noteColor={VIO} />
      <TrapBlock letter="E" val="118" t0={s(4, 0)} rows={[['125-7=118', wf(scene, 4, 'seven'), 110], ['(125-7)^2=125(125-14)+7^2', wf(scene, 4, 'square'), 200], ['118^2+1=13925=557\\times25', wf(scene, 5, 'so'), 290]]} pips={[true, true, false]} gT={wf(scene, 5, 'fails', 1)} note="same remainder as 7²" nT={wf(scene, 4, 'remainder')} />
    </Down>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <Down>
      <Card x={160} y={110} w={1600} size={56} border={VIO} t={0} center>
        smallest positive <i>n</i> such that
      </Card>
      <Tx x={960} y={280} tex="n^2+1\text{ divisible by }289" size={110} center />
      <TxH x={960} y={450} tex="289=17\times17" t={wf(scene, 1, 'two hundred eighty-nine')} size={100} center />
      <Rung x={460} y={620} w={400} h={150} p="17" appear={s(1, 0.5)} size={84} />
      <Rung x={1060} y={620} w={400} h={150} p="289" appear={s(1, 0.7)} size={84} />
    </Down>
  );
};

// ---------- variant-answer ----------
const VAnswer: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const out3 = s(3, 0);
  const ns = [4, 13, 21, 30];
  const nT = [wf(scene, 1, 'four'), wf(scene, 1, 'thirteen'), wf(scene, 1, 'twenty-one'), wf(scene, 1, 'thirty')];
  const vals = [['17', '17\\times1'], ['170', '17\\times10'], ['442', '17\\times26'], ['901', '17\\times53']];
  const tt = [wf(scene, 2, 'one', 1), wf(scene, 2, 'ten'), wf(scene, 2, 'twenty-six'), wf(scene, 2, 'fifty-three')];
  return (
    <Down>
      <Rung x={340} y={110} w={540} h={110} p="17" size={72} st={[[wf(scene, 0, 'rung'), 'lit'], [s(1, 0), 'ok']]} />
      <Rung x={1040} y={110} w={540} h={110} p="289" size={72} st={[[wf(scene, 3, 'five', 1), 'ok']]} />
      <TxH x={960} y={250} tex="4^2+1=17" t={wf(scene, 0, 'four')} out={s(1, 0)} size={84} center color={OK} />
      <TxH x={960} y={380} tex="13^2+1=170=10\times17" t={wf(scene, 0, 'thirteen')} out={s(1, 0)} size={84} center color={OK} />
      {ns.map((n, i) => (
        <div key={n}>
          <Box x={200 + i * 330} y={270} w={190} h={110} t={nT[i]} out={out3} size={72} color={i % 2 ? VIO : GRN}>
            {n}
          </Box>
          <TxH x={200 + i * 330 + 95} y={405} tex={vals[i][0]} t={tt[i]} out={out3} size={64} center />
          <TxH x={200 + i * 330 + 95} y={490} tex={`=${vals[i][1]}`} t={tt[i]} out={out3} size={56} center color={VIO} />
          <MkAt x={200 + i * 330 + 150} y={240} ok={false} t={wf(scene, 2, 'no')} out={out3} size={60} />
        </div>
      ))}
      <Box x={200 + 4 * 330} y={270} w={190} h={110} t={nT[3] + 8} out={out3} size={72} color={C.line} mute>
        ?
      </Box>
      <TxH x={960} y={250} tex="4+2\times17=38" t={wf(scene, 3, 'thirty-eight')} size={84} center />
      <TxH x={960} y={390} tex="38^2+1=1445=17\times85" t={wf(scene, 3, 'eighty-five')} size={84} center />
      <TxH x={960} y={520} tex="85=5\times17" t={wf(scene, 3, 'five', 1)} size={84} center color={OK} />
      <Chip x={960} y={650} t={wf(scene, 4, 'thirty-eight')} size={110} center>
        n = 38
      </Chip>
      <Chime at={lineEnd(scene, 4)} />
    </Down>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const out = s(1, 0);
  return (
    <>
      <Card x={160} y={110 + DOWN} w={1600} size={58} border={GRN} t={s(0, 0.12)} out={out} center>
        small power first → jump by it → big power
      </Card>
      <H t={s(0, 0.3)} out={out}>
        {PIPS.map((p, i) => (
          <Rung key={p} x={PIPX[i] - 170} y={420 + DOWN} w={340} h={170} p={p} st={[[s(0, 0.3 + 0.2 * i), 'ok']]} />
        ))}
      </H>
      <SignOff start={at(scene, 1, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-five': Five,
  'sol1-twentyfive': Twenty,
  'sol1-list': ListScene,
  'sol1-answer': Answer1,
  'sol2-seven': Seven,
  'sol2-eighteen': Eighteen,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the card n^2+1 = 125 x ?. No ladder, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Which Square', <span key="a" style={{ color: RED }}>Works?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
      <div style={{ background: C.card, borderRadius: 32, padding: '20px 56px', boxShadow: '0 8px 30px rgba(30,40,80,0.1)' }}>
        <Tex tex="n^2+1" size={130} />
      </div>
      <div style={{ background: C.card, border: `8px solid ${VIO}`, borderRadius: 32, padding: '16px 48px', boxShadow: '0 8px 30px rgba(30,40,80,0.1)' }}>
        <Tex tex="=125\times\textcolor{#7b61ff}{?}" size={110} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
