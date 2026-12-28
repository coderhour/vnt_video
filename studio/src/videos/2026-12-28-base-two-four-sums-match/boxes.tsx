import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { C } from '../../lib/theme';
import { NEVER, RED } from './parts';

export const BW = 84; // bit box width
export const BG = 8; // gap inside a pair
export const PS = 200; // pair stride
export const PW = 2 * BW + BG; // pair / digit box width (176)
export const X0 = 472; // left edge of a 5-pair row
export const PUR = C.violet;
export const GRN = C.primary;
export const BIG = C.amber; // the one accent for "big digits" (2 or 3)
export const GREYF = '#e6e8ee';
export const GREYT = '#8a91a0';

export const dx = (k: number, x0 = X0) => x0 + k * PS;
export const bx = (j: number, x0 = X0) => x0 + Math.floor(j / 2) * PS + (j % 2) * (BW + BG);

export const DIG = ['3', '2', '2', '1', '0'];
export const BITS = [1, 1, 1, 0, 1, 0, 0, 1, 0, 0];

const useVis = (start: number, out?: number) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 12);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return { f, o, tr: s.transform as string };
};

export const Bx: React.FC<{ x: number; y: number; w: number; h: number; text?: React.ReactNode; border: string; fill?: string; color?: string; size?: number; start?: number; out?: number; dashed?: boolean; glow?: string }> = ({ x, y, w, h, text, border, fill = '#fff', color = C.ink, size = 60, start = -100, out, dashed, glow }) => {
  const { o, tr } = useVis(start, out);
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 18, border: `6px ${dashed ? 'dashed' : 'solid'} ${border}`, background: dashed ? 'transparent' : fill, color, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', opacity: o, transform: tr, boxShadow: glow ? `0 0 0 9px ${glow}` : undefined }}>
      {text}
    </div>
  );
};

type Kind = 'big' | 'small';

/** Row of base-4 digit boxes (purple outline). */
export const Row4: React.FC<{ y: number; h?: number; size?: number; texts: string[]; kinds?: Kind[]; start: (k: number) => number; out?: number; codedAt?: (k: number) => number; glowAt?: (k: number) => number; redAt?: (k: number) => number; swap?: (k: number) => [number, string] | undefined; xs?: number[]; w?: number; dashed?: boolean }> = ({ y, h = 120, size = 64, texts, kinds, start, out, codedAt, glowAt, redAt, swap, xs, w = PW, dashed }) => {
  const f = useCurrentFrame();
  return (
    <>
      {texts.map((tx, k) => {
        const sw = swap?.(k);
        const text = sw && f >= sw[0] ? sw[1] : tx;
        const kind: Kind = kinds ? kinds[k] : parseInt(tx, 10) >= 2 ? 'big' : 'small';
        const coded = codedAt ? f >= codedAt(k) : false;
        const red = redAt ? f >= redAt(k) : false;
        const glow = glowAt && f >= glowAt(k) ? (kind === 'big' ? 'rgba(245,159,10,0.38)' : 'rgba(60,131,246,0.28)') : undefined;
        let fill = '#fff';
        let color: string = C.ink;
        if (coded) [fill, color] = kind === 'big' ? [BIG, '#fff'] : [GREYF, GREYT];
        if (red) [fill, color] = ['#fff', RED];
        return <Bx key={k} x={xs ? xs[k] : dx(k)} y={y} w={w} h={h} text={text} border={red ? RED : PUR} fill={fill} color={color} size={size} start={start(k)} out={out} dashed={dashed} glow={glow} />;
      })}
    </>
  );
};

/** Row of binary digit boxes (green outline). */
export const Row2: React.FC<{ y: number; h?: number; size?: number; vals: (number | string)[]; start: (j: number) => number; out?: number; litAt?: (j: number) => number; xs?: number[]; w?: number; dashed?: boolean }> = ({ y, h = 100, size = 56, vals, start, out, litAt, xs, w = BW, dashed }) => {
  const f = useCurrentFrame();
  return (
    <>
      {vals.map((v, j) => {
        const lit = litAt ? f >= litAt(j) : false;
        return <Bx key={j} x={xs ? xs[j] : bx(j)} y={y} w={w} h={h} text={dashed ? '' : String(v)} border={GRN} fill={lit ? GRN : '#fff'} color={lit ? '#fff' : String(v) === '1' ? C.ink : '#b0b6c3'} size={size} start={start(j)} out={out} dashed={dashed} />;
      })}
    </>
  );
};

