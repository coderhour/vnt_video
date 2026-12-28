import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-field-trip-vote-three-percents';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#8d9ab3';
const P27 = '#7b61ff';
const P34 = '#f5a524';
const P39 = '#0cc281';
const PC = [P27, P34, P39];
const MAIN = [27, 34, 39];
const VAR = [18, 29, 53];
const VNAMES = ['hamster', 'turtle', 'fish'];

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (tokens as in words.json: lowercase, hyphens kept). */
const wf = (s: Scene, i: number, phrase: string, nth = 0, skip = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/\s+/);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 52, fontWeight: 800, color: C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Mk: React.FC<{ on: number; end?: number; size?: number }> = ({ on, end = INF, size = 76 }) => {
  const f = useCurrentFrame();
  if (f < on || f >= end) return null;
  return <span style={{ fontSize: size, fontWeight: 900, color: RED, marginLeft: 10, opacity: ease(f, on, 6), display: 'inline-block', transform: `scale(${pop(f, on)})` }}>✗</span>;
};
const Yes: React.FC<{ on: number; end?: number; size?: number }> = ({ on, end = INF, size = 70 }) => {
  const f = useCurrentFrame();
  if (f < on || f >= end) return null;
  return <span style={{ fontSize: size, fontWeight: 900, color: OK, marginLeft: 10, opacity: ease(f, on, 6), display: 'inline-block', transform: `scale(${pop(f, on)})` }}>✓</span>;
};

// ---------- the map pin (the places have no names) ----------
const PinIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M50 96 C22 62 16 48 16 34 A34 34 0 1 1 84 34 C84 48 78 62 50 96 Z" fill={color} />
    <circle cx={50} cy={34} r={13} fill="#fff" />
  </svg>
);

// ---------- the percent bar ----------
const Bar: React.FC<{ x: number; y: number; w: number; h: number; vals: number[]; iconSize?: number; names?: string[]; fs?: number; start?: number; end?: number; hl?: { i: number; at: number }; hlEnd?: number }> = ({
  x, y, w, h, vals, iconSize = 0, names, fs = 48, start = 0, end = INF, hl, hlEnd = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let acc = 0;
  const segs = vals.map((v, i) => {
    const sx = (acc / 100) * w;
    acc += v;
    return { sx, sw: (v / 100) * w, i, v };
  });
  const dimOf = (i: number) => (hl && f >= hl.at && f < hlEnd && hl.i !== i ? 0.25 : 1);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 18, overflow: 'hidden', boxShadow: '0 6px 20px rgba(30,40,80,0.12)' }}>
        {segs.map((s) => (
          <div key={s.i} style={{ position: 'absolute', left: s.sx, top: 0, width: s.sw, height: h, background: PC[s.i], opacity: dimOf(s.i), color: '#fff', fontWeight: 900, fontSize: fs, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', borderRight: s.i < vals.length - 1 ? '4px solid #fff' : 'none', boxSizing: 'border-box' }}>
            {s.v}%
          </div>
        ))}
      </div>
      {iconSize > 0 &&
        segs.map((s) => (
          <div key={s.i} style={{ position: 'absolute', left: s.sx + s.sw / 2 - iconSize / 2, top: -iconSize - 8, width: iconSize, opacity: dimOf(s.i) }}>
            <PinIcon size={iconSize} color={PC[s.i]} />
          </div>
        ))}
      {names &&
        segs.map((s) => (
          <div key={s.i} style={{ position: 'absolute', left: s.sx + s.sw / 2 - 150, top: -66, width: 300, textAlign: 'center', fontSize: 52, fontWeight: 900, color: PC[s.i], opacity: dimOf(s.i), whiteSpace: 'nowrap' }}>
            {names[s.i]}
          </div>
        ))}
    </div>
  );
};

