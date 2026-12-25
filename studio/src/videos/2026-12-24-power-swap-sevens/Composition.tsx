import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';

export const SLUG = '2026-12-24-power-swap-sevens';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PUR = C.violet; // 5^n (loop of 6)
const ORG = '#f59e0b'; // n^5 (cycle of 7), fills with dark text
const ORT = '#d97706'; // orange as text on white
const OK = C.green;
const RED = C.red;
const INK = C.ink;
const GREY = '#b5bac6';
const SHADOW = '0 8px 30px rgba(30,40,80,0.07)';
const rng = (n: number) => Array.from({ length: n }, (_, i) => i);

const LOOP = [5, 4, 6, 2, 3, 1];
const HDR = [1, 4, 5, 2, 3, 6, 0]; // n^5 leaves, for n leaving 1,2,3,4,5,6,0
const COLREM = [1, 2, 3, 4, 5, 6, 0];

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
const TxH: React.FC<{ x: number; y: number; t: number; out?: number; tex: string; size?: number; center?: boolean }> = ({ t, out, ...p }) => (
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
const Chip: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; fg?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t, out, color = OK, fg = '#fff', size = 64, center, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, background: color, color: fg, borderRadius: 999, padding: '8px 40px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(30,40,80,0.18)' }}>{children}</div>
  </H>
);
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const pulse = (f: number, t: number, d = 24) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / d)));

const Mk: React.FC<{ ok: boolean; size?: number }> = ({ ok, size = 54 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
    {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
  </svg>
);
const MkAt: React.FC<{ x: number; y: number; ok: boolean; t: number; size?: number; out?: number }> = ({ x, y, ok, t, size, out }) => {
  const f = useCurrentFrame();
  const p = Math.max(0, pop(f, t));
  return f < t ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, opacity: out === undefined ? 1 : fadeTo(f, out, 0, 10) }}>
      <Mk ok={ok} size={size} />
    </div>
  );
};
/** A working line: maths, then "→ leaves r" in purple. */
const Work: React.FC<{ x: number; y: number; t: number; out?: number; tex: string; res?: number | string; size?: number; color?: string }> = ({ x, y, t, out, tex, res, size = 56, color = PUR }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} />
      {res !== undefined && <span style={{ fontSize: size * 0.88, fontWeight: 900, color }}>→ leaves {res}</span>}
    </div>
  </H>
);
const Layer: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} width={1920} height={1080}>
    {children}
  </svg>
);

