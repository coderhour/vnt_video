import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, mulberry32, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-power-plus-one-prime';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const V = C.violet;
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

// ---------- remainder-cycle strip ----------
const X0 = 200, PITCH = 130, BW = 110;
const bx = (i: number) => X0 + i * PITCH;
type Hi = { i: number; row: 0 | 1; color: string; at: number; to?: number };

const Strip: React.FC<{
  y: number; base?: number; rem: (number | string)[]; t: number[]; ghostFrom?: number;
  alt?: Record<number, { txt: string; until: number }>;
  plus?: (number | null)[]; pt?: number[]; chip: string; hi?: Hi[]; end?: number;
}> = ({ y, base = 2, rem, t, ghostFrom = 99, alt = {}, plus, pt = [], chip, hi = [], end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const fade = 1 - ease(f, end - 7, 7);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: fade }}>
      <Chip x={30} y={y + 80} start={t[0]} color={V} size={44}>{chip}</Chip>
      {plus && <Chip x={50} y={y + 220} start={pt.find((p) => p !== undefined) ?? 0} color={OK} size={44}>+1</Chip>}
      {rem.map((r, i) => {
        const ghost = i >= ghostFrom;
        const a = ease(f, t[i], 8) * (ghost ? 0.42 : 1);
        const al = alt[i];
        const shown = al && f < al.until ? al.txt : r;
        const hs = hi.filter((h) => h.i === i && h.row === 0 && f >= h.at && (h.to === undefined || f < h.to));
        const hc = hs[0]?.color;
        return (
          <div key={'r' + i}>
            <div style={{ position: 'absolute', left: bx(i), top: y, width: BW, textAlign: 'center', opacity: a, whiteSpace: 'nowrap' }}>
              <Tex tex={`${base}^{${i + 1}}`} size={48} color={ghost ? GREY : C.ink} />
            </div>
            <div style={{ position: 'absolute', left: bx(i), top: y + 60, width: BW, height: BW, boxSizing: 'border-box', borderRadius: 24, background: '#fff',
              border: `6px ${ghost ? 'dashed' : 'solid'} ${hc ?? (al && f < al.until ? AMB : C.line)}`, boxShadow: hc ? `0 0 0 6px ${hc}55` : '0 6px 20px rgba(30,40,80,0.08)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: al && f < al.until ? AMB : ghost ? GREY : C.ink,
              opacity: a, transform: `scale(${0.85 + 0.15 * ease(f, t[i], 8)})` }}>{shown}</div>
          </div>
        );
      })}
      {plus && plus.map((p, i) => {
        if (p === null || pt[i] === undefined) return null;
        const ghost = i >= ghostFrom;
        const a = ease(f, pt[i], 8) * (ghost ? 0.42 : 1);
        const hs = hi.filter((h) => h.i === i && h.row === 1 && f >= h.at && (h.to === undefined || f < h.to));
        const hc = hs[0]?.color;
        const zero = p === 0;
        return (
          <div key={'p' + i} style={{ position: 'absolute', left: bx(i), top: y + 200, width: BW, height: BW, boxSizing: 'border-box', borderRadius: 24,
            background: hc === RED ? '#fdecec' : zero ? OK : '#fff', border: `6px ${ghost ? 'dashed' : 'solid'} ${hc ?? (zero ? OK : C.line)}`,
            boxShadow: hc ? `0 0 0 6px ${hc}55` : '0 6px 20px rgba(30,40,80,0.08)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: zero ? '#fff' : hc === RED ? RED : ghost ? GREY : C.ink,
            opacity: a, transform: `scale(${0.85 + 0.15 * ease(f, pt[i], 8)})` }}>{p}</div>
        );
      })}
    </div>
  );
};

const Bracket: React.FC<{ y: number; i0: number; i1: number; label: string; start: number; end?: number }> = ({ y, i0, i1, label, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x0 = bx(i0), x1 = bx(i1) + BW;
  const p = ease(f, start, 14);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: p * (1 - ease(f, end - 7, 7)) }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d={`M${x0} ${y - 18} L${x0} ${y} L${x1} ${y} L${x1} ${y - 18}`} fill="none" stroke={V} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ position: 'absolute', left: (x0 + x1) / 2, top: y + 8, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 46, fontWeight: 900, color: V }}>{label} ↻</div>
    </div>
  );
};