// ---------- question card + choice row (one column so they never overlap) ----------
const CH = ['11', '33', '38', '41', '100'];
const ChoiceRow: React.FC<{ pulses?: number[]; greenAt?: number; size?: number }> = ({ pulses = [], greenAt = INF, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `5px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);

const QBlock: React.FC<{ x?: number; y: number; w: number; sz?: number; m?: number[]; mn?: number[]; choices?: boolean; choicesStart?: number; pulses?: number[] }> = ({
  x = 60, y, w, sz = 48, m = [INF, INF, INF], mn = [INF, INF, INF], choices = true, choicesStart = 0, pulses,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div style={{ boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
        A class voted for one of three places for a field trip, and each student {mk(m[0], 'voted exactly once')}. The results were given as percentages of the votes, each {mk(m[1], 'rounded to the nearest whole percent')}: {mk(mn[0], '27%')}, {mk(mn[1], '34%')} and {mk(mn[2], '39%')}. What is the {mk(m[2], 'smallest possible number')} of students in the class?
      </div>
      {choices && (
        <div style={fadeUp(f, choicesStart, 8)}>
          <ChoiceRow pulses={pulses} />
        </div>
      )}
    </div>
  );
};

// ---------- the window strip ----------
const X0 = 260, X1 = 1660;
type PinDef = { v: number; frac: string; lab: string; at: number; ok: boolean; ghost?: number; ring?: boolean; dx?: number };
const WStrip: React.FC<{
  cy: number; lo: number; hi: number; col: string; band: [number, number]; bandAt: number; labAt: [number, number]; roundAt: number; roundTxt: string;
  pre?: { v: number; label: string; at: number; end: number }; pins?: PinDef[]; start?: number; end?: number;
}> = ({ cy, lo, hi, col, band, bandAt, labAt, roundAt, roundTxt, pre, pins = [], start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const px = (v: number) => X0 + ((v - lo) / (hi - lo)) * (X1 - X0);
  const p = ease(f, start, 22);
  const bp = ease(f, bandAt, 24);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: X0, top: cy - 4, width: (X1 - X0) * p, height: 8, borderRadius: 4, background: MET }} />
      {Array.from({ length: hi - lo + 1 }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: px(lo + k) - 2, top: cy - 14, width: 4, height: 28, borderRadius: 2, background: MET, opacity: px(lo + k) - X0 <= (X1 - X0) * p + 1 ? 1 : 0 }} />
      ))}
      {pre && f >= pre.at && f < pre.end && (
        <>
          <div style={{ position: 'absolute', left: px(pre.v) - 14, top: cy - 14, width: 28, height: 28, borderRadius: '50%', background: col, transform: `scale(${pop(f, pre.at)})` }} />
          <div style={{ position: 'absolute', left: px(pre.v) - 90, top: cy + 44, width: 180, textAlign: 'center', fontSize: 56, fontWeight: 900, color: col, opacity: ease(f, pre.at, 8) * (1 - ease(f, pre.end - 6, 6)) }}>{pre.label}</div>
        </>
      )}
      {f >= bandAt && (
        <>
          <div style={{ position: 'absolute', left: px(band[0]), top: cy - 32, width: (px(band[1]) - px(band[0])) * bp, height: 64, background: `${col}55`, borderTop: `5px solid ${col}`, borderBottom: `5px solid ${col}`, boxSizing: 'border-box' }} />
          <div style={{ position: 'absolute', left: px(band[0]) - 16, top: cy - 16, width: 32, height: 32, borderRadius: '50%', background: col, transform: `scale(${pop(f, bandAt)})` }} />
          <div style={{ position: 'absolute', left: px(band[1]) - 16, top: cy - 16, width: 32, height: 32, borderRadius: '50%', background: '#fff', border: `6px solid ${col}`, boxSizing: 'border-box', transform: `scale(${pop(f, bandAt + 20)})` }} />
        </>
      )}
      {[0, 1].map((k) => (
        <div key={k} style={{ position: 'absolute', left: k === 0 ? px(band[0]) + 22 - 220 : px(band[1]) - 22, top: cy + 46, width: 220, textAlign: k === 0 ? 'right' : 'left', fontSize: 52, fontWeight: 900, color: col, opacity: ease(f, labAt[k], 8) }}>{band[k]}%</div>
      ))}
      <div style={{ position: 'absolute', left: (px(band[0]) + px(band[1])) / 2 - 300, top: cy + 120, width: 600, textAlign: 'center', fontSize: 52, fontWeight: 800, color: col, opacity: ease(f, roundAt, 10) }}>{roundTxt}</div>
      {pins.map((pn, i) => {
        if (f < pn.at) return null;
        const x = px(pn.v);
        const tx = x + (pn.dx ?? 0);
        const ghost = pn.ghost !== undefined && f >= pn.ghost;
        const colr = pn.ok ? OK : RED;
        const a = ease(f, pn.at, 10);
        if (ghost) {
          return (
            <div key={i} style={{ opacity: 0.25 }}>
              <div style={{ position: 'absolute', left: x - 3, top: cy - 70, width: 6, height: 56, background: colr }} />
              <div style={{ position: 'absolute', left: x - 12, top: cy - 12, width: 24, height: 24, borderRadius: '50%', background: colr }} />
            </div>
          );
        }
        const drop = (1 - a) * -60;
        const sc = pn.ring ? pop(f, pn.at) : 1;
        return (
          <div key={i} style={{ opacity: a }}>
            <div style={{ position: 'absolute', left: tx - 130, top: cy - 300 + drop, width: 260, textAlign: 'center', transform: `scale(${Math.min(1.1, sc)})` }}>
              <Tex tex={pn.frac} size={56} color={C.ink} />
            </div>
            <div style={{ position: 'absolute', left: tx - 130, top: cy - 132 + drop, width: 260, textAlign: 'center', fontSize: 52, fontWeight: 900, color: colr, whiteSpace: 'nowrap' }}>{pn.lab}</div>
            <div style={{ position: 'absolute', left: x - 3, top: cy - 72 + drop * 0.4, width: 6, height: 58, background: colr }} />
            <div style={{ position: 'absolute', left: x - 14, top: cy - 14, width: 28, height: 28, borderRadius: '50%', background: colr, boxShadow: pn.ring ? `0 0 ${14 + 14 * Math.sin(f / 4)}px ${colr}` : 'none' }} />
            {pn.ring && <div style={{ position: 'absolute', left: x - 36, top: cy - 36, width: 72, height: 72, borderRadius: '50%', border: `5px solid ${OK}`, opacity: 1 - ease(f, pn.at + 6, 24), transform: `scale(${1 + ease(f, pn.at, 24)})`, boxSizing: 'border-box' }} />}
          </div>
        );
      })}
    </div>
  );
};
const pxs = (v: number, lo: number, hi: number) => X0 + ((v - lo) / (hi - lo)) * (X1 - X0);

// ---------- the tray of class sizes (optionally with the vote count above each) ----------
type TI = { n: string; at: number; top?: string; cross?: number; green?: number };
const Tray: React.FC<{ items: TI[]; x0: number; step: number; y: number; col: string; end?: number }> = ({ items, x0, step, y, col, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ opacity: 1 - ease(f, end - 7, 7) }}>
      {items.map((it, i) => {
        if (f < it.at) return null;
        const cx = x0 + i * step;
        const crossed = it.cross !== undefined && f >= it.cross;
        const green = it.green !== undefined && f >= it.green;
        return (
          <div key={i}>
            {it.top && (
              <div style={{ position: 'absolute', left: cx - 60, top: y - 62, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MET, opacity: ease(f, it.at, 8) }}>{it.top}</div>
            )}
            <div style={{ position: 'absolute', left: cx - (green ? 85 : 62), top: y, width: green ? 170 : 124, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', padding: '6px 0', borderRadius: 999, fontSize: 52, fontWeight: 900,
              background: green ? OK : '#fff', color: green ? '#fff' : col, border: `4px solid ${green ? OK : col}`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)',
              opacity: ease(f, it.at, 6) * (crossed ? 0.5 : 1), transform: `scale(${Math.min(1.12, pop(f, green ? (it.green as number) : it.at))})` }}>
              {it.n}
              {green ? ' ✓' : ''}
            </div>
            {crossed && <div style={{ position: 'absolute', left: cx - 70, top: y + 34, width: 140 * ease(f, it.cross as number, 8), height: 8, borderRadius: 4, background: RED, transform: 'rotate(-8deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the jump card: class size, two neighbouring steps, the target between them ----------
const JumpCard: React.FC<{
  y: number; cls: number; tgt: string; tcol: string; av: number; ap: string; bv: number; bp: string; hit?: boolean;
  t0: number; a1: number; a2: number; b1: number; b2: number; sk: number; end?: number;
}> = ({ y, cls, tgt, tcol, av, ap, bv, bp, hit = false, t0, a1, a2, b1, b2, sk, end = INF }) => {
  const f = useCurrentFrame();
  if (f < t0 - 1 || f >= end) return null;
  const o = (a: number) => ease(f, a, 8);
  return (
    <div style={{ position: 'absolute', left: 100, top: y, display: 'flex', alignItems: 'center', gap: 26, whiteSpace: 'nowrap', fontSize: 52, fontWeight: 900, color: C.ink, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ opacity: o(t0), background: '#fff', border: `4px solid ${MET}`, borderRadius: 999, padding: '6px 26px', transform: `scale(${Math.min(1.1, pop(f, t0))})` }}>{cls} students</div>
      <div>
        <span style={{ opacity: o(a1) }}>{av} votes </span>
        <span style={{ opacity: o(a2), color: hit ? OK : C.ink }}>→ {ap}</span>
      </div>
      {!hit && (
        <>
          <div style={{ opacity: o(b2), border: `4px dashed ${tcol}`, borderRadius: 18, padding: '2px 22px', color: tcol }}>{tgt}</div>
          <div>
            <span style={{ opacity: o(b1) }}>{bv} votes </span>
            <span style={{ opacity: o(b2) }}>→ {bp}</span>
          </div>
          <div style={{ opacity: o(sk), color: RED }}>✗ skipped</div>
        </>
      )}
      {hit && <div style={{ opacity: o(sk), color: OK }}>✓</div>}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = wf(scene, 0, 'how');
  return (
    <>
      <Bar x={360} y={470} w={1200} h={90} vals={MAIN} iconSize={110} fs={56} />
      <Chip x={960} y={610} center start={8} color={VIO} size={56}>rounded</Chip>
      {f >= q && (
        <>
          <div style={{ position: 'absolute', left: 1640, top: 440, width: 150, height: 150, borderRadius: 28, border: `6px dashed ${VIO}`, boxSizing: 'border-box', color: VIO, fontSize: 110, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, q)})` }}>?</div>
          <Label x={1715} y={606} start={q + 6} size={48} color={VIO}>class size</Label>
        </>
      )}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const L = (a: number, b: number) => a + (b - a) * k;
  const pulses = [wf(scene, 4, 'eleven'), wf(scene, 4, 'thirty-three'), wf(scene, 4, 'thirty-eight'), wf(scene, 4, 'forty-one'), wf(scene, 4, 'one hundred')];
  return (
    <>
      <Bar x={L(360, 60)} y={L(470, 190)} w={L(1200, 900)} h={L(90, 64)} vals={MAIN} iconSize={L(110, 56)} fs={L(56, 48)} />
      <QBlock y={285} w={1800} m={[wf(scene, 1, 'exactly once'), wf(scene, 2, 'rounded'), wf(scene, 3, 'smallest')]} mn={[wf(scene, 2, 'twenty-seven'), wf(scene, 2, 'thirty-four'), wf(scene, 2, 'thirty-nine')]} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QBlock y={130} w={1800} />
    <Chip x={60} y={575} start={wf(scene, 0, 'each percent')} color={VIO} soft size={50}>Rounded → each percent is only CLOSE to the real share</Chip>
    <Chip x={60} y={700} start={wf(scene, 1, 'round')} color={C.primary} soft size={50}>all 3 shares round right</Chip>
    <Chip x={740} y={700} start={wf(scene, 1, 'add')} color={C.primary} soft size={50}>the votes add up to everyone</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QBlock y={130} w={1180} />
    <Bar x={60} y={760} w={900} h={64} vals={MAIN} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: window ----------
const Window: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3);
  return (
    <>
      <Bar x={100} y={195} w={900} h={64} vals={MAIN} iconSize={56} hl={{ i: 0, at: wf(scene, 2, 'smallest') }} hlEnd={L3} />
      <Label x={100} y={280} center={false} start={wf(scene, 2, 'fewest')} size={52} color={P27}>smallest share → fewest votes to try</Label>
      <WStrip cy={500} lo={22} hi={35} col={P27} band={[26.5, 27.5]} bandAt={wf(scene, 1, 'twenty-six')} labAt={[wf(scene, 1, 'twenty-six'), wf(scene, 1, 'twenty-seven')]} roundAt={wf(scene, 1, 'less')} roundTxt="rounds to 27%"
        pre={{ v: 27, label: '27%', at: wf(scene, 0, 'twenty-seven'), end: wf(scene, 1, 'twenty-six') }} />
      <EqSplit x={1400} y={170} center parts={[[T`27\% >`, wf(scene, 3, 'twenty-seven')], [T`\dfrac{1}{4}`, wf(scene, 3, 'one quarter')]]} />
      <Label x={960} y={770} start={wf(scene, 3, 'four')} size={52} weight={800} color={VIO}>class: a bit under 4 × votes</Label>
    </>
  );
};