/** Spot s (even = right half of a pair, odd = left half) of a row of `pairs` pairs starting at xb. */
export const sx = (s: number, xb: number, pairs: number) => xb + (pairs - 1 - Math.floor(s / 2)) * PS + (s % 2 === 1 ? 0 : BW + BG);

/** Row of light switches for the given spots. on(spot): true/false, null = undecided. */
export const SwitchRow: React.FC<{ y: number; spots: number[]; xb: number; pairs: number; on: (spot: number) => boolean | null; start: (spot: number) => number; tintAt?: (spot: number) => [number, string] | undefined; labelAt: (spot: number) => number; ringAt?: (spot: number) => number; slide?: (spot: number) => number; out?: number }> = ({ y, spots, xb, pairs, on, start, tintAt, labelAt, ringAt, slide, out }) => {
  const f = useCurrentFrame();
  return (
    <>
      {spots.map((spot) => {
        const x = sx(spot, xb, pairs);
        const st = on(spot);
        const tint = tintAt?.(spot);
        const tc = tint && f >= tint[0] ? tint[1] : undefined;
        const ring = ringAt && f >= ringAt(spot);
        const sv = fadeUp(f, start(spot), 12);
        const lv = fadeUp(f, labelAt(spot), 12);
        const o = out === undefined ? 1 : 1 - ease(f, out, 10);
        const sl = slide ? (1 - ease(f, slide(spot), 16)) * -160 : 0;
        return (
          <div key={spot} style={{ opacity: o, transform: `translateX(${sl}px)` }}>
            {(sv.opacity as number) > 0.01 && (
              <div style={{ position: 'absolute', left: x, top: y, width: BW, height: 150, boxSizing: 'border-box', borderRadius: 42, background: st === true ? GRN : st === false ? '#d5d9e3' : GREYF, border: `7px solid ${tc ?? 'transparent'}`, boxShadow: ring ? '0 0 0 10px rgba(245,159,10,0.5)' : undefined, opacity: sv.opacity, transform: sv.transform }}>
                <div style={{ position: 'absolute', left: 4, width: 62, height: 62, borderRadius: '50%', background: '#fff', top: st === true ? 4 : st === false ? 64 : 34, boxShadow: '0 3px 8px rgba(0,0,0,0.2)' }} />
              </div>
            )}
            {(lv.opacity as number) > 0.01 && (
              <div style={{ position: 'absolute', left: x + BW / 2 - 36, top: y + 168, width: 72, height: 72, borderRadius: '50%', background: tc ? tc : '#fff', color: tc ? '#fff' : C.ink, border: `4px solid ${tc ?? C.line}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, opacity: lv.opacity, transform: lv.transform }}>{spot}</div>
            )}
          </div>
        );
      })}
    </>
  );
};

/** Faint bracket under each pair of a row. */
export const PairBrackets: React.FC<{ y: number; n: number; x0: number; start: (p: number) => number; out?: number; color?: string; thick?: number }> = ({ y, n, x0, start, out, color = GRN, thick = 6 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n / 2 }, (_, p) => {
        const s = ease(f, start(p), 12);
        const o = s * (out === undefined ? 1 : 1 - ease(f, out, 10));
        if (o <= 0.01) return null;
        return <div key={p} style={{ position: 'absolute', left: x0 + p * PS, top: y, width: PW * s, height: 22, boxSizing: 'border-box', borderLeft: `${thick}px solid ${color}`, borderRight: `${thick}px solid ${color}`, borderBottom: `${thick}px solid ${color}`, borderRadius: '0 0 14px 14px', opacity: o }} />;
      })}
    </>
  );
};

export { NEVER };