const Pin: React.FC<{ i: number; y: number; start: number; end?: number; label?: string }> = ({ i, y, start, end = INF, label = '2025' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const dy = (1 - pop(f, start)) * -40;
  return (
    <div style={{ position: 'absolute', left: bx(i) + BW / 2, top: y + dy, transform: 'translateX(-50%)', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ background: V, color: '#fff', borderRadius: 16, padding: '2px 22px', fontSize: 44, fontWeight: 900 }}>{label}</div>
      <div style={{ width: 0, height: 0, borderLeft: '16px solid transparent', borderRight: '16px solid transparent', borderTop: `20px solid ${V}` }} />
    </div>
  );
};

// ---------- the prime test line ----------
type PMark = { p: number; at: number; bad?: boolean };
const PrimeLine: React.FC<{ x: number; y: number; start: number; marks?: PMark[]; cursor?: [number, number][]; more?: boolean; size?: number; end?: number }> = ({ x, y, start, marks = [], cursor, more = false, size = 100, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const P = [5, 7, 11];
  const pitch = size + 70;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {P.map((p, i) => {
        const m = marks.find((q) => q.p === p && f >= q.at);
        const col = m ? (m.bad ? RED : OK) : V;
        const cur = cursor?.some(([idx, a], k) => idx === i && f >= a && (cursor[k + 1] === undefined || f < cursor[k + 1][1]));
        return (
          <div key={p}>
            <div style={{ position: 'absolute', left: x + i * pitch, top: y, width: size, height: size * 0.9, boxSizing: 'border-box', borderRadius: 22, background: m ? col + '1f' : '#fff',
              border: `6px solid ${col}`, boxShadow: cur ? `0 0 0 8px ${V}55` : '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.55, fontWeight: 900, color: m ? col : C.ink }}>{p}</div>
            {i < 2 && <div style={{ position: 'absolute', left: x + i * pitch + size + 8, top: y + size * 0.2, fontSize: 48, fontWeight: 900, color: C.muted }}>→</div>}
            {m && <Tick x={x + i * pitch + size - 30} y={y - 26} start={m.at} size={52} bad={m.bad} />}
            {cur && <div style={{ position: 'absolute', left: x + i * pitch + size / 2 - 16, top: y - 34, width: 0, height: 0, borderLeft: '16px solid transparent', borderRight: '16px solid transparent', borderTop: `22px solid ${V}` }} />}
          </div>
        );
      })}
      {more && <div style={{ position: 'absolute', left: x + 3 * pitch - 40, top: y + 4, fontSize: 56, fontWeight: 900, color: C.muted }}>…</div>}
    </div>
  );
};

// ---------- choices ----------
const CH = ['5', '7', '11', '19', '331'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; okIdx?: number; okAt?: number; badAt?: Record<number, number>; size?: number }> = ({ x, y, start, okIdx, okAt = INF, badAt = {}, size = 56 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        const ok = okIdx === i && f >= okAt;
        const bad = badAt[i] !== undefined && f >= badAt[i];
        return (
          <div key={c} style={{ ...fadeUp(f, start(i), 10), background: ok ? OK : bad ? '#fdecec' : '#fff', color: ok ? '#fff' : bad ? RED : C.ink, border: `5px solid ${ok ? OK : bad ? RED : C.line}`, borderRadius: 20,
            padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ color: ok ? '#fff' : C.muted, fontSize: size * 0.6 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size?: number; l0?: number; l1?: number; start?: number }> = ({ x, y, w, size = 60, l0 = INF, l1 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  const h0 = ease(f, l0, 12), h1 = ease(f, l1, 12);
  const hl = (h: number): React.CSSProperties => ({ background: `rgba(245,159,10,${0.3 * h})`, borderRadius: 12, padding: '0 8px' });
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${V}`, borderRadius: 34, padding: '24px 34px', lineHeight: 1.45, fontSize: size, fontWeight: 800, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', ...fadeUp(f, start) }}>
      What is the <span style={hl(h1)}>smallest prime factor</span> of <span style={hl(h0)}><Tex tex={T`2^{2025}+1`} size={size + 6} /></span> that is <span style={hl(h1)}>greater than 3</span>?
    </div>
  );
};


// ---------- intro ----------
const DIG = (2n ** 2025n + 1n).toString();
const Calc: React.FC<{ x: number; y: number; s?: number; strikeAt?: number; shakeAt?: number }> = ({ x, y, s = 1, strikeAt = INF, shakeAt = INF }) => {
  const f = useCurrentFrame();
  const sk = f >= shakeAt && f < strikeAt ? Math.sin((f - shakeAt) * 1.6) * 8 : 0;
  const sp = ease(f, strikeAt, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 220 * s, height: 300 * s, transform: `rotate(${sk}deg)` }}>
      <svg width={220 * s} height={300 * s} viewBox="0 0 220 300">
        <rect x={6} y={6} width={208} height={288} rx={30} fill="#fff" stroke={C.muted} strokeWidth={10} />
        <rect x={30} y={30} width={160} height={62} rx={12} fill="#e6ebf3" />
        <text x={176} y={78} fontSize={44} fontWeight={900} textAnchor="end" fill={C.ink}>ERR</text>
        {[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => <rect key={r * 3 + c} x={30 + c * 54} y={116 + r * 42} width={44} height={32} rx={9} fill={c === 2 && r === 3 ? V : '#cfd6e4'} />))}
        <line x1={14} y1={286} x2={14 + 192 * sp} y2={286 - 272 * sp} stroke={RED} strokeWidth={18} strokeLinecap="round" opacity={sp > 0 ? 1 : 0} />
      </svg>
    </div>
  );
};

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const cnt = Math.round(610 * ease(f, 8, 70));
  const rib = ease(f, 8, 70);
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 200, whiteSpace: 'nowrap' }}><Tex tex={T`2^{2025}+1`} size={170} /></div>
      <Win from={0} to={L1}>
        <div style={{ position: 'absolute', left: 60, top: 520, width: 1800, height: 190, overflow: 'hidden', fontFamily: 'monospace', fontSize: 54, lineHeight: '64px', color: V, opacity: 0.22, wordBreak: 'break-all' }}>
          <div style={{ width: `${rib * 100}%`, overflow: 'hidden', height: 190, whiteSpace: 'nowrap' }}>
            {[0, 1, 2].map((r) => <div key={r}>{DIG.slice(r * 70, r * 70 + 70)}</div>)}
          </div>
        </div>
        <Label x={80} y={730} start={8} size={90} weight={900} color={V}>{cnt} digits</Label>
        <Calc x={1450} y={110} shakeAt={20} strikeAt={at(scene, 0, 0.62)} s={1.1} />
        <Label x={1560} y={445} start={at(scene, 0, 0.62)} size={52} weight={900} color={RED} center>No calculator</Label>
      </Win>
      <Win from={L1}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 120 + i * 190, top: 560 + (1 - ease(f, L1 + 4 + i * 6, 12)) * 60, width: 160, height: 150, boxSizing: 'border-box', borderRadius: 26, border: `6px dashed ${V}`, background: V + '14',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color: V, opacity: ease(f, L1 + 4 + i * 6, 10) }}>?</div>
        ))}
        <Label x={1380} y={590} start={L1 + 30} size={56} weight={800} color={C.muted} center>small prime factors</Label>
      </Win>
    </>
  );
};

// ---------- question ----------
const QuestionScene: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard x={110} y={150} w={1700} size={64} l0={L(0, 0.55)} l1={L(1)} />
      <ChoiceRow x={200} y={420} start={(i) => L(2) + 22 + i * 38} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 150, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}><Tex tex={T`2^{2025}+1`} size={96} /></div>
      <Win from={0} to={L(1)}>
        <Chip x={960} y={330} start={L(0) + 10} color={C.muted} soft center size={56}>3 divides it ✓</Chip>
        <div style={{ position: 'absolute', left: 960, top: 470, transform: `translateX(-50%) scale(${pop(f, L(0) + 50)})`, display: 'flex', alignItems: 'center', gap: 30 }}>
          <div style={{ width: 120, height: 108, borderRadius: 22, border: `6px solid ${GREY}`, background: '#eef0f5', color: GREY, fontSize: 70, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
            3<svg style={{ position: 'absolute', left: 0, top: 0 }} width={108} height={96} viewBox="0 0 108 96"><path d="M10 80 L98 12" stroke={RED} strokeWidth={9} strokeLinecap="round" /></svg>
          </div>
          <div style={{ fontSize: 60, fontWeight: 900, color: C.muted }}>skipped</div>
        </div>
      </Win>
      <Win from={L(1)}>
        <Label x={960} y={290} start={L(1) + 6} size={52} weight={900} color={V} center>test in order, first one that divides wins</Label>
        <PrimeLine x={330} y={420} start={L(1) + 8} cursor={[[0, L(1, 0.3)], [1, L(1, 0.5)], [2, L(1, 0.68)], [0, L(1, 0.9)]]} size={150} />
        <div style={{ position: 'absolute', left: 940, top: 436, fontSize: 56, fontWeight: 900, color: C.muted, opacity: ease(f, L(1) + 30, 10) }}>…</div>
        <div style={{ position: 'absolute', left: 1040, top: 436, display: 'flex', gap: 24 }}>
          {['19', '331'].map((p) => <div key={p} style={{ minWidth: 150, height: 135, boxSizing: 'border-box', padding: '0 20px', borderRadius: 22, border: `6px solid ${GREY}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, color: GREY }}>{p}</div>)}
        </div>
      </Win>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1230} size={52} />
    <ChoiceRow x={60} y={560} start={() => 0} size={48} />
  </>
);

// ---------- solution 1: 5 ----------
const Y = 200; // strip top
const KY = 690; // equation row under the strip
const BRY = 585; // bracket y
const Sol1Five: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const t = [L(1, 0.5), L(1, 0.6), L(1, 0.7), L(1, 0.78), L(1, 0.9), L(1, 0.9), L(1, 0.9), L(1, 0.9)];
  const pt = [L(2, 0.4), L(2, 0.55), L(2, 0.68), L(2, 0.82), L(2, 0.92), L(2, 0.92), L(2, 0.92), L(2, 0.92)];
  const steps: [number, string][] = [[1, '×2'], [2, '8 → 3'], [3, '6 → 1'], [4, '2']];
  const f = useCurrentFrame();
  return (
    <>
      <Win from={0} to={L(1)}>
        <div style={{ position: 'absolute', left: 960, top: 260, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}><Tex tex={T`2^{2025}+1`} size={130} /></div>
        <Chip x={960} y={500} start={L(0, 0.45)} color={AMB} soft center size={56}>only the remainder matters</Chip>
      </Win>
      <Eq x={1300} y={128} start={L(1)} tex={T`2^{2025}+1`} size={56} color={C.muted} />
      <Strip y={Y} rem={[2, 4, 3, 1, 2, 4, 3, 1]} t={t} ghostFrom={4} chip="÷ 5" plus={[3, 0, 4, 2, 3, 0, 4, 2]} pt={pt}
        hi={[{ i: 1, row: 1, color: AMB, at: L(3, 0.35), to: L(4) }, { i: 5, row: 1, color: AMB, at: L(3, 0.55), to: L(4) }, { i: 0, row: 0, color: V, at: L(4, 0.5) }, { i: 0, row: 1, color: RED, at: L(5, 0.2) }]} />
      <Label x={1300} y={Y + 70} start={L(1, 0.3)} size={44} weight={800} color={C.muted} w={560}>remainder of 2ⁿ on ÷ 5</Label>
      <Label x={1300} y={Y + 210} start={L(2, 0.3)} size={44} weight={800} color={C.muted} w={560}>remainder of 2ⁿ + 1</Label>
      {steps.map(([i, s]) => f >= L(1, 0.5 + 0.1 * i) && f < L(2) ? (
        <Label key={i} x={bx(i) + BW / 2} y={Y + 176} start={L(1, 0.5 + 0.1 * i)} end={L(2)} size={34} weight={800} color={AMB} center>{s}</Label>
      ) : null)}
      <Bracket y={BRY} i0={0} i1={3} label="cycle of 4" start={L(1, 0.92)} />
      <Bracket y={BRY} i0={4} i1={7} label="cycle of 4" start={L(1, 0.97)} />
      <Chip x={bx(1) + BW / 2} y={Y + 316} start={L(3, 0.4)} end={L(4)} color={AMB} size={40} center>2, 6, 10, …</Chip>
      <Chip x={bx(5) + BW / 2} y={Y + 316} start={L(3, 0.55)} end={L(4)} color={AMB} size={40} center>spot 2</Chip>
      <Eq x={X0} y={KY} start={L(4)} tex={T`2025 = 4 \times 506 + 1`} size={64} />
      <Pin i={0} y={Y - 74} start={L(4, 0.55)} />
      <Chip x={X0 + 660} y={KY + 6} start={L(5, 0.2)} color={RED} size={46}>leaves 3, not 0</Chip>
      <PrimeLine x={1420} y={690} start={L(5, 0)} marks={[{ p: 5, at: L(5, 0.55), bad: true }]} />
    </>
  );
};

// ---------- solution 1: 7 ----------
const Sol1Seven: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const t = [L(0, 0.3), L(0, 0.42), L(0, 0.55), L(0, 0.85), L(0, 0.88), L(0, 0.91)];
  const pt = [L(1, 0.3), L(1, 0.45), L(1, 0.6), L(1, 0.7), L(1, 0.72), L(1, 0.74)];
  const f = useCurrentFrame();
  const sw = ease(f, L(1, 0.8), 24);
  return (
    <>
      <Eq x={1300} y={128} start={0} tex={T`2^{2025}+1`} size={56} color={C.muted} />
      <Strip y={Y} rem={[2, 4, 1, 2, 4, 1]} t={t} ghostFrom={3} alt={{ 2: { txt: '8', until: L(0, 0.68) } }} chip="÷ 7" plus={[3, 5, 2, 3, 5, 2]} pt={pt} />
      <Chip x={bx(2) + BW / 2} y={Y + 176} start={L(0, 0.68)} end={L(1)} color={AMB} size={36} center>8 = 7 + 1</Chip>
      <Bracket y={BRY} i0={0} i1={2} label="cycle of 3" start={L(0, 0.8)} />
      <div style={{ position: 'absolute', left: bx(0) - 10, top: Y + 190, width: (bx(5) + BW - bx(0) + 20) * sw, height: 130, borderRadius: 30, background: 'rgba(239,67,67,0.14)', border: sw > 0 ? `5px solid ${RED}` : 'none', boxSizing: 'border-box' }} />
      <Chip x={bx(5) + BW + 50} y={Y + 218} start={L(1, 0.85)} color={RED} size={44}>no 0 anywhere</Chip>
      <PrimeLine x={1420} y={690} start={0} marks={[{ p: 5, at: 0, bad: true }, { p: 7, at: L(2, 0.6), bad: true }]} />
      <Chip x={1557} y={560} start={L(2, 0.6)} color={RED} size={40}>never</Chip>
    </>
  );
};

// ---------- solution 1: 11 ----------
const Sol1Eleven: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const REM = [2, 4, 8, 5, 10, 9, 7, 3, 6, 1];
  const t = [L(0, 0.2), L(0, 0.32), L(0, 0.44), L(0, 0.58), L(1, 0.62), ...[0, 1, 2, 3, 4].map((k) => L(3, 0.08 + 0.13 * k))];
  const ansAt = L(5) + scene.lines[5].frames - 6;
  return (
    <>
      <Eq x={1300} y={128} start={0} tex={T`2^{2025}+1`} size={56} color={C.muted} />
      <Strip y={Y} rem={REM} t={t} alt={{ 3: { txt: '16', until: L(0, 0.8) } }} chip="÷ 11"
        plus={[null, null, null, null, 0, null, null, null, null, null]} pt={[0, 0, 0, 0, L(2, 0.6)]}
        hi={[{ i: 4, row: 0, color: V, at: L(4, 0.55) }]} />
      <Chip x={bx(3) + BW / 2} y={Y + 176} start={L(0, 0.72)} end={L(1)} color={AMB} size={36} center>16 = 11 + 5</Chip>
      <Chip x={bx(4) + BW / 2} y={Y + 176} start={L(1, 0.55)} end={L(2)} color={AMB} size={36} center>5 × 2 = 10</Chip>
      <Eq x={bx(4) + BW / 2} y={Y + 318} start={L(2, 0.25)} tex={T`10 + 1 = 11 \to 0`} size={48} center color={'#14803a'} />
      <Bracket y={BRY + 40} i0={0} i1={9} label="cycle of 10" start={L(3, 0.85)} />
      <Eq x={X0} y={690} start={L(4)} tex={T`2025 = 10 \times 202 + 5`} size={64} />
      <Pin i={4} y={Y - 74} start={L(4, 0.55)} />
      <ChoiceRow x={200} y={768} start={(i) => L(4, 0.3) + i * 6} okIdx={2} okAt={ansAt} size={38} />
      <PrimeLine x={1420} y={700} start={0} marks={[{ p: 5, at: 0, bad: true }, { p: 7, at: 0, bad: true }, { p: 11, at: L(5, 0.35) }]} />
      <Answer x={1690} y={400} value="11" start={ansAt} chime={CHIME} />
      <Confetti x={1690} y={400} start={ansAt} seed={11} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const NL = (n: number) => 380 + (n - 29) * 300; // number line x
  return (
    <>
      <Win from={0} to={L(2)}>
        <Eq x={960} y={170} start={L(0, 0.3)} tex={T`2025 = 5 \times 405`} size={80} center />
        <Eq x={960} y={310} start={L(1, 0.1)} tex={T`2^{2025} = (2^{5})^{405} = 32^{405}`} size={72} center />
        {[0, 1, 2].map((i) => <Chip key={i} x={420 + i * 220} y={470} start={L(1, 0.5) + i * 12} color={V} soft size={64}>32</Chip>)}
        <Label x={1090} y={470} start={L(1, 0.6)} size={64} weight={900} color={V}>× … ×</Label>
        <Chip x={1330} y={470} start={L(1, 0.7)} color={V} soft size={64}>32</Chip>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d={`M400 575 Q400 600 430 600 L1440 600 Q1470 600 1470 575`} fill="none" stroke={AMB} strokeWidth={7} strokeLinecap="round" strokeDasharray={1800} strokeDashoffset={1800 * (1 - ease(f, L(1, 0.75), 20))} />
        </svg>
        <Label x={935} y={618} start={L(1, 0.85)} size={56} weight={900} color={AMB} center>405 of them</Label>
      </Win>
      <Win from={L(2)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <line x1={300} y1={290} x2={1700} y2={290} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
          {[30, 31, 32, 33].map((n) => <line key={n} x1={NL(n) + 0} y1={270} x2={NL(n)} y2={310} stroke={C.muted} strokeWidth={6} />)}
        </svg>
        {[30, 31, 32, 33].map((n, k) => (
          <Label key={n} x={NL(n)} y={320} start={L(2, 0.1 + k * 0.1)} size={n >= 32 ? 72 : 52} weight={900} color={n === 33 ? C.blue : n === 32 ? V : GREY} center>{n}</Label>
        ))}
        <Label x={(NL(32) + NL(33)) / 2} y={205} start={L(2, 0.55)} size={56} weight={900} color={AMB} center>−1</Label>
      </Win>
      <Chip x={960} y={440} start={L(3, 0.5)} color={V} size={60} center>32 acts like −1 (on ÷ 33)</Chip>
      <Eq x={960} y={580} start={L(4, 0.3)} end={L(5)} tex={T`32^2 = 1024 = 33 \times 31 + 1`} size={68} center />
      <Win from={L(5)}>
        <Box x={170} y={560} w={720} h={150} start={L(5, 0.05)} color={V} />
        <Eq x={530} y={590} start={L(5, 0.1)} tex={T`32^2 \text{ leaves } 1`} size={64} center />
        <Box x={1030} y={560} w={720} h={150} start={L(5, 0.35)} color={V} />
        <Eq x={1390} y={590} start={L(5, 0.4)} tex={T`(-1)\times(-1) = 1`} size={64} center />
        <Tick x={915} y={605} start={L(5, 0.7)} size={64} />
      </Win>
    </>
  );
};

// ---------- solution 2: the flip ----------
const Sol2Flip: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const vals = [-1, 1, -1, 1];
  return (
    <>
      <Win from={0} to={L(3)}>
        {vals.map((v, i) => (
          <div key={i}>
            <Box x={110 + i * 440} y={150} w={400} h={200} start={L(0, 0.3 + i * 0.15)} color={v < 0 ? RED : OK} />
            <Eq x={110 + i * 440 + 40} y={170} start={L(0, 0.3 + i * 0.15) + 3} tex={`32^{${i + 1}}`} size={56} />
            <Label x={110 + i * 440 + 290} y={228} start={L(0, 0.3 + i * 0.15) + 6} size={80} weight={900} color={v < 0 ? RED : '#14803a'} center>{v < 0 ? '−1' : '1'}</Label>
          </div>
        ))}
        <Eq x={110} y={410} start={L(1, 0.1)} tex={T`32^{405} \text{ acts like } {-1}`} size={64} />
        <Chip x={1180} y={412} start={L(1, 0.4)} color={AMB} size={48}>405 is odd</Chip>
        <Eq x={110} y={540} start={L(2, 0.15)} tex={T`-1 + 1 = 0`} size={72} />
        <Eq x={110} y={660} start={L(2, 0.5)} tex={T`33 \text{ divides } 2^{2025}+1`} size={64} color={'#14803a'} />
        <Tick x={1000} y={668} start={L(2, 0.75)} size={60} />
      </Win>
      <Win from={L(3)} to={L(5)}>
        <Eq x={960} y={260} start={L(3, 0.1)} tex={T`33 = 3 \times \textcolor{#21c45d}{\boxed{11}}`} size={96} center />
        <Chip x={300} y={470} start={L(4, 0.15)} color={RED} soft size={52}>5 ✗ (Sol. 1)</Chip>
        <Chip x={780} y={470} start={L(4, 0.35)} color={RED} soft size={52}>7 ✗ (Sol. 1)</Chip>
        <Chip x={1260} y={470} start={L(4, 0.6)} color={OK} size={52}>11 ✓</Chip>
      </Win>
      <Win from={L(5)}>
        <Eq x={960} y={200} start={L(5, 0.25)} tex={T`\text{exponent} = \text{small} \times \text{odd}`} size={72} center />
        <Eq x={960} y={340} start={L(5, 0.5)} tex={T`2025 = \textcolor{#7b61ff}{5} \times \textcolor{#f59f0a}{405}`} size={72} center />
        <Label x={760} y={440} start={L(5, 0.6)} size={44} weight={800} color={V} center>small</Label>
        <Label x={1130} y={440} start={L(5, 0.7)} size={44} weight={800} color={AMB} center>odd</Label>
        <Eq x={960} y={520} start={L(6, 0.05)} tex={T`2^{\text{small}} + 1 \text{ divides } 2^{2025}+1`} size={64} center />
        <Eq x={960} y={650} start={L(6, 0.45)} tex={T`2^{5} + 1 = 33`} size={76} center color={'#14803a'} />
      </Win>
    </>
  );
};

// ---------- trap cards ----------
const CardHead: React.FC<{ x: number; y: number; letter: string; v: string; start: number; color?: string }> = ({ x, y, letter, v, start, color = RED }) => (
  <Label x={x + 36} y={y + 14} start={start} size={64} weight={900} color={color}><span style={{ color: C.muted, fontSize: 48, marginRight: 14 }}>{letter}</span>{v}</Label>
);
const CY = 140, CH2 = 560, CW = 880, CXA = 50, CXB = 990;

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const mini = [3, 0, 4, 2];
  return (
    <>
      <Box x={CXA} y={CY} w={CW} h={CH2} start={L(0)} color={RED} />
      <CardHead x={CXA} y={CY} letter="A" v="5" start={L(0) + 4} />
      <Eq x={CXA + 36} y={CY + 100} start={L(0, 0.35)} tex={T`2^2 + 1 = 5`} size={56} />
      {mini.map((m, i) => (
        <div key={i} style={{ position: 'absolute', left: CXA + 60 + i * 110, top: CY + 200, width: 90, height: 90, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${m === 0 ? OK : C.line}`, background: m === 0 ? OK : '#fff',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: m === 0 ? '#fff' : C.ink, opacity: ease(f, L(1, 0.05 + i * 0.05), 8) }}>{m}</div>
      ))}
      <Label x={CXA + 36} y={CY + 305} start={L(1, 0.3)} size={40} weight={800} color={AMB}>zero only at exponents 2, 6, 10, …</Label>
      <Eq x={CXA + 36} y={CY + 380} start={L(1, 0.65)} tex={T`2025 \text{ is odd}`} size={56} />
      <Tick x={CXA + 560} y={CY + 384} start={L(1, 0.8)} size={56} bad />
      <Label x={CXA + 36} y={CY + 470} start={L(1, 0.85)} size={40} weight={800} color={C.muted}>row = remainder of 2ⁿ + 1 on ÷ 5</Label>

      <Box x={CXB} y={CY} w={CW} h={CH2} start={L(2)} color={RED} />
      <CardHead x={CXB} y={CY} letter="B" v="7" start={L(2) + 4} />
      <Eq x={CXB + 36} y={CY + 100} start={L(2, 0.45)} tex={T`2^{2025} \textcolor{#ef4343}{-} 1`} size={60} />
      <Eq x={CXB + 36} y={CY + 190} start={L(3, 0.05)} tex={T`2^3 = 8 = 7 + 1`} size={52} />
      <Eq x={CXB + 36} y={CY + 265} start={L(3, 0.4)} tex={T`2025 = 3 \times 675`} size={52} />
      <Eq x={CXB + 36} y={CY + 340} start={L(3, 0.7)} tex={T`2^{2025} - 1 \text{ is a multiple of } 7`} size={48} />
      <Tick x={CXB + 800} y={CY + 340} start={L(3, 0.85)} size={50} />
      <Eq x={CXB + 36} y={CY + 440} start={L(4, 0.2)} tex={T`2^{2025} + 1 \text{ leaves } 2`} size={56} color={RED} />
      <Tick x={CXB + 790} y={CY + 22} start={L(4, 0.6)} size={60} bad />
    </>
  );
};

const TrapsBig: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Box x={CXA} y={CY} w={CW} h={CH2} start={L(0)} color={RED} />
      <CardHead x={CXA} y={CY} letter="D" v="19" start={L(0) + 4} />
      <Eq x={CXA + 36} y={CY + 100} start={L(0, 0.55)} tex={T`2025 = 9 \times 225`} size={56} />
      <Eq x={CXA + 36} y={CY + 190} start={L(1, 0.3)} tex={T`2^9 + 1 = 513 = 27 \times 19`} size={56} />
      <Chip x={CXA + 36} y={CY + 290} start={L(1, 0.7)} color={OK} size={44}>✓ divides</Chip>
      <Chip x={CXA + 36} y={CY + 380} start={L(2, 0.35)} color={AMB} size={44}>not the smallest: 11 &lt; 19</Chip>

      <Box x={CXB} y={CY} w={CW} h={CH2} start={L(3)} color={RED} />
      <CardHead x={CXB} y={CY} letter="E" v="331" start={L(3) + 4} />
      <Eq x={CXB + 36} y={CY + 100} start={L(3, 0.4)} tex={T`2^{15} + 1`} size={60} />
      <Eq x={CXB + 360} y={CY + 108} start={L(3, 0.7)} tex={T`2025 = 15 \times 135`} size={48} color={C.ink} />
      <Eq x={CXB + 36} y={CY + 200} start={L(4, 0.2)} tex={T`32769 = 9 \times \boxed{11} \times \boxed{331}`} size={56} />
      <Chip x={CXB + 36} y={CY + 310} start={L(5, 0.15)} color={V} size={44}>331: the largest</Chip>
      <Chip x={CXB + 36} y={CY + 395} start={L(5, 0.4)} color={OK} size={44}>11: smallest &gt; 3</Chip>
      <Chip x={CXB + 36} y={CY + 480} start={L(5, 0.6)} color={AMB} size={44}>E is not the smallest</Chip>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; size: number }> = ({ x, y, w, size }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${V}`, borderRadius: 34, padding: '24px 34px', lineHeight: 1.45, fontSize: size, fontWeight: 800, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', ...fadeUp(f, 0) }}>
      Smallest <span style={{ color: V }}>ODD</span> prime factor of <Tex tex={T`3^{2025}+1`} size={size + 6} /> ?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <VCard x={160} y={200} w={1600} size={68} />
      <Eq x={960} y={470} start={L(1, 0.2)} tex={T`3^{2025} \text{ is odd, so } 3^{2025}+1 \text{ is even}`} size={64} center />
      <Chip x={960} y={620} start={L(1, 0.55)} color={AMB} size={52} center>even: the prime 2 is no use</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={200} w={1230} size={56} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const ansAt = L(5) + scene.lines[5].frames - 6;
  const t = [L(1, 0.34), L(1, 0.42), L(1, 0.5), L(1, 0.58), L(1, 0.66), L(1, 0.66), L(1, 0.66), L(1, 0.66)];
  const pt = [L(1, 0.7), L(1, 0.76), L(1, 0.82), L(1, 0.88), L(1, 0.92), L(1, 0.92), L(1, 0.92), L(1, 0.92)];
  return (
    <>
      <Win from={0} to={L(1)}>
        <Eq x={960} y={230} start={L(0, 0.3)} tex={T`3^n \text{ is a multiple of } 3`} size={72} center />
        <Eq x={960} y={370} start={L(0, 0.6)} tex={T`3^n + 1 \text{ leaves } 1`} size={80} center />
        <Chip x={960} y={520} start={L(0, 0.8)} color={RED} size={60} center>3 ✗</Chip>
      </Win>
      <Win from={L(1)} to={L(3)}>
        <Strip y={Y} base={3} rem={[3, 4, 2, 1, 3, 4, 2, 1]} t={t} ghostFrom={4} chip="÷ 5" plus={[4, 0, 3, 2, 4, 0, 3, 2]} pt={pt}
          hi={[{ i: 1, row: 1, color: AMB, at: L(1, 0.93), to: L(2) }, { i: 0, row: 0, color: V, at: L(2, 0.5) }, { i: 0, row: 1, color: RED, at: L(2, 0.6) }]} />
        <Label x={1300} y={Y + 70} start={L(1, 0.3)} size={44} weight={800} color={C.muted} w={560}>remainder of 3ⁿ on ÷ 5</Label>
        <Label x={1300} y={Y + 210} start={L(1, 0.7)} size={44} weight={800} color={C.muted} w={560}>remainder of 3ⁿ + 1</Label>
        <Bracket y={BRY} i0={0} i1={3} label="cycle of 4" start={L(1, 0.68)} />
        <Pin i={0} y={Y - 74} start={L(2, 0.3)} />
        <Eq x={X0} y={KY} start={L(2, 0.1)} tex={T`2025 = 4 \times 506 + 1`} size={64} />
        <Chip x={X0 + 720} y={KY + 4} start={L(2, 0.65)} color={RED} size={48}>leaves 4: 5 ✗</Chip>
      </Win>
      <Win from={L(3)}>
        <Eq x={960} y={150} start={L(3, 0.15)} tex={T`3^3 = 27 = 28 - 1`} size={80} center />
        <Chip x={960} y={250} start={L(3, 0.55)} color={V} size={56} center>27 acts like −1 (on ÷ 28)</Chip>
        <Eq x={960} y={345} start={L(4, 0.2)} tex={T`2025 = 3 \times 675`} size={68} center />
        <Chip x={960} y={445} start={L(4, 0.55)} color={AMB} size={48} center>675 is odd, so it stays −1</Chip>
        <Eq x={960} y={545} start={L(5, 0.1)} tex={T`28 \text{ divides } 3^{2025}+1`} size={64} center />
        <Eq x={960} y={635} start={L(5, 0.45)} tex={T`28 = 4 \times \textcolor{#21c45d}{7}`} size={64} center />
      </Win>
      <Answer x={1700} y={420} value="7" start={ansAt} chime={CHIME} />
      <Confetti x={1700} y={420} start={ansAt} seed={7} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={L(1) + 6}>
        <Label x={960} y={150} start={4} size={64} weight={900} color={C.muted} center>The big idea</Label>
        {[2, 4, 3, 1].map((m, i) => (
          <div key={i} style={{ position: 'absolute', left: 560 + i * 200, top: 300, width: 160, height: 160, boxSizing: 'border-box', borderRadius: 32, border: `6px solid ${C.line}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 90, fontWeight: 900, opacity: ease(f, 12 + i * 8, 8) }}>{m}</div>
        ))}
        <Label x={960} y={500} start={50} size={80} weight={900} color={V} center>↻ follow the remainder cycle</Label>
        <Label x={960} y={640} start={L(0, 0.5)} size={56} weight={800} color={C.ink} center>never build the giant number</Label>
      </Win>
      <Win from={L(1)} to={L(2) + 6}>
        <Label x={960} y={150} start={L(1)} size={64} weight={900} color={C.muted} center>The trick</Label>
        <Eq x={960} y={260} start={L(1, 0.1)} tex={T`32 = 33 - 1`} size={90} center />
        <Chip x={960} y={430} start={L(1, 0.3)} color={V} size={60} center>one less than a divisor: acts like −1</Chip>
        <Eq x={960} y={580} start={L(1, 0.65)} tex={T`\text{odd power} \Rightarrow \text{still } {-1}`} size={72} center />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: QuestionScene,
  asked: Asked,
  try1: Pause,
  'sol1-five': Sol1Five,
  'sol1-seven': Sol1Seven,
  'sol1-eleven': Sol1Eleven,
  sol2: Sol2,
  'sol2-flip': Sol2Flip,
  traps: Traps,
  'traps-big': TrapsBig,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): huge 2^2025+1 over a faint digit stream, a struck-out calculator. No answer, no primes.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ fontSize: 84 }}><span style={{ color: V }}>610</span> Digits,</span>, <span key="b" style={{ fontSize: 84 }}>No</span>, <span key="c" style={{ fontSize: 84 }}>Calculator</span>]}>
    <div style={{ position: 'relative', width: 690, height: 640, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, fontFamily: 'monospace', fontSize: 52, lineHeight: '58px', color: V, opacity: 0.1, wordBreak: 'break-all', fontWeight: 900 }}>{DIG.slice(0, 11 * 12)}</div>
      <div style={{ position: 'absolute', left: 0, top: 40, width: 690, textAlign: 'center', whiteSpace: 'nowrap' }}><Tex tex={T`2^{2025}+1`} size={138} /></div>
      <Calc x={235} y={290} s={1.1} strikeAt={-20} />
    </div>
  </ThumbFrame>
);

export type { Scene };