// ---------- table ----------
const Table: SceneComponent = ({ scene }) => {
  const L = (i: number) => scene.lines[i].from;
  const CY = 436;
  const S = (v: number) => pxs(v, 22, 35);
  // the last verdicts of a vote count stay until the next pin lands
  const V2 = wf(scene, 1, 'eight');
  const V6 = wf(scene, 4, 'twenty-two');
  const pins: PinDef[] = [
    { v: 25, frac: T`\dfrac{1}{4}`, lab: '25%', at: wf(scene, 0, 'twenty-five'), ok: false, ghost: V2 },
    { v: 100 / 3, frac: T`\dfrac{1}{3}`, lab: '→ 33%', at: wf(scene, 0, 'thirty-three'), ok: false, ghost: V2 },
    { v: 25, frac: T`\dfrac{2}{8}`, lab: '25%', at: wf(scene, 1, 'eight'), ok: false, ghost: L(2) },
    { v: 200 / 7, frac: T`\dfrac{2}{7}`, lab: '→ 29%', at: wf(scene, 1, 'seven'), ok: false, ghost: L(2) },
    { v: 300 / 11, frac: T`\dfrac{3}{11}`, lab: '→ 27%', at: wf(scene, 2, 'eleven'), ok: true, ghost: L(3), ring: true },
    { v: 400 / 15, frac: T`\dfrac{4}{15}`, lab: '→ 27%', at: wf(scene, 3, 'fifteen'), ok: true, ghost: wf(scene, 3, 'five'), ring: true },
    { v: 500 / 18, frac: T`\dfrac{5}{18}`, lab: '→ 28%', at: wf(scene, 3, 'eighteen'), ok: false, ghost: V6, dx: 70 },
    { v: 500 / 19, frac: T`\dfrac{5}{19}`, lab: '→ 26%', at: wf(scene, 3, 'nineteen'), ok: false, ghost: V6, dx: -70 },
    { v: 27.5, frac: T`\dfrac{11}{40}`, lab: '→ 28%', at: wf(scene, 5, 'forty'), ok: false },
  ];
  const sizes = [11, 15, 22, 26, 30, 33, 37, 41];
  const tAt = [wf(scene, 2, 'fits'), wf(scene, 3, 'fifteen', 0, 0, 12), wf(scene, 4, 'twenty-two'), wf(scene, 4, 'twenty-six'), wf(scene, 4, 'thirty'), wf(scene, 4, 'thirty-three'), wf(scene, 4, 'thirty-seven'), wf(scene, 4, 'forty-one')];
  const tray: TI[] = sizes.map((n, i) => ({ n: String(n), at: tAt[i], top: String(i === 0 ? 3 : i === 1 ? 4 : i + 4) }));
  return (
    <>
      <Chip x={100} y={140} start={wf(scene, 0, 'one')} end={V2} color={P27} size={52}>1 vote</Chip>
      <Chip x={100} y={140} start={V2} end={L(2)} color={P27} size={52}>2 votes</Chip>
      <Chip x={100} y={140} start={L(2)} end={wf(scene, 3, 'four')} color={P27} size={52}>3 votes</Chip>
      <Chip x={100} y={140} start={wf(scene, 3, 'four')} end={wf(scene, 3, 'five')} color={P27} size={52}>4 votes</Chip>
      <Chip x={100} y={140} start={wf(scene, 3, 'five')} end={V6} color={P27} size={52}>5 votes</Chip>
      <Chip x={100} y={140} start={V6} end={L(5)} color={P27} size={52}>6 to 11 votes</Chip>
      <Chip x={100} y={140} start={wf(scene, 5, 'eleven')} color={P27} size={52}>11 votes</Chip>
      <WStrip cy={CY} lo={22} hi={35} col={P27} band={[26.5, 27.5]} bandAt={-100} labAt={[-100, -100]} roundAt={-100} roundTxt="rounds to 27%" start={-100} pins={pins} />
      {/* verdict tags */}
      <Label x={S(25)} y={CY + 186} start={wf(scene, 0, 'too')} end={V2} size={52} color={RED}>too low</Label>
      <Label x={S(100 / 3)} y={CY + 186} start={wf(scene, 0, 'too', 1)} end={V2} size={52} color={RED}>too high</Label>
      <Label x={S(25)} y={CY + 186} start={wf(scene, 1, 'twenty-five')} end={L(2)} size={52} color={RED}>too low</Label>
      <Label x={S(200 / 7)} y={CY + 186} start={wf(scene, 1, 'twenty-nine')} end={L(2)} size={52} color={RED}>too high</Label>
      <Label x={S(500 / 19) - 70} y={CY + 186} start={wf(scene, 3, 'too', 1)} end={V6} size={52} color={RED}>too low</Label>
      <Label x={S(500 / 18) + 70} y={CY + 186} start={wf(scene, 3, 'too')} end={V6} size={52} color={RED}>too high</Label>
      {/* the tray: votes above, class size below */}
      <Label x={60} y={675} center={false} start={wf(scene, 2, 'fits')} size={48} color={MET}>votes</Label>
      <Chip x={60} y={742} start={wf(scene, 2, 'fits')} color={P27} soft size={48}>fits 27%</Chip>
      <Tray items={tray} x0={560} step={170} y={740} col={P27} />
      {/* 11 of 40 is exactly on the open dot */}
      <EqSplit x={1500} y={490} center end={L(6)} color={RED} parts={[[T`\dfrac{11}{40} = 27.5\%`, wf(scene, 5, 'exactly')], [T`\to 28\%`, wf(scene, 5, 'rounds')]]} />
      <Chip x={1500} y={580} center start={wf(scene, 6, 'eight')} color={OK} size={56}>8 sizes</Chip>
      <Label x={1450} y={490} start={wf(scene, 6, 'more')} size={52} color={RED}>more votes → bigger class</Label>
    </>
  );
};

