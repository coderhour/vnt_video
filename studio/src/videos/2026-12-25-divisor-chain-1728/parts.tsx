import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-divisor-chain-1728';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const CA = '#0cc281'; // a, first
export const CB = '#7b61ff'; // b, middle
export const CC = '#f5a524'; // c, last
export const Svg = Stage;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 64, color = C.ink, w = 900, align = 'center' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, bg = '#fff', size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 56 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

/** Highlight sweep behind inline text, starting at frame `on`. */
export const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 12);
  return <span style={{ background: `linear-gradient(90deg, rgba(245,165,36,0.38) ${p * 100}%, transparent ${p * 100}%)`, borderRadius: 8, padding: '0 6px' }}>{children}</span>;
};


// ---------------------------------------------------------------- divisor-chain pieces
export const CT: Record<number, string> = { 2: '#3c83f6', 3: '#ec4899', 5: '#14b8a6' };
export const CHOICES = ['10', '21', '28', '84', '280'];

/** Prime token (disc with its number). x, y = top-left. */
export const Tok: React.FC<{ x: number; y: number; n: number; start: number; end?: number; s?: number; ring?: string }> = ({ x, y, n, start, end, s = 56, ring }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: '50%', background: CT[n], color: '#fff', fontSize: s * 0.58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${0.6 + 0.4 * o})`, boxShadow: ring ? `0 0 0 5px ${ring}` : undefined }}>
      {n}
    </div>
  );
};

/** Token positions inside a box: groups = [prime, count][], rows of at most `per`, centred on cx. */
export const lay = (cx: number, top: number, groups: [number, number][], s = 56, per = 4, gap = 8) => {
  const out: { n: number; x: number; y: number }[] = [];
  let r = 0;
  for (const [n, c] of groups) {
    for (let k = 0; k < c; k += per) {
      const m = Math.min(per, c - k);
      const x0 = cx - (m * (s + gap) - gap) / 2;
      for (let j = 0; j < m; j++) out.push({ n, x: x0 + j * (s + gap), y: top + 14 + r * (s + gap) });
      r++;
    }
  }
  return out;
};

/** A box (a, b or c) with its letter above and an optional number below. Tokens are drawn separately in page coordinates. */
export const BoxFig: React.FC<{ cx: number; top: number; w?: number; h?: number; letter: string; color: string; start: number; end?: number; num?: string; numColor?: string; content?: React.ReactNode; fs?: number }> = ({ cx, top, w = 300, h = 260, letter, color, start, end, num, numColor, content, fs = 56 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', left: cx - w / 2, top: top - fs - 14, width: w, textAlign: 'center', fontSize: fs, fontWeight: 900, color, lineHeight: 1 }}>{letter}</div>
      <div style={{ position: 'absolute', left: cx - w / 2, top, width: w, height: h, boxSizing: 'border-box', borderRadius: 24, border: `${w < 250 ? 5 : 7}px solid ${color}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, color: C.muted }}>{content}</div>
      {num !== undefined && <div style={{ position: 'absolute', left: cx - w / 2, top: top + h + 14, width: w, textAlign: 'center', fontSize: 64, fontWeight: 900, color: numColor ?? color, lineHeight: 1 }}>{num}</div>}
    </div>
  );
};

