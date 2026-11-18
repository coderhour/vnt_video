import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { EN_LINES } from './en_lines';

export const SLUG = '2026-11-12-divisibility-3-9-11-zh';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// One colour per quantity, the whole video, figure AND KaTeX.
export const VIO = C.violet; // modulus / divisor
export const BLU = C.blue; // the number being tested
export const GRN = C.primary; // stand-in: digit sums, alternating sums, remainders; "+" places
export const AMB = C.amber; // "−" places
export const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
export const tD = (s: string) => cl('#7b61ff', s);
export const tN = (s: string) => cl('#3c83f6', s);
export const tS = (s: string) => cl('#0cc281', s);
export const tA = (s: string) => cl('#f59f0a', s);
export const tR = (s: string) => cl('#ef4343', s);
export const SLATE = '#9aa3b5';
export const NEUTRAL = '#e3e6ee';

export const F = (f: number, a: number, d = 12) => ease(f, a, d);
export const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

/** Frame where `phrase` starts inside line i (character-fraction estimate of the spoken position). */
export const cue = (scene: Scene, i: number, phrase: string, shift = 0) => {
  const l = scene.lines[i];
  if (!l) return scene.frames;
  const txt = l.text.replace(/<[^>]*>/g, '').toLowerCase();
  const k = txt.indexOf(phrase.toLowerCase());
  if (k >= 0) return at(scene, i, Math.min(1, Math.max(0, (k + shift) / txt.length)));
  // Chinese cut: an English phrase keeps its relative place in the line.
  const en = (EN_LINES[scene.id]?.[i] ?? '').toLowerCase();
  const j = en.indexOf(phrase.toLowerCase());
  if (j < 0) throw new Error(`cue: "${phrase}" not in line ${i} of ${scene.id}`);
  return at(scene, i, Math.min(1, Math.max(0, (j + shift) / en.length)));
};

export const Chime: React.FC<{ at: number }> = ({ at: from }) => (
  <Sequence from={Math.max(0, from)} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- panel helpers (HTML over the stage) ----------

export const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 1000, size = 56, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: op }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** A working row from tokens; each token appears at its own frame (`at`), so a result lands on its spoken word. */
export type Tok = { tex: string; at?: number; color?: string; ul?: string; strike?: number };
export const Rw: React.FC<{ x?: number; y: number; toks: Tok[]; size?: number; out?: number; start?: number }> = ({ x = 1000, y, toks, size = 56, out, start }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (fo <= 0) return null;
  const first = start ?? toks[0].at ?? 0;
  if (f < first - 1) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap', opacity: fo }}>
      {toks.map((t, i) => {
        const sh = t.at === undefined ? 1 : ease(f, t.at, 9);
        const st = t.strike === undefined ? 0 : ease(f, t.strike, 10);
        return (
          <span key={i} style={{ position: 'relative', display: 'inline-block', padding: '0 7px', opacity: sh * (1 - 0.6 * st), transform: `translateY(${(1 - sh) * 18}px)`, borderBottom: t.ul ? `7px solid ${t.ul}` : undefined }}>
            <Tex tex={t.tex} size={size} color={t.color ?? C.ink} />
            {st > 0 && <span style={{ position: 'absolute', left: 4, top: '50%', height: 7, width: `calc(${st * 100}% - 8px)`, background: C.red, borderRadius: 4 }} />}
          </span>
        );
      })}
    </div>
  );
};

export const Say: React.FC<{ x: number; y: number; start: number; out?: number; w?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, out, w = 900, size = 50, color = C.ink, weight = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, ...s, opacity: op }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; out?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, out, color, size = 42, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...s, opacity: op }}>
      {children}
    </div>
  );
};