// ---------- sieve ----------
const Sieve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const sizes = [11, 15, 22, 26, 30, 33, 37, 41];
  const crossAt: (number | undefined)[] = [
    wf(scene, 1, 'skips'), wf(scene, 2, 'forty'), wf(scene, 2, 'thirty-six'), wf(scene, 3, 'thirty-five'), wf(scene, 3, 'thirty-seven'), wf(scene, 4, 'skipped'), wf(scene, 4, 'thirty-five'), undefined,
  ];
  const tray: TI[] = sizes.map((n, i) => ({ n: String(n), at: wf(scene, 0, 'list') + i * 4, cross: crossAt[i] }));
  // each pair stays one more line, moved up above the new pair
  const J = (y: number, cls: number, av: number, ap: string, bv: number, bp: string, line: number, t0: number, a1: number, a2: number, b1: number, b2: number, sk: number) => (
    <JumpCard y={line === 2 || line === 3 ? y - 230 * ease(f, L(line + 1), 12) : y} cls={cls} tgt="34%" tcol={P34} av={av} ap={ap} bv={bv} bp={bp} t0={t0} a1={a1} a2={a2} b1={b1} b2={b2} sk={sk} end={line >= 3 ? INF : L(line + 2)} />
  );
  return (
    <>
      <Tray items={tray} x0={200} step={170} y={140} col={MET} />
      <Chip x={1500} y={140} start={wf(scene, 0, 'thirty-four')} color={P34} soft size={52}>target 34%</Chip>
      <Label x={100} y={235} center={false} start={wf(scene, 0, 'smallest')} size={48} color={MET}>smallest class first →</Label>
      {J(440, 11, 3, '27%', 4, '36%', 1, wf(scene, 1, 'eleven'), wf(scene, 1, 'three'), wf(scene, 1, 'twenty-seven'), wf(scene, 1, 'four'), wf(scene, 1, 'thirty-six'), wf(scene, 1, 'skips'))}
      {J(560, 15, 5, '33%', 6, '40%', 2, wf(scene, 2, 'fifteen'), wf(scene, 2, 'thirty-three'), wf(scene, 2, 'thirty-three', 0, 0, 6), wf(scene, 2, 'forty'), wf(scene, 2, 'forty', 0, 0, 6), wf(scene, 2, 'forty', 0, 0, 12))}
      {J(670, 22, 7, '32%', 8, '36%', 2, wf(scene, 2, 'twenty-two'), wf(scene, 2, 'thirty-two'), wf(scene, 2, 'thirty-two', 0, 0, 6), wf(scene, 2, 'thirty-six'), wf(scene, 2, 'thirty-six', 0, 0, 6), wf(scene, 2, 'thirty-six', 0, 0, 12))}
      {J(560, 26, 8, '31%', 9, '35%', 3, wf(scene, 3, 'twenty-six'), wf(scene, 3, 'thirty-one'), wf(scene, 3, 'thirty-one', 0, 0, 6), wf(scene, 3, 'thirty-five'), wf(scene, 3, 'thirty-five', 0, 0, 6), wf(scene, 3, 'thirty-five', 0, 0, 12))}
      {J(670, 30, 10, '33%', 11, '37%', 3, wf(scene, 3, 'thirty'), wf(scene, 3, 'thirty-three'), wf(scene, 3, 'thirty-three', 0, 0, 6), wf(scene, 3, 'thirty-seven'), wf(scene, 3, 'thirty-seven', 0, 0, 6), wf(scene, 3, 'thirty-seven', 0, 0, 12))}
      {J(560, 33, 11, '33%', 12, '36%', 4, wf(scene, 4, 'thirty-three'), wf(scene, 4, 'thirty-three', 1), wf(scene, 4, 'thirty-three', 1, 0, 6), wf(scene, 4, 'thirty-six'), wf(scene, 4, 'thirty-six', 0, 0, 6), wf(scene, 4, 'skipped'))}
      {J(670, 37, 12, '32%', 13, '35%', 4, wf(scene, 4, 'thirty-seven'), wf(scene, 4, 'thirty-two'), wf(scene, 4, 'thirty-two', 0, 0, 6), wf(scene, 4, 'thirty-five'), wf(scene, 4, 'thirty-five', 0, 0, 6), wf(scene, 4, 'thirty-five', 0, 0, 12))}
    </>
  );
};