/** Arrow from x1 to x2 at height y, drawn in from `start`; optional label above. */
export const Arr: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string; label?: string; labelColor?: string; dash?: boolean; size?: number }> = ({ x1, x2, y, start, end, color = C.muted, label, labelColor, dash, size = 48 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const p = ease(f, start, 16);
  const w = x2 - x1;
  const px = w * p;
  return (
    <>
      <svg style={{ position: 'absolute', left: x1, top: y - 22, opacity: o }} width={w + 4} height={44}>
        <line x1={0} y1={22} x2={Math.max(0, px - 14)} y2={22} stroke={color} strokeWidth={7} strokeLinecap="round" strokeDasharray={dash ? '14 12' : undefined} />
        {p > 0.9 && <polygon points={`${w - 24},6 ${w},22 ${w - 24},38`} fill={color} />}
      </svg>
      {label && <div style={{ position: 'absolute', left: x1, top: y - 66, width: w, textAlign: 'center', fontSize: size, fontWeight: 900, color: labelColor ?? color, opacity: o, whiteSpace: 'nowrap' }}>{label}</div>}
    </>
  );
};

/** Plain number card. */
export const NCard: React.FC<{ cx: number; y: number; w?: number; h?: number; text: string; color: string; start: number; end?: number; size?: number }> = ({ cx, y, w = 150, h = 110, text, color, start, end, size = 64 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 22, border: `6px solid ${color}`, background: '#fff', color, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * 12}px)`, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
      {text}
    </div>
  );
};

/** The five choices (10, 21, 28, 84, 280). `markB` = frame where B turns green; `bad(i)` lights wrong ones red. */
export const Choices5: React.FC<{ x: number; y: number; size?: number; w?: number; gap?: number; show: (i: number) => number; light: (i: number) => number; markB?: number }> = ({ x, y, size = 64, w = 1700, gap = 22, show, light, markB = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap }}>
      {CHOICES.map((c, i) => {
        const o = ease(f, show(i), 12);
        const lit = ease(f, light(i), 8);
        const mk = i === 1 ? ease(f, markB, 10) : 0;
        const col = mk > 0 ? C.green : i === 1 ? C.violet : lit > 0 && markB < NEVER ? C.red : C.violet;
        return (
          <div key={i} style={{ opacity: (0.45 + 0.55 * Math.max(lit, mk)) * o, transform: `scale(${1 + 0.05 * lit + 0.05 * mk})`, background: mk > 0 ? 'rgba(33,196,93,0.14)' : '#fff', border: `5px solid ${lit > 0 || mk > 0 ? col : C.line}`, borderRadius: 20, padding: '4px 24px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: lit > 0 || mk > 0 ? col : C.muted, fontSize: size * 0.7, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

/** The question card in the bank's words. t = [How many, ordered triples, positive integers, abc = N, a divides b, b divides c]. */
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; total?: string; t: number[] }> = ({ x, y, w, size = 54, total = '1728', t }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.6, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0) }}>
      <div><Hl on={t[0]}>How many</Hl> <Hl on={t[1]}>ordered triples <Tex tex="(a,b,c)" size={size + 6} /></Hl> of</div>
      <div><Hl on={t[2]}>positive integers</Hl> satisfy <Hl on={t[3]}><Tex tex={`abc=${total}`} size={size + 6} /></Hl>,</div>
      <div>where <Hl on={t[4]}>a divides b</Hl> and <Hl on={t[5]}>b divides c</Hl>?</div>
    </div>
  );
};

export type PRow = { v: [number, number, number]; t: number; i?: number; red?: boolean; out?: number; note?: string };
/** A list of (a, b, c) counts, one row per entry. Column centres x0, x0 + pitch, x0 + 2 * pitch. */
export const PList: React.FC<{ x0: number; pitch: number; y0: number; rp?: number; size?: number; rows: PRow[]; start: number; end?: number; title?: string; color: string }> = ({ x0, pitch, y0, rp = 72, size = 52, rows, start, end, title, color }) => {
  const f = useCurrentFrame();
  const hdr = win(f, start, end);
  return (
    <>
      {hdr > 0 && (
        <>
          {title && <div style={{ position: 'absolute', left: x0 - 60, top: y0 - 118, width: pitch * 2 + 120, textAlign: 'center', fontSize: 40, fontWeight: 900, color, opacity: hdr, whiteSpace: 'nowrap' }}>{title}</div>}
          {['a', 'b', 'c'].map((l, k) => (
            <div key={l} style={{ position: 'absolute', left: x0 + k * pitch - 40, top: y0 - 66, width: 80, textAlign: 'center', fontSize: 44, fontWeight: 900, color: [CA, CB, CC][k], opacity: hdr }}>{l}</div>
          ))}
        </>
      )}
      {rows.map((r, ri) => {
        const o = win(f, r.t, r.out);
        if (o <= 0) return null;
        const y = y0 + (r.i ?? ri) * rp;
        return (
          <div key={ri} style={{ opacity: o, transform: `translateX(${(1 - o) * 20}px)` }}>
            {r.v.map((n, k) => (
              <div key={k} style={{ position: 'absolute', left: x0 + k * pitch - 40, top: y, width: 80, textAlign: 'center', fontSize: size, fontWeight: 900, color: r.red ? C.red : [CA, CB, CC][k], lineHeight: 1.2 }}>{n}</div>
            ))}
            {r.note && <div style={{ position: 'absolute', left: x0 + 2 * pitch + 60, top: y + 6, fontSize: 40, fontWeight: 900, color: C.red, whiteSpace: 'nowrap' }}>{r.note}</div>}
          </div>
        );
      })}
    </>
  );
};

/** A vertical bracket spanning rows y1..y2 at x with a label on its right. */
export const Brace: React.FC<{ x: number; y1: number; y2: number; start: number; end?: number; label: string; color?: string; size?: number }> = ({ x, y1, y2, start, end, label, color = C.green, size = 44 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y1, width: 14, height: y2 - y1, borderRight: `6px solid ${color}`, borderTop: `6px solid ${color}`, borderBottom: `6px solid ${color}`, borderRadius: '0 12px 12px 0', opacity: o, boxSizing: 'border-box' }} />
      <div style={{ position: 'absolute', left: x + 28, top: (y1 + y2) / 2 - size * 0.62, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', opacity: o }}>{label}</div>
    </>
  );
};

/** A chain row: three number cards joined by arrows. `mul` labels the arrows, `bad` makes the first arrow red and dashed. */
export const Chain: React.FC<{ y: number; vals: string[]; mul?: string[]; bad?: boolean; start: number; end?: number; x0?: number; cw?: number; gap?: number }> = ({ y, vals, mul, bad, start, end, x0 = 150, cw = 170, gap = 150 }) => {
  const cxs = [0, 1, 2].map((k) => x0 + cw / 2 + k * (cw + gap));
  return (
    <>
      {vals.map((v, k) => <NCard key={k} cx={cxs[k]} y={y} w={cw} h={100} text={v} color={[CA, CB, CC][k]} start={start + k * 4} end={end} size={58} />)}
      {[0, 1].map((k) => (
        <Arr key={k} x1={cxs[k] + cw / 2 + 12} x2={cxs[k + 1] - cw / 2 - 12} y={y + 50} start={start + 14 + k * 6} end={end} color={bad && k === 0 ? C.red : C.muted} dash={bad && k === 0} label={mul ? mul[k] : undefined} size={40} />
      ))}
    </>
  );
};
void [Svg, Hl];