/** Chip centred on (cx, cy); pops at `start`; `bg` can change (e.g. grey for a fact that is not a mistake). */
export const CChip: React.FC<{ cx: number; cy: number; start: number; out?: number; bg?: string; fg?: string; size?: number; w?: number; flip?: boolean; children: React.ReactNode }> = ({ cx, cy, start, out, bg = VIO, fg = '#fff', size = 48, w, flip, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  const op = Math.min(1, p * 2) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0 || f < start - 1) return null;
  return (
    <div style={{ position: 'absolute', left: cx, top: cy, transform: `translate(-50%,-50%) ${flip ? `scaleX(${Math.max(0.02, p)})` : `scale(${Math.max(0.02, p)})`}`, opacity: op, background: bg, color: fg, borderRadius: 999, padding: '4px 26px', minWidth: w, textAlign: 'center', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; out?: number; grey?: boolean }> = ({ x, y, ok, start, out, grey }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <svg width={54} height={54} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={grey ? '#b8bdc9' : ok ? C.primary : C.red} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

// ---------- Figure P: the place chart ----------

export const PX4 = [300, 470, 640, 810];
export const PY = 380;
export const PLACES = ['1000', '100', '10', '1'];

type PCProps = {
  cx?: number[];
  cy?: number;
  digits?: string[];
  dAt?: number[]; // frame each digit drops in
  labels?: string[];
  labAt?: number;
  w?: number;
  h?: number;
  dsize?: number;
  ul?: (number | undefined)[]; // frame an amber underline appears under that digit
  digitColor?: string[];
  o?: number;
  cellAt?: number;
  labSize?: number;
  noCells?: boolean;
};
export const PlaceChart: React.FC<PCProps> = ({ cx = PX4, cy = PY, digits, dAt, labels = PLACES, labAt = -99, w = 150, h = 170, dsize = 110, ul, digitColor, o = 1, cellAt = -99, labSize = 40, noCells }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      <g opacity={noCells ? 0 : o * ease(f, cellAt, 8)}>
        {cx.map((x, i) => (
          <g key={i}>
            <rect x={x - w / 2} y={cy - h / 2} width={w} height={h} rx={20} fill={C.card} stroke={C.line} strokeWidth={4} />
            {labels[i] !== undefined && (
              <text x={x} y={cy - h / 2 - 26} fontSize={labSize} fontWeight={800} fill={C.muted} textAnchor="middle" opacity={ease(f, labAt, 10)}>
                {labels[i]}
              </text>
            )}
          </g>
        ))}
      </g>
      <g opacity={o}>
        {digits?.map((d, i) => {
          const p = ease(f, dAt?.[i] ?? -99, 12);
          const u = ul?.[i] === undefined ? 0 : ease(f, ul[i] as number, 10);
          return (
            <g key={i} opacity={p}>
              <text x={cx[i]} y={cy + dsize * 0.36 - (1 - p) * 70} fontSize={dsize} fontWeight={900} fill={digitColor?.[i] ?? BLU} textAnchor="middle">
                {d}
              </text>
              {u > 0 && <rect x={cx[i] - 44} y={cy + h / 2 - 28} width={88 * u} height={8} rx={4} fill={AMB} />}
            </g>
          );
        })}
      </g>
    </Stage>
  );
};

// ---------- Figure B: the bars (10 = 9 + 1, 10 = 11 - 1) ----------

export const Bars: React.FC<{ kind: 'nine' | 'eleven'; x0?: number; y?: number; u?: number; start: number; out?: number; pulseAt?: [number, number]; lab?: number; o?: number; labelsOn?: boolean }> = ({ kind, x0 = 220, y = 200, u = 54, start, out, pulseAt, lab = 50, o = 1, labelsOn = true }) => {
  const f = useCurrentFrame();
  const fo = (out === undefined ? 1 : 1 - ease(f, out, 10)) * o;
  if (fo <= 0) return null;
  const n = kind === 'nine' ? 10 : 11;
  const cs = u - 4;
  const half = cs / 2;
  const bx = (i: number) => x0 + i * u;
  const nineEnd = kind === 'nine' ? 9 : 11;
  const lastA = ease(f, start + 10 * 3 + 6, 10);
  const pl = pulseAt ? pulse(f, pulseAt[0], pulseAt[1]) : 0;
  return (
    <Stage>
      <g opacity={fo}>
        {Array.from({ length: n }, (_, i) => {
          const p = ease(f, start + i * 3, 8);
          const last = i === n - 1;
          if (kind === 'eleven' && last) return null;
          const fill = kind === 'nine' ? (last ? 'rgba(12,194,129,0.35)' : C.violetSoft) : NEUTRAL;
          const stroke = kind === 'nine' ? (last ? GRN : VIO) : SLATE;
          return <rect key={i} x={bx(i)} y={y - half} width={cs} height={cs} rx={7} fill={fill} stroke={stroke} strokeWidth={4} opacity={p} />;
        })}
        {kind === 'eleven' && (
          <rect x={bx(10)} y={y - half} width={cs} height={cs} rx={7} fill="rgba(245,159,10,0.16)" stroke={AMB} strokeWidth={5 + 3 * pl} strokeDasharray="10 8" opacity={ease(f, start + 10 * 3, 8)} />
        )}
        <g opacity={ease(f, start + nineEnd * 3 - 6, 10)}>
          <path d={`M ${bx(0)} ${y - half - 14} v -16 H ${bx(nineEnd - 1) + cs} v 16`} fill="none" stroke={VIO} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
          {labelsOn && (
            <text x={(bx(0) + bx(nineEnd - 1) + cs) / 2} y={y - half - 50} fontSize={lab} fontWeight={900} fill={VIO} textAnchor="middle">
              {nineEnd}
            </text>
          )}
        </g>
        {labelsOn && kind === 'nine' && (
          <text x={bx(9) + cs / 2} y={y + half + 46} fontSize={lab} fontWeight={900} fill={GRN} textAnchor="middle" opacity={lastA}>
            +1
          </text>
        )}
        {labelsOn && kind === 'eleven' && (
          <text x={bx(10) + cs / 2} y={y + half + 46} fontSize={lab} fontWeight={900} fill={AMB} textAnchor="middle" opacity={lastA}>
            −1
          </text>
        )}
      </g>
    </Stage>
  );
};

/** Pill shown top right through proof1–proof3: the swap rule. */
export const SwapRule: React.FC<{ start: number; out?: number }> = ({ start, out }) => (
  <Tag x={1000} y={105} start={start} out={out} color={VIO} size={38}>
    在 + 和 × 里，可以把数换成与它 ≡ 的数
  </Tag>
);