// ---------- check ----------
const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cols = [
    { cx: 330, tex: T`\dfrac{11}{41} \to 27\%`, at: wf(scene, 0, 'forty-one'), tick: wf(scene, 0, 'forty-one', 0, 0, 10) },
    { cx: 960, tex: T`\dfrac{14}{41} \to 34\%`, at: wf(scene, 0, 'fourteen'), tick: wf(scene, 0, 'yes') },
    { cx: 1590, tex: T`\dfrac{16}{41} \to 39\%`, at: wf(scene, 1, 'sixteen'), tick: wf(scene, 1, 'yes') },
  ];
  const cells = [...Array(11).fill(0), ...Array(14).fill(1), ...Array(16).fill(2)] as number[];
  const cellAt = [wf(scene, 2, 'eleven'), wf(scene, 2, 'fourteen'), wf(scene, 2, 'sixteen')];
  const sumAt = [wf(scene, 2, 'eleven'), wf(scene, 2, 'plus'), wf(scene, 2, 'fourteen'), wf(scene, 2, 'plus', 1), wf(scene, 2, 'sixteen'), wf(scene, 2, 'forty-one')];
  const first = [0, 11, 25];
  const done = lineEnd(scene, 4);
  const CW = 40;
  const cx0 = (1920 - 41 * CW) / 2;
  return (
    <>
      {cols.map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: c.cx - 300, top: 135, width: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, opacity: ease(f, c.at - 12, 10) }}>
          <PinIcon size={64} color={PC[i]} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap' }}>
            <Tex tex={c.tex} size={64} color={C.ink} />
            <span style={{ fontSize: 70, fontWeight: 900, color: OK, opacity: ease(f, c.tick, 6), transform: `scale(${pop(f, c.tick)})` }}>✓</span>
          </div>
        </div>
      ))}
      <EqSplit x={960} y={400} center parts={[[T`11`, sumAt[0]], [T`+\,14`, sumAt[2]], [T`+\,16`, sumAt[4]], [T`= 41`, sumAt[5]]]} size={72} lastColor={OK} />
      {f >= cellAt[0] - 4 && (
        <div style={{ position: 'absolute', left: cx0, top: 530, display: 'flex' }}>
          {cells.map((g, i) => {
            const at0 = cellAt[g] + (i - first[g]) * 2;
            return <div key={i} style={{ width: CW, height: 74, boxSizing: 'border-box', border: '2px solid #fff', background: PC[g], opacity: ease(f, at0, 5) }} />;
          })}
          {[0, 1, 2].map((g) => (
            <div key={g} style={{ position: 'absolute', left: first[g] * CW, width: [11, 14, 16][g] * CW, top: 80, lineHeight: '60px', textAlign: 'center', color: PC[g], fontSize: 56, fontWeight: 900, opacity: ease(f, cellAt[g] + 20, 8) }}>{[11, 14, 16][g]}</div>
          ))}
        </div>
      )}
      <div style={{ position: 'absolute', left: 499, top: 710, opacity: ease(f, at(scene, 3), 10) }}>
        <ChoiceRow greenAt={wf(scene, 4, 'forty-one')} />
      </div>
      <Confetti x={1130} y={750} start={done - 20} seed={13} />
      <Chime start={done} />
    </>
  );
};