// ---------- question card + choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; texSize?: number; ulT?: number; colT?: number }> = ({ x, y, w, size = 56, texSize = 64, ulT = -30, colT = -30 }) => {
  const f = useCurrentFrame();
  const cp = ease(f, colT, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `6px solid ${PUR}`, borderRadius: 28, padding: '20px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.65, boxShadow: SHADOW }}>
      For how many integers{' '}
      <Mark on={ulT}>
        <Tex tex="n" size={texSize} /> with <Tex tex="1\le n\le 126" size={texSize} />
      </Mark>
      , does <Tex tex="5^n" size={texSize} color={cp > 0.5 ? PUR : INK} /> leave{' '}
      <span style={{ outline: `${5 * cp}px solid ${OK}`, outlineOffset: 6, borderRadius: 10, margin: '0 10px' }}>the same remainder</span> as <Tex tex="n^5" size={texSize} color={cp > 0.5 ? ORT : INK} /> when divided by <Tex tex="7" size={texSize} />?
    </div>
  );
};
const CH = ['14', '16', '18', '21', '24'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start?: (i: number) => number; okT?: Record<number, number>; badT?: Record<number, number> }> = ({ x, y, size = 52, start = () => -30, okT = {}, badT = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        const q = ease(f, start(i), 10);
        const ok = okT[i] !== undefined && f >= okT[i];
        const bad = badT[i] !== undefined && f >= badT[i];
        return (
          <div key={c} style={{ position: 'relative', opacity: q, transform: `translateY(${(1 - q) * 20}px)`, background: ok ? 'rgba(33,196,93,0.18)' : bad ? 'rgba(239,67,67,0.12)' : C.card, border: `5px solid ${ok ? OK : bad ? RED : C.line}`, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 800, color: bad ? RED : INK, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: ok ? OK : bad ? RED : C.muted, fontSize: size * 0.7, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
            {bad && <div style={{ position: 'absolute', right: -16, top: -22 }}><Mk ok={false} size={44} /></div>}
            {ok && <div style={{ position: 'absolute', right: -16, top: -22 }}><Mk ok size={44} /></div>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- figure A: the loop wheel ----------
const WC = [480, 470];
const WR = 240;
const NR = 56;
const wp = (k: number, r = WR): [number, number] => [WC[0] + r * Math.sin((2 * Math.PI * k) / 6), WC[1] - r * Math.cos((2 * Math.PI * k) / 6)];
const Wheel: React.FC<{ nodeT: number[]; arrowT: number[] }> = ({ nodeT, arrowT }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Layer>
        {rng(6).map((k) => {
          const q = ease(f, arrowT[k], 12);
          if (q <= 0) return null;
          const a = wp(k);
          const b = wp((k + 1) % 6);
          const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
          const u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
          const s = [a[0] + u[0] * (NR + 8), a[1] + u[1] * (NR + 8)];
          const e = [b[0] - u[0] * (NR + 10), b[1] - u[1] * (NR + 10)];
          const nx = -u[1];
          const ny = u[0];
          const head = [`${e[0]},${e[1]}`, `${e[0] - u[0] * 26 + nx * 13},${e[1] - u[1] * 26 + ny * 13}`, `${e[0] - u[0] * 26 - nx * 13},${e[1] - u[1] * 26 - ny * 13}`].join(' ');
          const m = [(a[0] + b[0]) / 2 - WC[0], (a[1] + b[1]) / 2 - WC[1]];
          const ml = Math.hypot(m[0], m[1]);
          const lx = (a[0] + b[0]) / 2 + (m[0] / ml) * 46;
          const ly = (a[1] + b[1]) / 2 + (m[1] / ml) * 46;
          return (
            <g key={k} opacity={q}>
              <line x1={s[0]} y1={s[1]} x2={e[0]} y2={e[1]} stroke={PUR} strokeWidth={6} strokeLinecap="round" />
              <polygon points={head} fill={PUR} />
              <text x={lx} y={ly} fill={PUR} fontFamily="Nunito" fontWeight={900} fontSize={40} textAnchor="middle" dominantBaseline="middle">
                ×5
              </text>
            </g>
          );
        })}
      </Layer>
      {rng(6).map((k) => {
        const [x, y] = wp(k);
        const [sx, sy] = wp(k, 330);
        const q = Math.max(0, pop(f, nodeT[k]));
        if (f < nodeT[k]) return null;
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: x - NR, top: y - NR, width: NR * 2, height: NR * 2, borderRadius: '50%', boxSizing: 'border-box', background: C.card, border: `8px solid ${PUR}`, color: INK, fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${q})`, boxShadow: SHADOW }}>
              {LOOP[k]}
            </div>
            <div style={{ position: 'absolute', left: k === 1 || k === 2 ? x + NR + 14 : k === 4 || k === 5 ? x - NR - 14 - 140 : sx - 70, top: k === 1 || k === 2 || k === 4 || k === 5 ? y - 20 : sy - 20, width: 140, textAlign: k === 1 || k === 2 ? 'left' : k === 4 || k === 5 ? 'right' : 'center', fontSize: 32, fontWeight: 800, color: C.muted, opacity: ease(f, nodeT[k], 10) }}>step {k + 1}</div>
          </div>
        );
      })}
    </>
  );
};

// ---------- figure B: 1..42 in 6 rows of 7 ----------
const bx = (c: number) => 330 + 145 * c;
const by = (r: number) => 290 + 98 * r;
const ListFig: React.FC<{ numT: (n: number) => number; hdrT: (c: number) => number; remT: (n: number) => number; okT: Record<number, number>; dimRows?: number[]; dimT?: number }> = ({ numT, hdrT, remT, okT, dimRows = [], dimT = 1e6 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <H t={hdrT(0)}>
        <div style={{ position: 'absolute', left: 20, top: 150, width: 240, textAlign: 'right', fontSize: 38, fontWeight: 900, color: ORT }}>
          <Tex tex="n^5" size={44} color={ORT} /> leaves
        </div>
      </H>
      {rng(7).map((c) => {
        const q = ease(f, hdrT(c), 10);
        return q <= 0 ? null : (
          <div key={c} style={{ position: 'absolute', left: bx(c) - 62, top: 150, width: 124, height: 70, borderRadius: 18, background: ORG, color: INK, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: q, transform: `scale(${0.8 + 0.2 * q})` }}>
            {HDR[c]}
          </div>
        );
      })}
      {rng(42).map((i) => {
        const n = i + 1;
        const c = i % 7;
        const r = Math.floor(i / 7);
        const nq = ease(f, numT(n), 8);
        if (nq <= 0) return null;
        const rq = ease(f, remT(n), 8);
        const ok = okT[n] !== undefined && f >= okT[n];
        const dim = dimRows.includes(r) ? 1 - 0.65 * ease(f, dimT, 10) : 1;
        return (
          <div key={n} style={{ position: 'absolute', left: bx(c) - 67, top: by(r) - 44, width: 135, height: 88, boxSizing: 'border-box', borderRadius: 16, background: ok ? 'rgba(33,196,93,0.2)' : C.card, border: `${ok ? 6 : 3}px solid ${ok ? OK : C.line}`, opacity: nq * dim, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 8px', fontSize: 48, fontWeight: 800 }}>
            <span style={{ color: INK }}>{n}</span>
            <span style={{ color: PUR, fontWeight: 900, opacity: rq }}>{LOOP[(n - 1) % 6]}</span>
            {ok && <div style={{ position: 'absolute', right: -14, top: -22 }}><Mk ok size={36} /></div>}
          </div>
        );
      })}
    </>
  );
};

// ---------- figure C: 6 x 7 table ----------
const nAt = (r: number, c: number) => {
  for (let n = 1; n <= 42; n++) if (n % 6 === (r + 1) % 6 && n % 7 === COLREM[c]) return n;
  return 0;
};
const MATCH: [number, number][] = rng(6).map((r) => [r, HDR.indexOf(LOOP[r])]);
const GridFig: React.FC<{
  boxT?: (r: number, c: number) => number;
  rowT?: (r: number) => number;
  colT?: (c: number) => number;
  orgT?: (c: number) => number;
  numT?: (n: number) => number;
  numDim?: number;
  greenT?: Record<number, number>; // by row
  greyT?: number;
  twinT?: Record<number, number>; // by column
  tokenT?: [number, number, number]; // r, c, t: the n = 10 box
}> = ({ boxT = () => -30, rowT = () => -30, colT = () => -30, orgT = () => 1e6, numT = () => 1e6, numDim = 1e6, greenT = {}, greyT = 1e6, twinT = {}, tokenT }) => {
  const f = useCurrentFrame();
  const dim = 1 - 0.7 * ease(f, numDim, 12);
  return (
    <>
      <H t={colT(0)}>
        <div style={{ position: 'absolute', left: 20, top: 112, width: 240, textAlign: 'right', fontSize: 34, fontWeight: 800, color: INK }}>
          <i>n</i> leaves
        </div>
      </H>
      {rng(7).map((c) => {
        const q = ease(f, colT(c), 10);
        const oq = ease(f, orgT(c), 10);
        const tw = twinT[c] !== undefined ? pulse(f, twinT[c], 30) : 0;
        return (
          <div key={c}>
            {q > 0 && <div style={{ position: 'absolute', left: bx(c) - 60, top: 108, width: 120, textAlign: 'center', fontSize: 44, fontWeight: 900, color: INK, opacity: q }}>{COLREM[c]}</div>}
            {oq > 0 && (
              <div style={{ position: 'absolute', left: bx(c) - 50, top: 178, width: 100, height: 62, borderRadius: 16, background: ORG, color: INK, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: oq, transform: `scale(${(0.8 + 0.2 * oq) * (1 + 0.2 * tw)})`, boxShadow: tw > 0 ? `0 0 ${30 * tw}px ${ORG}` : undefined }}>
                {HDR[c]}
              </div>
            )}
          </div>
        );
      })}
      <H t={orgT(0)}>
        <div style={{ position: 'absolute', left: 20, top: 182, width: 240, textAlign: 'right', fontSize: 34, fontWeight: 800, color: ORT }}>
          <Tex tex="n^5" size={40} color={ORT} /> leaves
        </div>
      </H>
      {rng(6).map((r) => {
        const q = ease(f, rowT(r), 10);
        const tw = pulse(f, greenT[r] ?? 1e6, 30);
        return q <= 0 ? null : (
          <div key={r} style={{ position: 'absolute', left: 10, top: by(r) - 24, width: 240, textAlign: 'right', fontSize: 36, fontWeight: 900, color: PUR, opacity: q, transform: `scale(${1 + 0.15 * tw})`, transformOrigin: 'right center', whiteSpace: 'nowrap' }}>
            step {r + 1} → {LOOP[r]}
          </div>
        );
      })}
      {rng(6).flatMap((r) =>
        rng(7).map((c) => {
          const bq = ease(f, boxT(r, c), 8);
          if (bq <= 0) return null;
          const n = nAt(r, c);
          const nq = ease(f, numT(n), 8);
          const isMatch = MATCH.some(([mr, mc]) => mr === r && mc === c);
          const green = isMatch && greenT[r] !== undefined && f >= greenT[r];
          const grey = c === 6 && f >= greyT;
          const tok = tokenT && tokenT[0] === r && tokenT[1] === c && f >= tokenT[2];
          const numShow = Math.max(nq, tok ? ease(f, tokenT![2] + 10, 8) : 0);
          return (
            <div key={`${r}-${c}`} style={{ position: 'absolute', left: bx(c) - 70, top: by(r) - 45, width: 140, height: 90, boxSizing: 'border-box', borderRadius: 16, background: green ? 'rgba(33,196,93,0.22)' : grey ? '#e8eaf0' : C.card, border: `${green || tok ? 6 : 3}px solid ${green ? OK : tok ? PUR : C.line}`, opacity: bq, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 800, color: INK }}>
              <span style={{ opacity: numShow * (green ? 1 : dim * (grey ? 0.6 : 1)) }}>{n}</span>
              {green && <div style={{ position: 'absolute', right: -14, top: -22 }}><Mk ok size={36} /></div>}
            </div>
          );
        }),
      )}
    </>
  );
};

// ---------- strips (6 vs 7 up to 42) ----------
const SX = (n: number) => 200 + 36 * n;
const Strips: React.FC<{ t0: number; t1: number; lineT?: number; lcmT?: number; blockT?: number; y0?: number }> = ({ t0, t1, lineT = 1e6, lcmT = 1e6, blockT = 1e6, y0 = 0 }) => {
  const f = useCurrentFrame();
  const L = 1512 * ease(f, t0, Math.max(1, t1 - t0));
  return (
    <>
      <Tag x={200} y={262 + y0} t={t0 - 10} size={46} color={PUR}>
        <Tex tex="5^n" size={50} color={PUR} /> starts over every 6
      </Tag>
      <Tag x={200} y={424 + y0} t={t0 - 10} size={46} color={ORT}>
        <Tex tex="n^5" size={50} color={ORT} /> starts over every 7
      </Tag>
      {rng(7).map((k) => {
        const w = Math.min(216, Math.max(0, L - 216 * k));
        return w <= 0 ? null : <div key={k} style={{ position: 'absolute', left: 200 + 216 * k, top: 330 + y0, width: Math.max(0, w - 5), height: 70, borderRadius: 14, background: PUR }} />;
      })}
      {rng(6).map((k) => {
        const w = Math.min(252, Math.max(0, L - 252 * k));
        return w <= 0 ? null : <div key={k} style={{ position: 'absolute', left: 200 + 252 * k, top: 490 + y0, width: Math.max(0, w - 5), height: 70, borderRadius: 14, background: ORG }} />;
      })}
      <H t={t0 - 10}>
        <div style={{ position: 'absolute', left: 140, top: 585 + y0, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.muted }}>0</div>
      </H>
      <H t={lineT}>
        <div style={{ position: 'absolute', left: SX(42) - 3, top: 300 + y0, width: 6, height: 290, background: INK, borderRadius: 3 }} />
        <div style={{ position: 'absolute', left: SX(42) - 60, top: 585 + y0, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 900, color: INK }}>42</div>
      </H>
      <H t={blockT}>
        <div style={{ position: 'absolute', left: 200, top: 656 + y0, width: 1512, height: 8, background: OK, borderRadius: 4 }} />
        <div style={{ position: 'absolute', left: 200, top: 676 + y0, width: 1512, textAlign: 'center', fontSize: 50, fontWeight: 900, color: OK }}>one block</div>
      </H>
      <TxH x={SX(21)} y={750 + y0} t={lcmT} tex="\text{lcm}(6,7)=42" size={70} center />
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const lit = f >= s(1, 0.45);
  const L = (a: number, b: number, c: string) => `${a}=${b}\\times7+${lit ? `{\\color{${c}}${4}}` : '4'}`;
  const bump = pulse(f, s(1, 0.45), 20);
  return (
    <>
      {[560, 1360].map((cx, i) => (
        <div key={i} style={{ position: 'absolute', left: cx - 260, top: 190, width: 520, height: 240, boxSizing: 'border-box', background: C.card, border: `8px solid ${i ? ORG : PUR}`, borderRadius: 32, boxShadow: SHADOW, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Tex tex={i ? '2^5' : '5^2'} size={150} color={i ? ORT : PUR} />
        </div>
      ))}
      <Tag x={560} y={448} t={s(0, 0.3)} size={100} center>
        = 25
      </Tag>
      <Tag x={1360} y={448} t={s(0, 0.78)} size={100} center>
        = 32
      </Tag>
      <H t={s(1, 0.02)}>
        <div style={{ transform: `scale(${1 + 0.1 * bump})`, transformOrigin: '560px 640px' }}>
          <Tx x={560} y={600} tex={L(25, 3, OK)} size={68} center />
        </div>
        <div style={{ transform: `scale(${1 + 0.1 * bump})`, transformOrigin: '1360px 640px' }}>
          <Tx x={1360} y={600} tex={L(32, 4, OK)} size={68} center />
        </div>
      </H>
      <Chip x={560} y={715} t={s(1, 0.55)} size={56} center>
        → leaves 4
      </Chip>
      <Chip x={1360} y={715} t={s(1, 0.55)} size={56} center>
        → leaves 4
      </Chip>
      <Tag x={960} y={706} t={s(1, 0.7)} size={110} color={OK} center>
        =
      </Tag>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <H t={0}>
        <QCard x={110} y={140} w={1700} ulT={s(0, 0.35)} colT={s(1, 0.1)} />
      </H>
      <ChoiceRow x={461} y={560} size={64} start={(i) => s(2, 0.45 + i * 0.1)} />
    </>
  );
};

// ---------- asked ----------
const PowBig: React.FC<{ b: string; e: string; color: string; ring: 'b' | 'e'; ringT: number }> = ({ b, e, color, ring, ringT }) => {
  const f = useCurrentFrame();
  const q = ease(f, ringT, 14);
  const rs = (on: boolean): React.CSSProperties => ({ border: `${on ? 7 * q : 0}px solid ${RED}`, borderRadius: '50%', boxSizing: 'content-box', padding: on ? '0 14px' : 0 });
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', fontWeight: 900, color, lineHeight: 1 }}>
      <span style={{ fontSize: 170, fontStyle: b === 'n' ? 'italic' : 'normal', ...rs(ring === 'b') }}>{b}</span>
      <span style={{ fontSize: 100, fontStyle: e === 'n' ? 'italic' : 'normal', marginTop: -6, marginLeft: 8, ...rs(ring === 'e') }}>{e}</span>
    </div>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const row = (y: number, a: React.ReactNode, b: React.ReactNode, c: React.ReactNode, t: number, hl?: number) => (
    <H t={t}>
      <div style={{ position: 'absolute', left: 480, top: y, width: 960, display: 'flex', fontSize: 58, fontWeight: 900, textAlign: 'center' }}>
        <div style={{ width: 260 }}>{a}</div>
        <div style={{ width: 350, color: PUR }}>{b}</div>
        <div style={{ width: 350, color: ORT }}>{c}</div>
      </div>
      {hl !== undefined && <div style={{ position: 'absolute', left: 480, top: y - 8, width: 960, height: 84, borderRadius: 18, background: 'rgba(33,196,93,0.18)', border: `4px solid ${OK}`, opacity: ease(f, hl, 10), zIndex: -1 }} />}
    </H>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: 280, top: 110, width: 400, display: 'flex', justifyContent: 'center', opacity: ease(f, 4, 10) }}>
        <PowBig b="5" e="n" color={PUR} ring="e" ringT={s(0, 0.25)} />
      </div>
      <div style={{ position: 'absolute', left: 1240, top: 110, width: 400, display: 'flex', justifyContent: 'center', opacity: ease(f, 4, 10) }}>
        <PowBig b="n" e="5" color={ORT} ring="b" ringT={s(0, 0.65)} />
      </div>
      <Tag x={480} y={330} t={s(0, 0.25)} size={46} color={RED} center>
        n is the exponent
      </Tag>
      <Tag x={1440} y={330} t={s(0, 0.65)} size={46} color={RED} center>
        n is the base
      </Tag>
      <H t={s(1, 0.02)}>
        <div style={{ position: 'absolute', left: 480, top: 440, width: 960, display: 'flex', fontSize: 46, fontWeight: 900, textAlign: 'center', color: C.muted }}>
          <div style={{ width: 260 }}>n</div>
          <div style={{ width: 350 }}>
            <Tex tex="5^n" size={52} color={PUR} /> leaves
          </div>
          <div style={{ width: 350 }}>
            <Tex tex="n^5" size={52} color={ORT} /> leaves
          </div>
        </div>
        <div style={{ position: 'absolute', left: 480, top: 520, width: 960, height: 5, background: C.line }} />
      </H>
      {row(560, '2', '4', <span>4 <span style={{ color: OK }}>✓</span></span>, s(1, 0.5), s(1, 0.55))}
      {row(650, '3', '?', '?', s(1, 0.62))}
      {row(740, '… 126', '?', '?', s(1, 0.72))}
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={70} y={150} w={1250} size={42} texSize={54} />
    <ChoiceRow x={70} y={560} size={44} />
    <Countdown scene={scene} seconds={5} x={1600} y={540} tick={TICK} />
  </>
);
const VCard: React.FC<{ x: number; y: number; w: number; size: number; t1?: number; t2?: number }> = ({ x, y, w, size, t1 = -30, t2 = -30 }) => {
  const f = useCurrentFrame();
  const c2 = ease(f, t2, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `6px solid ${PUR}`, borderRadius: 28, padding: '22px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.6, boxShadow: SHADOW }}>
      <Mark on={t1}>
        <Tex tex="1\le n\le 60" size={size + 8} />
      </Mark>
      . <Tex tex="2^n" size={size + 8} color={c2 > 0.5 ? PUR : INK} /> and <Tex tex="n^2" size={size + 8} color={c2 > 0.5 ? ORT : INK} /> leave the same remainder when divided by{' '}
      <Mark on={t1}>
        <Tex tex="5" size={size + 8} />
      </Mark>
      . How many <i>n</i>?
    </div>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={70} y={190} w={1250} size={52} t2={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={540} tick={TICK} />
  </>
);

// ---------- solution 1: loop ----------
const SLoop: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const nodeT = [s(1, 0.3), s(1, 0.78), s(2, 0.65), s(2, 0.765), s(2, 0.865), s(2, 0.96)];
  const arrowT = [s(1, 0.8), s(2, 0.45), s(2, 0.61), s(2, 0.725), s(2, 0.825), s(2, 0.92)];
  return (
    <>
      <Wheel nodeT={nodeT} arrowT={arrowT} />
      <Card x={960} y={140} w={330} border={PUR} size={56} t={s(0, 0.3)} center>
        <Tex tex="5^n" size={64} color={PUR} />
      </Card>
      <Card x={1330} y={140} w={330} border={ORG} size={56} t={s(0, 0.3)} out={s(0, 0.75)} center>
        <Tex tex="n^5" size={64} color={ORT} />
      </Card>
      <Work x={960} y={280} t={s(1, 0.7)} tex="25=3\times7+4" res={4} />
      <Work x={960} y={368} t={s(2, 0.57)} tex="4\times5=20" res={6} />
      <Work x={960} y={456} t={s(2, 0.685)} tex="6\times5=30" res={2} />
      <Work x={960} y={544} t={s(2, 0.785)} tex="2\times5=10" res={3} />
      <Work x={960} y={632} t={s(2, 0.88)} tex="3\times5=15" res={1} />
      <Work x={960} y={720} t={s(3, 0.2)} tex="1\times5=5" res={5} />
      <Chip x={480} y={430} t={s(3, 0.6)} color={PUR} size={54} center>
        loop of 6
      </Chip>
    </>
  );
};

// ---------- solution 1: n^5 ----------
const CX = (i: number) => 240 + 240 * i;
const SFifth: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const fill = [s(2, 0.2), s(2, 0.9), s(3, 0.82), s(4, 0.85), s(5, 0.4), s(6, 0.6), s(6, 0.95)];
  const REM = [1, 4, 5, 2, 3, 6, 0];
  const lit5 = ease(f, s(5, 0.65), 12);
  return (
    <>
      {rng(7).map((i) => {
        const q = ease(f, 4 + i * 3, 10);
        const fq = ease(f, fill[i], 10);
        return (
          <div key={i} style={{ opacity: q }}>
            <div style={{ position: 'absolute', left: CX(i) - 100, top: 190, width: 200, height: 70, borderRadius: '18px 18px 0 0', background: ORG, color: INK, fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <i>n</i>&nbsp;= {i + 1}
            </div>
            <div style={{ position: 'absolute', left: CX(i) - 100, top: 260, width: 200, height: 130, boxSizing: 'border-box', borderRadius: '0 0 18px 18px', background: C.card, border: `5px ${fq > 0 ? 'solid' : 'dashed'} ${fq > 0 ? ORG : GREY}`, color: ORT, fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ opacity: fq, transform: `scale(${0.7 + 0.3 * fq})` }}>{REM[i]}</span>
            </div>
          </div>
        );
      })}
      <Tag x={240} y={400} t={s(0, 0.1)} size={40} color={C.muted}>
        <Tex tex="n^5" size={44} color={ORT} /> leaves
      </Tag>
      <Chip x={1560} y={96} t={s(1, 0.8)} color={ORG} fg={INK} size={50} center>
        repeats every 7
      </Chip>
      {/* L0 */}
      <Work x={300} y={500} t={s(0, 0.25)} out={s(1, 0)} tex="n=9=7+2" size={68} />
      <Tag x={1000} y={506} t={s(0, 0.6)} out={s(1, 0)} size={56} color={ORT}>
        9 → use 2
      </Tag>
      {/* L1 */}
      <Work x={200} y={500} t={s(1, 0.1)} out={s(2, 0)} tex="(7+2)\times(7+2)=\underbrace{7\times11}_{\text{a multiple of 7}}+2\times2" size={66} />
      <Tag x={960} y={700} t={s(1, 0.55)} out={s(2, 0)} size={50} color={ORT} center>
        same for every multiplication
      </Tag>
      {/* L2 */}
      <Work color={ORT} x={300} y={500} t={s(2, 0.1)} out={s(3, 0)} tex="1^5=1" res={1} />
      <Work color={ORT} x={300} y={600} t={s(2, 0.55)} out={s(3, 0)} tex="2^5=32=4\times7+4" res={4} />
      <Work color={ORT} x={300} y={540} t={s(3, 0.3)} out={s(4, 0)} tex="3^5=243=34\times7+5" res={5} />
      <Work color={ORT} x={300} y={540} t={s(4, 0.3)} out={s(5, 0)} tex="4^5=1024=146\times7+2" res={2} />
      {/* L5: step five of the loop */}
      <H t={s(5, 0.4)} out={s(6, 0)}>
        <div style={{ position: 'absolute', left: 0, top: 480, width: 1920, display: 'flex', justifyContent: 'center', gap: 36, alignItems: 'center' }}>
          {LOOP.map((v, k) => (
            <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
              <div style={{ width: 96, height: 96, borderRadius: '50%', boxSizing: 'border-box', border: `8px solid ${k === 4 ? OK : PUR}`, background: k === 4 ? `rgba(33,196,93,${0.25 * lit5})` : C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, transform: k === 4 ? `scale(${1 + 0.2 * lit5})` : undefined }}>{v}</div>
              {k < 5 && <span style={{ fontSize: 46, color: PUR, fontWeight: 900 }}>→</span>}
            </div>
          ))}
        </div>
        <Tag x={1335} y={590} t={0} size={50} color={OK} center>
          step five
        </Tag>
      </H>
      <Work color={ORT} x={600} y={680} t={s(5, 0.3)} out={s(6, 0)} tex="5^5" res={3} />
      {/* L6 */}
      <Work color={ORT} x={300} y={470} t={s(6, 0.08)} tex="6^5=(6\times6)\times(6\times6)\times6" size={58} />
      <Work color={ORT} x={300} y={550} t={s(6, 0.25)} tex="36=5\times7+1" res={1} size={58} />
      <Work color={ORT} x={300} y={630} t={s(6, 0.45)} tex="1\times1\times6=6" res={6} size={58} />
      <Work color={ORT} x={300} y={710} t={s(6, 0.8)} tex="7^5" res={0} size={58} />
    </>
  );
};

// ---------- solution 1: block ----------
const SBlock: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return <Strips t0={s(0, 0.1)} t1={s(0, 0.98)} lineT={s(1, 0.2)} lcmT={s(1, 0.4)} blockT={s(1, 0.6)} y0={-60} />;
};

// ---------- solution 1: list ----------
const SList: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const okT: Record<number, number> = { 2: s(2, 0.45), 4: s(2, 0.65), 5: s(2, 0.85), 27: s(3, 0.55), 31: s(3, 0.72), 36: s(3, 0.92) };
  const legT = s(1, 0.05);
  const bar = (k: number, label: string) => (
    <H key={k} t={s(5, 0.3 + 0.1 * k)}>
      <div style={{ position: 'absolute', left: 1330, top: 290 + 84 * k, width: 520, height: 66, borderRadius: 16, background: C.card, border: `5px solid ${OK}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', fontSize: 44, fontWeight: 900, boxSizing: 'border-box' }}>
        <span>{label}</span>
        <span style={{ color: OK }}>6 matches</span>
      </div>
    </H>
  );
  return (
    <>
      <ListFig numT={(n) => s(0, 0.02 + (0.7 * (n - 1)) / 42)} hdrT={(c) => s(0, 0.74 + 0.03 * c)} remT={(n) => s(1, 0.05 + (0.85 * (n - 1)) / 42)} okT={okT} dimRows={[1, 2]} dimT={s(3, 0.1)} />
      {/* legend */}
      <H t={legT} out={s(4, 0)}>
        <div style={{ position: 'absolute', left: 1330, top: 190, width: 520, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '20px 28px', boxShadow: SHADOW, fontSize: 42, fontWeight: 800, lineHeight: 1.7 }}>
          <div><span style={{ fontWeight: 900 }}>12</span> = the number <i>n</i></div>
          <div style={{ color: PUR }}>● <Tex tex="5^n" size={46} color={PUR} /> leaves</div>
          <div style={{ color: ORT }}>▬ <Tex tex="n^5" size={46} color={ORT} /> leaves (top row)</div>
        </div>
      </H>
      <Card x={1330} y={230} w={520} border={OK} size={56} t={s(4, 0.15)} out={s(5, 0)} center>
        6 matches
        <br />
        in one block
      </Card>
      <TxH x={1590} y={190} t={s(5, 0.12)} tex="126=3\times42" size={64} center />
      {[0, 1, 2].map((k) => bar(k, ['1–42', '43–84', '85–126'][k]))}
      <Tag x={1330} y={538} t={s(5, 0.92)} size={64}>
        <Tex tex="3\times6=18" size={72} />
      </Tag>
      <BadgeC x={1590} y={735} start={s(5, 1)} value="18" label="choice C" />
    </>
  );
};
const BadgeC: React.FC<{ x: number; y: number; start: number; value: string; label: string }> = ({ x, y, start, value, label }) => {
  const f = useCurrentFrame();
  const q = Math.max(0, pop(f, start));
  return (
    <>
      <Chime at={start} />
      {f >= start && (
        <div style={{ position: 'absolute', left: x - 100, top: y - 100, width: 200, height: 200, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${q})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', lineHeight: 1 }}>
          <div style={{ fontSize: 38, fontWeight: 900 }}>{label}</div>
          <div style={{ fontSize: 100, fontWeight: 900 }}>{value}</div>
        </div>
      )}
    </>
  );
};

// ---------- solution 2: grid ----------
const SGrid: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <GridFig
        boxT={(r, c) => s(0, 0.05 + (0.8 * (r * 7 + c)) / 42)}
        rowT={(r) => s(1, 0.03 + 0.07 * r)}
        colT={(c) => s(1, 0.5 + 0.06 * c)}
        numT={(n) => s(5, 0.05 + 0.8 * ((n - 1) / 42))}
        tokenT={[3, 2, s(2, 0.7)]}
      />
      {/* L2: n = 10 */}
      <TxH x={1280} y={190} t={s(2, 0.4)} out={s(3, 0)} tex="10=6+4" size={60} />
      <Tag x={1650} y={198} t={s(2, 0.45)} out={s(3, 0)} size={44} color={PUR}>
        step 4
      </Tag>
      <TxH x={1280} y={290} t={s(2, 0.62)} out={s(3, 0)} tex="10=7+3" size={60} />
      <Tag x={1650} y={298} t={s(2, 0.65)} out={s(3, 0)} size={44}>
        column 3
      </Tag>
      {/* L3: two numbers in one box */}
      <H t={s(3, 0.1)} out={s(4, 0)}>
        <div style={{ position: 'absolute', left: 1350, top: 185, width: 480, height: 165, boxSizing: 'border-box', border: `5px solid ${GREY}`, borderRadius: 18, background: C.card }} />
        <div style={{ position: 'absolute', left: 1400, top: 238, width: 44, height: 44, borderRadius: '50%', background: INK }} />
        <div style={{ position: 'absolute', left: 1740, top: 238, width: 44, height: 44, borderRadius: '50%', background: INK }} />
        <div style={{ position: 'absolute', left: 1450, top: 258, width: 288, height: 5, background: RED }} />
        <div style={{ position: 'absolute', left: 1402, top: 288, fontSize: 36, fontWeight: 900 }}><i>a</i></div>
        <div style={{ position: 'absolute', left: 1742, top: 288, fontSize: 36, fontWeight: 900 }}><i>b</i></div>
        <div style={{ position: 'absolute', left: 1574, top: 196, fontSize: 40, fontWeight: 900, color: RED }}>gap</div>
      </H>
      <Tag x={1590} y={360} t={s(3, 0.55)} out={s(4, 0)} size={46} center>
        gap = a multiple of 6
        <br />
        AND of 7
      </Tag>
      {/* L4 */}
      <TxH x={1590} y={500} t={s(4, 0.1)} out={s(5, 0)} tex="\text{gap}\ge42" size={72} center />
      <Tag x={1590} y={610} t={s(4, 0.55)} out={s(5, 0)} size={44} center>
        in 1 to 42, the biggest
        <br />
        gap is 41
      </Tag>
      <MkAt x={1560} y={690} ok={false} t={s(4, 0.8)} size={60} out={s(5, 0)} />
      {/* L5 */}
      <Tag x={1590} y={300} t={s(5, 0.55)} size={56} color={OK} center>
        42 numbers,
        <br />
        42 boxes
      </Tag>
    </>
  );
};

// ---------- solution 2: count ----------
const SCount: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const greenT: Record<number, number> = Object.fromEntries(rng(6).map((r) => [r, s(1, 0.12 + 0.12 * r)]));
  const twinT: Record<number, number> = Object.fromEntries(MATCH.map(([r, c]) => [c, greenT[r]]));
  return (
    <>
      <GridFig numT={() => -30} numDim={-30} orgT={(c) => s(0, 0.4 + 0.07 * c)} greenT={greenT} greyT={s(1, 0.82)} twinT={twinT} />
      <Tag x={1590} y={190} t={s(1, 0.3)} size={46} color={OK} center>
        one green box per row
      </Tag>
      <TxH x={1380} y={290} t={s(2, 0.1)} tex="6\times1=6" size={72} />
      <Tag x={1380} y={380} t={s(2, 0.15)} size={40} color={C.muted}>
        6 rows, 1 match each
      </Tag>
      <TxH x={1380} y={450} t={s(2, 0.62)} tex="3\times6=18" size={72} />
      <MkAt x={1800} y={456} ok t={s(2, 0.72)} size={60} />
      <Chime at={s(2, 1)} />
      <Card x={1330} y={600} w={540} border={PUR} size={46} t={s(3, 0.1)} center>
        Long block?
        <br />
        Count, don&apos;t list.
      </Card>
    </>
  );
};

// ---------- traps ----------
const BAR = (k: number) => 260 + 540 * k;
const Bar: React.FC<{ k: number; y: number; t: number; out?: number; label: string; sub?: string; color?: string; dashed?: boolean; w?: number; x?: number }> = ({ k, y, t, out, label, sub, color = OK, dashed, w = 500, x }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x ?? BAR(k), top: y, width: w, height: 76, boxSizing: 'border-box', borderRadius: 16, background: dashed ? 'rgba(239,67,67,0.08)' : C.card, border: `5px ${dashed ? 'dashed' : 'solid'} ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 22px', fontSize: 42, fontWeight: 900 }}>
      <span>{label}</span>
      {sub && <span style={{ color }}>{sub}</span>}
    </div>
  </H>
);
const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const okT = { 2: -30 };
  const badT = { 0: s(1, 0.05), 1: s(1, 0.05), 3: s(4, 0.05), 4: s(6, 0.05) };
  return (
    <>
      <ChoiceRow x={470} y={130} size={52} okT={okT} badT={badT} />
      {/* L0 */}
      {[0, 1, 2].map((k) => (
        <Bar key={k} k={k} y={320} t={s(0, 0.2 + 0.15 * k)} out={s(1, 0.02)} label={['1–42', '43–84', '85–126'][k]} />
      ))}
      <TxH x={960} y={450} t={s(0, 0.6)} out={s(1, 0.02)} tex="\text{total}=3\times(\text{one block})" size={64} center />
      {/* L1 */}
      <Work x={400} y={330} t={s(1, 0.25)} out={s(2, 0)} tex="14=3\times4+2" />
      <MkAt x={1000} y={338} ok={false} t={s(1, 0.4)} size={54} out={s(2, 0)} />
      <Work x={400} y={430} t={s(1, 0.65)} out={s(2, 0)} tex="16=3\times5+1" />
      <MkAt x={1000} y={438} ok={false} t={s(1, 0.8)} size={54} out={s(2, 0)} />
      {/* L2 */}
      <Bar k={0} y={330} t={s(2, 0.15)} out={s(3, 0)} label="1–42" sub="7" />
      <Bar k={1} y={330} t={s(2, 0.3)} out={s(3, 0)} label="43–84" sub="7" />
      <Bar k={2} y={330} t={s(2, 0.55)} out={s(3, 0)} label="85–126" sub="left out" color={RED} dashed />
      <MkAt x={1800} y={296} ok={false} t={s(2, 0.7)} size={50} out={s(3, 0)} />
      <TxH x={560} y={450} t={s(2, 0.6)} out={s(3, 0)} tex="2\times7=14" size={72} />
      <MkAt x={1100} y={456} ok={false} t={s(2, 0.8)} size={60} out={s(3, 0)} />
      {/* L3: 18 - 2 = 16 */}
      <H t={s(3, 0.1)} out={s(4, 0)}>
        <div style={{ position: 'absolute', left: 0, top: 330, width: 1920, display: 'flex', justifyContent: 'center', gap: 18 }}>
          {rng(18).map((i) => (
            <div key={i} style={{ width: 62, height: 62, borderRadius: '50%', background: OK, opacity: i >= 16 ? 1 - ease(f, s(3, 0.5), 14) : 1 }} />
          ))}
        </div>
      </H>
      <TxH x={960} y={450} t={s(3, 0.3)} out={s(4, 0)} tex="18-2=16" size={80} center />
      {/* L4: D */}
      <Work x={260} y={380} t={s(4, 0.1)} out={s(5, 0)} tex="3\times7=21" />
      <MiniGrid t={s(4, 0.35)} out={s(5, 0)} flash={s(4, 0.6)} x={1000} y={300} />
      {/* L5: no zero */}
      <H t={s(5, 0.1)} out={s(6, 0)}>
        <div style={{ position: 'absolute', left: 0, top: 330, width: 1920, display: 'flex', justifyContent: 'center', gap: 28, alignItems: 'center' }}>
          {LOOP.map((v, k) => (
            <div key={k} style={{ width: 100, height: 100, borderRadius: '50%', boxSizing: 'border-box', border: `8px solid ${PUR}`, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900 }}>{v}</div>
          ))}
          <div style={{ width: 100, height: 100, borderRadius: '50%', boxSizing: 'border-box', border: `8px dashed ${RED}`, background: 'rgba(239,67,67,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, color: RED, opacity: ease(f, s(5, 0.55), 10) }}>0</div>
        </div>
        <Tag x={960} y={470} t={0} size={60} color={RED} center>
          no 0 in the loop
        </Tag>
      </H>
      {/* L6: E */}
      <Work x={340} y={290} t={s(6, 0.1)} tex="4\times6=24" />
      {[0, 1, 2, 3].map((k) => (
        <Bar key={k} k={k} x={160 + 420 * k} w={400} y={460} t={s(6, 0.25 + 0.12 * k)} label={['1–42', '43–84', '85–126', '127–168'][k]} color={k === 3 ? RED : OK} dashed={k === 3} />
      ))}
      <Tag x={1620} y={555} t={s(6, 0.7)} size={44} color={RED} center>
        past 126
      </Tag>
    </>
  );
};
const MiniGrid: React.FC<{ t: number; out: number; flash: number; x: number; y: number }> = ({ t, out, flash, x, y }) => {
  const f = useCurrentFrame();
  const fl = pulse(f, flash, 40);
  return (
    <H t={t} out={out}>
      {rng(6).flatMap((r) =>
        rng(7).map((c) => (
          <div key={`${r}${c}`} style={{ position: 'absolute', left: x + c * 80, top: y + r * 56, width: 72, height: 48, boxSizing: 'border-box', borderRadius: 10, border: `3px solid ${c === 6 && fl > 0 ? RED : C.line}`, background: c === 6 ? `rgba(239,67,67,${0.1 + 0.4 * fl})` : C.card }} />
        )),
      )}
      <div style={{ position: 'absolute', left: x + 480, top: y + 340, width: 90, textAlign: 'center', fontSize: 48, fontWeight: 900, color: RED }}>0</div>
    </H>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <H t={0}>
      <VCard x={160} y={200} w={1600} size={58} t1={s(0, 0.55)} t2={s(1, 0.2)} />
    </H>
  );
};

// ---------- variant solution: 4 x 5 table ----------
const VX = (c: number) => 340 + 155 * c;
const VY = (r: number) => 330 + 108 * r;
const VLOOP = [2, 4, 3, 1];
const VHDR = [1, 4, 4, 1, 0];
const VCOL = [1, 2, 3, 4, 0];
const vn = (r: number, c: number) => {
  for (let n = 1; n <= 20; n++) if (n % 4 === (r + 1) % 4 && n % 5 === VCOL[c]) return n;
  return 0;
};
const VMATCH: [number, number][] = [[1, 1], [1, 2], [3, 0], [3, 3]];
const VSol: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const gT = (r: number, c: number) => (r === 1 ? s(3, c === 1 ? 0.42 : 0.52) : s(3, c === 0 ? 0.72 : 0.82));
  return (
    <>
      <H t={s(1, 0.25)}>
        <div style={{ position: 'absolute', left: 20, top: 130, width: 240, textAlign: 'right', fontSize: 34, fontWeight: 800 }}>
          <i>n</i> leaves
        </div>
      </H>
      {VCOL.map((v, c) => (
        <div key={c}>
          <div style={{ position: 'absolute', left: VX(c) - 60, top: 122, width: 120, textAlign: 'center', fontSize: 44, fontWeight: 900, opacity: ease(f, s(0, 0.85), 10) }}>{v}</div>
          <div style={{ position: 'absolute', left: VX(c) - 50, top: 196, width: 100, height: 62, borderRadius: 16, background: ORG, color: INK, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s(1, 0.35 + 0.1 * c), 10), transform: `scale(${1 + 0.18 * pulse(f, s(3, c === 1 || c === 2 ? 0.3 : c === 0 || c === 3 ? 0.62 : 5), 30)})` }}>{VHDR[c]}</div>
        </div>
      ))}
      <H t={s(1, 0.3)}>
        <div style={{ position: 'absolute', left: 20, top: 202, width: 240, textAlign: 'right', fontSize: 34, fontWeight: 800, color: ORT }}>
          <Tex tex="n^2" size={40} color={ORT} /> leaves
        </div>
      </H>
      {VLOOP.map((v, r) => (
        <div key={r} style={{ position: 'absolute', left: 10, top: VY(r) - 24, width: 240, textAlign: 'right', fontSize: 36, fontWeight: 900, color: r === 0 || r === 2 ? (f >= s(4, 0.05) ? GREY : PUR) : PUR, opacity: ease(f, s(0, 0.25 + 0.2 * r), 10), whiteSpace: 'nowrap' }}>
          step {r + 1} → {v}
        </div>
      ))}
      {rng(4).flatMap((r) =>
        rng(5).map((c) => {
          const m = VMATCH.some(([a, b]) => a === r && b === c);
          const green = m && f >= gT(r, c);
          const n = vn(r, c);
          const nq = ease(f, s(2, 0.3 + (0.6 * (n - 1)) / 20), 8);
          const grey = (r === 0 || r === 2) && f >= s(4, 0.05);
          return (
            <div key={`${r}${c}`} style={{ position: 'absolute', left: VX(c) - 70, top: VY(r) - 45, width: 140, height: 90, boxSizing: 'border-box', borderRadius: 16, background: green ? 'rgba(33,196,93,0.22)' : grey ? '#e8eaf0' : C.card, border: `${green ? 6 : 3}px solid ${green ? OK : C.line}`, opacity: ease(f, s(0, 0.3), 10), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 800 }}>
              <span style={{ opacity: nq * (grey ? 0.45 : 1) }}>{n}</span>
              {green && <div style={{ position: 'absolute', right: -14, top: -22 }}><Mk ok size={36} /></div>}
            </div>
          );
        }),
      )}
      {/* side workings */}
      <Work x={1130} y={160} t={s(0, 0.45)} out={s(1, 0.02)} tex="4\times2=8" res={3} size={52} />
      <Work x={1130} y={250} t={s(0, 0.75)} out={s(1, 0.02)} tex="3\times2=6" res={1} size={52} />
      <Work x={1130} y={160} t={s(1, 0.3)} out={s(2, 0.02)} tex="3^2=9" res={4} size={52} color={ORT} />
      <Work x={1130} y={250} t={s(1, 0.6)} out={s(2, 0.02)} tex="4^2=16" res={1} size={52} color={ORT} />
      <TxH x={1130} y={160} t={s(2, 0.05)} out={s(4, 0)} tex="\text{lcm}(4,5)=20" size={60} />
      <Tag x={1130} y={250} t={s(2, 0.35)} out={s(4, 0)} size={52} color={OK}>
        20 numbers, 20 boxes
      </Tag>
      {/* L4 */}
      <Tag x={1130} y={170} t={s(4, 0.15)} out={s(5, 0)} size={50} color={C.muted}>
        step 1 and step 3: no match
      </Tag>
      {/* L5 */}
      <TxH x={1130} y={310} t={s(5, 0.15)} tex="2+2=4" size={64} />
      <TxH x={1130} y={400} t={s(5, 0.4)} tex="60=3\times20" size={64} />
      <TxH x={1130} y={490} t={s(5, 0.78)} tex="3\times4=12" size={72} />
      <BadgeC x={1560} y={700} start={s(5, 1)} value="12" label="answer" />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Strips t0={-30} t1={-29} lineT={-30} lcmT={-30} blockT={-30} y0={-30} />
      <H t={s(1, 0.2)} out={s(2, 0)}>
        <Tx x={960} y={125} tex="6\text{ per block}\times3\text{ blocks}=18" size={76} center />
      </H>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  's1-loop': SLoop,
  's1-fifth': SFifth,
  's1-block': SBlock,
  's1-list': SList,
  's2-grid': SGrid,
  's2-count': SCount,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two cards into one "÷ 7" pill, a "?" box on each side. No 18, no choices.
export const Thumb: React.FC = () => {
  const card = (cx: number, tex: string, col: string, bd: string) => (
    <div style={{ position: 'absolute', left: cx - 130, top: 0, width: 260, height: 170, boxSizing: 'border-box', background: C.card, border: `9px solid ${bd}`, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 30px rgba(30,40,80,0.12)' }}>
      <Tex tex={tex} size={96} color={col} />
    </div>
  );
  const qbox = (cx: number, col: string) => (
    <div style={{ position: 'absolute', left: cx - 100, top: 400, width: 200, height: 170, boxSizing: 'border-box', border: `9px dashed ${col}`, borderRadius: 30, background: 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, color: col }}>?</div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Same', <span key="a" style={{ color: PUR }}>Leftover?</span>]}>
      <div style={{ position: 'relative', width: 620, height: 580 }}>
        {card(150, '5^n', PUR, PUR)}
        {card(470, 'n^5', ORT, ORG)}
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={620} height={580}>
          <line x1={150} y1={186} x2={250} y2={234} stroke={PUR} strokeWidth={10} strokeLinecap="round" />
          <line x1={470} y1={186} x2={370} y2={234} stroke={ORG} strokeWidth={10} strokeLinecap="round" />
          <line x1={260} y1={302} x2={160} y2={372} stroke={PUR} strokeWidth={10} strokeLinecap="round" />
          <polygon points="150,396 136,362 176,364" fill={PUR} />
          <line x1={360} y1={302} x2={460} y2={372} stroke={ORG} strokeWidth={10} strokeLinecap="round" />
          <polygon points="470,396 444,364 484,362" fill={ORG} />
        </svg>
        <div style={{ position: 'absolute', left: 310 - 110, top: 215, width: 220, height: 82, borderRadius: 999, background: OK, color: '#fff', fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 26px rgba(33,196,93,0.4)' }}>÷ 7</div>
        {qbox(150, PUR)}
        {qbox(470, ORG)}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