// ---------- solution 2: just over one third ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const AX = (v: number) => 260 + ((v - 31) / 6) * 1400;
  const lineAt = wf(scene, 0, 'faster');
  const R1 = wf(scene, 1, 'three');
  const R8 = wf(scene, 8, 'when', 1);
  const sizes = [29, 32, 35, 38, 41];
  const tAt = [L(4), wf(scene, 4, 'thirty-two'), wf(scene, 4, 'thirty-five'), wf(scene, 4, 'thirty-eight'), wf(scene, 4, 'forty-one')];
  const tray: TI[] = sizes.map((n, i) => ({
    n: String(n), at: tAt[i], cross: [wf(scene, 5, 'skipped'), wf(scene, 6, 'skipped'), wf(scene, 7, 'twenty-nine'), wf(scene, 7, 'twenty-nine'), undefined][i],
    green: i === 4 ? wf(scene, 7, 'hits') : undefined,
  }));
  const J = (y: number, cls: number, av: number, ap: string, bv: number, bp: string, t0: number, a1: number, a2: number, b1: number, b2: number, sk: number) => (
    <JumpCard y={y} cls={cls} tgt="27%" tcol={P27} av={av} ap={ap} bv={bv} bp={bp} t0={t0} a1={a1} a2={a2} b1={b1} b2={b2} sk={sk} end={R8} />
  );
  return (
    <>
      {/* L0: 34% sits just right of one third */}
      <Win from={lineAt} to={R1}>
        <div style={{ position: 'absolute', left: 260, top: 516, width: 1400, height: 8, borderRadius: 4, background: MET }} />
        {[31, 32, 33, 34, 35, 36, 37].map((v) => (
          <div key={v}>
            <div style={{ position: 'absolute', left: AX(v) - 2, top: 506, width: 4, height: 28, background: MET }} />
            <div style={{ position: 'absolute', left: AX(v) - 70, top: 548, width: 140, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MET }}>{v}%</div>
          </div>
        ))}
        <Win from={wf(scene, 0, 'just')}>
          <div style={{ position: 'absolute', left: AX(100 / 3) - 3, top: 450, width: 6, height: 70, background: VIO }} />
          <div style={{ position: 'absolute', left: AX(100 / 3) - 70, top: 255, width: 140, textAlign: 'center' }}><Tex tex={T`\dfrac{1}{3}`} size={72} color={VIO} /></div>
        </Win>
        <Win from={wf(scene, 0, 'thirty-four')}>
          <div style={{ position: 'absolute', left: AX(34) - 3, top: 450, width: 6, height: 70, background: P34 }} />
          <div style={{ position: 'absolute', left: AX(34) + 10, top: 380, fontSize: 72, fontWeight: 900, color: P34 }}>34%</div>
        </Win>
      </Win>
      <Label x={960} y={680} start={wf(scene, 0, 'just')} end={R1} size={56} weight={900} color={C.ink}>just a bit over one third</Label>
      {/* L1-L3: take away students from 3 × votes */}
      <Label x={100} y={260} center={false} start={wf(scene, 1, 'three')} end={L(5)} size={56} color={VIO}>3 × votes</Label>
      <EqSplit x={640} y={245} end={L(5)} parts={[[T`\to 33\%`, wf(scene, 1, 'thirty-three')]]} />
      <Label x={1000} y={260} center={false} start={wf(scene, 1, 'too')} end={L(5)} size={56} color={RED}>too low</Label>
      <Label x={100} y={440} center={false} start={wf(scene, 1, 'take')} end={L(5)} size={56} color={VIO}>3 × votes − 1</Label>
      <EqSplit x={640} y={408} end={L(5)} parts={[[T`\dfrac{9}{26} \to 35\%`, wf(scene, 3, 'nine')], [<Mk key="m" on={wf(scene, 3, 'rounds')} />, wf(scene, 3, 'rounds')]]} color={RED} />
      <EqSplit x={1140} y={408} end={L(5)} parts={[[T`\dfrac{10}{29} \to 34\%`, wf(scene, 3, 'ten')], [<Yes key="y" on={wf(scene, 3, 'thirty-four')} />, wf(scene, 3, 'thirty-four')]]} color={OK} />
      <Label x={100} y={632} center={false} start={wf(scene, 2, 'two')} end={L(5)} size={56} color={VIO}>3 × votes − 2</Label>
      <EqSplit x={640} y={597} end={L(5)} parts={[[T`\dfrac{14}{40} = 35\%`, wf(scene, 2, 'fourteen')]]} color={RED} />
      <Label x={1140} y={632} center={false} start={wf(scene, 2, 'too')} end={L(5)} size={56} color={RED}>too high</Label>
      <Label x={640} y={766} center={false} start={wf(scene, 2, 'too', 0, 0, 24)} end={L(5)} size={48} color={MET}>fewer votes: even higher</Label>
      {/* L4-L8: the 34% sizes, tested on 27% */}
      <Tray items={tray} x0={200} step={290} y={140} col={P34} />
      {[1, 2, 3, 4].map((i) => (
        <Label key={i} x={200 + (i - 0.5) * 290} y={146} start={tAt[i] - 8} size={56} weight={900} color={MET}>+3</Label>
      ))}
      <Chip x={1500} y={142} start={wf(scene, 4, 'each')} color={P34} soft size={48}>all fit 34%</Chip>
      {J(320, 29, 7, '24%', 8, '28%', wf(scene, 5, 'twenty-nine'), wf(scene, 5, 'twenty-four'), wf(scene, 5, 'twenty-four', 0, 0, 6), wf(scene, 5, 'twenty-eight'), wf(scene, 5, 'twenty-eight', 0, 0, 6), wf(scene, 5, 'skipped'))}
      {J(424, 32, 8, '25%', 9, '28%', wf(scene, 6, 'thirty-two'), wf(scene, 6, 'twenty-five'), wf(scene, 6, 'twenty-five', 0, 0, 6), wf(scene, 6, 'twenty-eight'), wf(scene, 6, 'twenty-eight', 0, 0, 6), wf(scene, 6, 'skipped'))}
      {J(528, 35, 9, '26%', 10, '29%', wf(scene, 7, 'thirty-five'), wf(scene, 7, 'twenty-six'), wf(scene, 7, 'twenty-six', 0, 0, 6), wf(scene, 7, 'twenty-nine'), wf(scene, 7, 'twenty-nine', 0, 0, 6), wf(scene, 7, 'twenty-nine', 0, 0, 24))}
      {J(632, 38, 10, '26%', 11, '29%', wf(scene, 7, 'thirty-eight'), wf(scene, 7, 'twenty-six'), wf(scene, 7, 'twenty-six', 0, 0, 6), wf(scene, 7, 'twenty-nine'), wf(scene, 7, 'twenty-nine', 0, 0, 6), wf(scene, 7, 'twenty-nine', 0, 0, 24))}
      <JumpCard y={736} cls={41} tgt="27%" tcol={P27} av={11} ap="27%" bv={0} bp="" hit t0={wf(scene, 7, 'forty-one')} a1={wf(scene, 7, 'hits')} a2={wf(scene, 7, 'hits', 0, 0, 6)} b1={0} b2={0} sk={wf(scene, 7, 'hits', 0, 0, 14)} end={R8} />
      {/* L8: when to use it */}
      <Win from={R8}>
        <div style={{ position: 'absolute', left: 960, top: 340, transform: 'translateX(-50%)', width: 1500, background: C.card, border: `6px solid ${VIO}`, borderRadius: 32, padding: '28px 48px', textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          <div style={{ fontSize: 64, fontWeight: 900, color: VIO }}>A share next to an easy fraction</div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 90, marginTop: 20, opacity: ease(f, wf(scene, 8, 'easy'), 12) }}>
            <Tex tex={T`34\% > \dfrac{1}{3}`} size={72} color={C.ink} />
            <Tex tex={T`27\% > \dfrac{1}{4}`} size={72} color={C.ink} />
          </div>
        </div>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const cardY = 170;
  const cards = [
    { x: 100, letter: 'A', val: '11', start: L(0), head: wf(scene, 0, 'eleven'), marks: [wf(scene, 0, 'twenty-seven'), undefined, undefined], tag: 'stopped after one share', tagAt: wf(scene, 0, 'only') },
    { x: 700, letter: 'B', val: '33', start: L(1), head: wf(scene, 1, 'thirty-three'), marks: [wf(scene, 1, 'twenty-seven'), -1, wf(scene, 1, 'thirty-nine')], tag: 'fails on 34%', tagAt: wf(scene, 1, 'skips') },
    { x: 1300, letter: 'C', val: '38', start: L(2), head: wf(scene, 2, 'thirty-eight'), marks: [-1, wf(scene, 2, 'thirty-four'), wf(scene, 2, 'thirty-nine')], tag: 'fails on 27%', tagAt: wf(scene, 2, 'skips') },
  ];
  // -1 = a cross at the card's tag time
  const E = wf(scene, 3, 'one hundred');
  return (
    <>
      {cards.map((c, ci) => (
        <div key={ci}>
          <Card x={c.x} y={cardY} w={520} h={620} start={c.start} end={E} />
          <Label x={c.x + 40} y={cardY + 24} center={false} start={c.head} end={E} size={64} weight={900} color={RED}>{c.letter}<span style={{ color: C.ink, marginLeft: 22 }}>{c.val}</span></Label>
          {MAIN.map((p, k) => (
            <Win key={k} from={c.start + 6} to={E}>
              <div style={{ position: 'absolute', left: c.x + 50, top: cardY + 125 + k * 100, height: 100, display: 'flex', alignItems: 'center', gap: 14, fontSize: 60, fontWeight: 900, color: c.marks[k] === undefined ? MET : PC[k], whiteSpace: 'nowrap' }}>
                {p}%
                {c.marks[k] !== undefined && c.marks[k] !== -1 && <Yes on={c.marks[k] as number} />}
                {c.marks[k] === -1 && <Mk on={c.tagAt} />}
              </div>
            </Win>
          ))}
          <Label x={c.x + 40} y={cardY + 460} center={false} w={440} start={c.tagAt} end={E} size={52} weight={900} color={RED}>{c.tag}</Label>
        </div>
      ))}
      {/* E */}
      <Card x={100} y={cardY} w={1720} h={620} start={E} />
      <Label x={140} y={cardY + 24} center={false} start={wf(scene, 3, 'one hundred')} size={64} weight={900} color={RED}>E<span style={{ color: C.ink, marginLeft: 22 }}>100</span></Label>
      <Label x={150} y={cardY + 130} center={false} start={wf(scene, 3, 'counted')} size={60} weight={800}>1 student per percent</Label>
      <EqSplit x={150} y={cardY + 250} parts={[[T`27`, wf(scene, 3, 'counted')], [T`+\,34`, wf(scene, 3, 'counted', 0, 0, 10)], [T`+\,39`, wf(scene, 3, 'counted', 0, 0, 20)], [T`= 100`, wf(scene, 3, 'every')]]} />
      {[0, 1, 2].map((k) => (
        <div key={k} style={{ position: 'absolute', left: 150 + k * 300, top: cardY + 380, display: 'flex', alignItems: 'center', gap: 10, fontSize: 60, fontWeight: 900, color: PC[k], opacity: ease(f, wf(scene, 4, 'work', 0, 0, k * 8), 8) }}>
          {MAIN[k]}%
          <Yes on={wf(scene, 4, 'work', 0, 0, k * 8)} />
        </div>
      ))}
      <Label x={150} y={cardY + 500} center={false} start={wf(scene, 4, 'but')} size={56} weight={900} color={RED}>fits, but not the smallest</Label>
    </>
  );
};

// ---------- variant ----------
const Prog: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, a, 10) }}>{children}</span>;
};
const VCard: React.FC<{ w: number; y: number; a1: number; a2: number; a3: number }> = ({ w, y, a1, a2, a3 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, Math.min(a1, 0), 8) }}>
      <Prog at={a1}>Another class voted for a class pet, and each student voted exactly once. </Prog>
      <Prog at={a2}>Rounded, 18% chose a hamster, 29% a turtle and 53% a fish. </Prog>
      <Prog at={a3}>What is the smallest possible number of students?</Prog>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1800} y={140} a1={0} a2={scene.lines[1].from} a3={scene.lines[2].from} />
    <Bar x={360} y={500} w={1200} h={90} vals={VAR} names={VNAMES} fs={56} start={wf(scene, 1, 'eighteen')} />
    <Chip x={960} y={680} center start={scene.lines[2].from + 4} color={VIO} size={56}>Smallest possible number of students?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1180} y={130} a1={0} a2={0} a3={0} />
    <Bar x={60} y={560} w={1140} h={90} vals={VAR} names={VNAMES} fs={52} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => scene.lines[i].from;
  const CY = 470;
  const V2 = wf(scene, 1, 'eleven'); // the misses stay until the next pin lands
  const S = (v: number) => pxs(v, 15, 22);
  const pins: PinDef[] = [
    { v: 20, frac: T`\dfrac{1}{5}`, lab: '20%', at: wf(scene, 0, 'five'), ok: false, ghost: V2 },
    { v: 100 / 6, frac: T`\dfrac{1}{6}`, lab: '→ 17%', at: wf(scene, 0, 'six'), ok: false, ghost: V2 },
    { v: 200 / 11, frac: T`\dfrac{2}{11}`, lab: '→ 18%', at: wf(scene, 1, 'eleven'), ok: true, ghost: L(3), ring: true },
    { v: 300 / 16, frac: T`\dfrac{3}{16}`, lab: '→ 19%', at: wf(scene, 3, 'sixteen'), ok: false, ghost: L(4), dx: 60 },
    { v: 300 / 17, frac: T`\dfrac{3}{17}`, lab: '→ 18%', at: wf(scene, 3, 'seventeen'), ok: true, ghost: L(4), ring: true, dx: -60 },
  ];
  const end = lineEnd(scene, 7);
  const f = useCurrentFrame();
  const sAt = wf(scene, 7, 'seventeen');
  return (
    <>
      <Chip x={100} y={140} start={wf(scene, 0, 'one')} end={V2} color={P27} size={52}>1 vote</Chip>
      <Chip x={100} y={140} start={V2} end={L(3)} color={P27} size={52}>2 votes</Chip>
      <Chip x={100} y={140} start={L(3)} end={L(4)} color={P27} size={52}>3 votes</Chip>
      <WStrip cy={CY} lo={15} hi={22} col={P27} band={[17.5, 18.5]} bandAt={wf(scene, 0, 'hamster')} labAt={[wf(scene, 0, 'hamster'), wf(scene, 0, 'hamster')]} roundAt={wf(scene, 0, 'start')} roundTxt="rounds to 18%" pins={pins} end={L(4)} />
      <Label x={S(20)} y={CY + 190} start={wf(scene, 0, 'both')} end={V2} size={52} color={RED}>miss</Label>
      <Label x={S(100 / 6)} y={CY + 190} start={wf(scene, 0, 'both')} end={V2} size={52} color={RED}>miss</Label>
      <JumpCard y={700} cls={11} tgt="29%" tcol={P34} av={3} ap="27%" bv={4} bp="36%" t0={wf(scene, 2, 'turtle')} a1={wf(scene, 2, 'three')} a2={wf(scene, 2, 'twenty-seven')} b1={wf(scene, 2, 'four')} b2={wf(scene, 2, 'thirty-six')} sk={wf(scene, 2, 'skipped')} end={wf(scene, 3, 'sixteen')} />
      {VNAMES.map((n, k) => (
        <Label key={n} x={[100, 720, 1340][k]} y={150} center={false} start={[L(4), wf(scene, 4, 'turtle'), wf(scene, 4, 'fish')][k]} size={52} weight={900} color={PC[k]}>{n}</Label>
      ))}
      <EqSplit x={100} y={230} parts={[[T`\dfrac{3}{17} \to 18\%`, L(4)], [<Yes key="c" on={L(4)} />, L(4)]]} />
      <EqSplit x={720} y={230} end={INF} parts={[[T`\dfrac{5}{17} \to 29\%`, wf(scene, 4, 'five')], [<Yes key="c" on={wf(scene, 4, 'twenty-nine')} />, wf(scene, 4, 'twenty-nine')]]} />
      <EqSplit x={1340} y={230} end={INF} parts={[[T`\dfrac{9}{17} \to 53\%`, wf(scene, 4, 'nine')], [<Yes key="c" on={wf(scene, 4, 'fifty-three')} />, wf(scene, 4, 'fifty-three')]]} />
      <EqSplit x={960} y={450} center end={INF} parts={[[T`3`, wf(scene, 5, 'three')], [T`+\,5`, wf(scene, 5, 'five')], [T`+\,9`, wf(scene, 5, 'makes', 0, 0, -20)], [T`= 17`, wf(scene, 5, 'seventeen')]]} size={72} lastColor={OK} />
      {f >= sAt && <Confetti x={960} y={720} start={sAt} seed={7} />}
      <Chime start={end} />
      <Win from={sAt}>
        <div style={{ position: 'absolute', left: 960, top: 640, transform: `translateX(-50%) scale(${pop(f, sAt)})`, width: 520, height: 150, borderRadius: 75, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)', textAlign: 'center', lineHeight: 1.1 }}>
          17 students
        </div>
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const wa = wf(scene, 0, 'window');
  const rows = [300, 430, 560];
  return (
    <>
      <Label x={960} y={160} start={wf(scene, 0, 'every')} end={at(scene, 1)} size={72} weight={900}>Every rounded percent hides a <span style={{ color: VIO }}>WINDOW</span></Label>
      {rows.map((y, k) => (
        <Win key={k} from={wa + k * 10} to={at(scene, 1)}>
          <div style={{ position: 'absolute', left: 100, top: y - 28, fontSize: 56, fontWeight: 900, color: PC[k] }}>{MAIN[k]}%</div>
          <div style={{ position: 'absolute', left: 360, top: y + 24, width: 1200, height: 8, borderRadius: 4, background: MET }} />
          <div style={{ position: 'absolute', left: 840, top: y, width: 160 * ease(f, wa + k * 10, 20), height: 56, background: `${PC[k]}55`, borderTop: `5px solid ${PC[k]}`, borderBottom: `5px solid ${PC[k]}`, boxSizing: 'border-box' }} />
        </Win>
      ))}
      <Win from={wf(scene, 0, 'class')} to={at(scene, 1)}>
        <div style={{ position: 'absolute', left: 917, top: 270, width: 6, height: 380, background: VIO }} />
        <div style={{ position: 'absolute', left: 920 - 14, top: 650, width: 28, height: 28, borderRadius: '50%', background: VIO }} />
      </Win>
      <Label x={960} y={720} start={wf(scene, 0, 'all')} end={at(scene, 1)} size={64} weight={900} color={VIO}>one class must fit ALL the windows</Label>
      <SignOff start={at(scene, 1, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  window: Window,
  table: Table,
  sieve: Sieve,
  check: Check,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the percent bar with a "rounded" stamp. No class size, no choices, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Guess the', <span key="u" style={{ color: RED }}>Class!</span>]}>
    <div style={{ position: 'relative', width: 640, height: 520 }}>
      <Bar x={10} y={230} w={620} h={150} vals={MAIN} iconSize={120} fs={60} start={-30} />
      <div style={{ position: 'absolute', left: 250, top: 410, transform: 'rotate(-6deg)', border: `8px solid ${RED}`, color: RED, borderRadius: 18, padding: '2px 26px', fontSize: 64, fontWeight: 900, background: '#fff' }}>ROUNDED</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
