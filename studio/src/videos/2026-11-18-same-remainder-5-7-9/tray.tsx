import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { C } from '../../lib/theme';
import { GRN, GREY, TINT_EDGE, ERR } from './parts';

export const COOKIE = '#e0aa6a';
export const COOKIE_EDGE = '#b9854a';

/** A row of cookie dots (n of them) laid out in rows of 3, centred in a w×h box. */
export const Dots: React.FC<{ n: number; r?: number; edge?: string; w: number; h: number }> = ({ n, r = 12, edge = COOKIE_EDGE, w, h }) => {
  const cols = Math.min(3, n);
  const rows = Math.ceil(n / 3);
  const gap = r * 2.7;
  return (
    <svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0 }}>
      {Array.from({ length: n }, (_, i) => {
        const rowN = i >= rows * 3 - 3 && n % 3 ? n % 3 : 3;
        const rr = Math.floor(i / 3);
        const cc = i % 3;
        const cx = w / 2 + (cc - (Math.min(rowN, cols) - 1) / 2) * gap;
        const cy = h / 2 + (rr - (rows - 1) / 2) * gap;
        return <circle key={i} cx={cx} cy={cy} r={r} fill={COOKIE} stroke={edge} strokeWidth={3} />;
      })}
    </svg>
  );
};

/** The leftover dish: green outline circle, holding "?" / "0" / some cookies. */
export const Dish: React.FC<{ cx: number; cy: number; r?: number; text?: string; cookies?: number; start?: number; glow?: boolean; textColor?: string; ring?: string }> = ({
  cx, cy, r = 65, text, cookies = 0, start, glow, textColor = C.ink, ring = GRN,
}) => {
  const f = useCurrentFrame();
  const o = start === undefined ? 1 : ease(f, start, 12);
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: cx - r, top: cy - r, width: 2 * r, height: 2 * r, borderRadius: '50%', border: `${Math.max(5, r / 10)}px solid ${ring}`, boxSizing: 'border-box', background: '#fff', opacity: o, boxShadow: glow ? '0 0 0 10px rgba(12,194,129,0.3)' : undefined }}>
      {text && <div style={{ position: 'absolute', inset: 0, textAlign: 'center', lineHeight: `${2 * r - 12}px`, fontSize: r * 1.1, fontWeight: 900, color: textColor }}>{text}</div>}
      {cookies > 0 && <Dots n={cookies} r={r * 0.2} w={2 * r - 12} h={2 * r - 12} />}
    </div>
  );
};

export const TW = 500; // tray width
export const TH = 212; // tray height (centre = TH / 2)
export const DISH_DX = 165; // dish centre relative to the tray centre
export const DISH_DY = 16;

/** A schematic packing tray: label, two boxes with the N cookies, "…", and a leftover dish. (cx, cy) = tray centre. */
export const Tray: React.FC<{
  cx: number; cy: number; n: number; scale?: number; start?: number; end?: number; o?: number; glow?: boolean; dish?: string; dishCookies?: number; emptyBoxes?: boolean; label?: string; dishColor?: string; noLabel?: boolean;
}> = ({ cx, cy, n, scale = 1, start, end, o = 1, glow, dish = '?', dishCookies = 0, emptyBoxes, label, dishColor, noLabel }) => {
  const f = useCurrentFrame();
  const a = (start === undefined ? 1 : ease(f, start, 14)) * (end === undefined ? 1 : 1 - ease(f, end, 10)) * o;
  if (a < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: cx - TW / 2, top: cy - TH / 2, width: TW, height: TH, transform: `scale(${scale})`, opacity: a }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 30, background: C.card, boxShadow: glow ? '0 0 0 9px rgba(12,194,129,0.35), 0 6px 24px rgba(30,40,80,0.10)' : '0 6px 24px rgba(30,40,80,0.08)' }} />
      {!noLabel && <div style={{ position: 'absolute', left: 0, right: 0, top: 8, textAlign: 'center', fontSize: 44, fontWeight: 800, color: C.ink, whiteSpace: 'nowrap' }}>{label ?? `boxes of ${n}`}</div>}
      {[0, 1].map((k) => (
        <div key={k} style={{ position: 'absolute', left: 28 + k * 136, top: 66, width: 120, height: 120, borderRadius: 20, background: emptyBoxes ? 'rgba(154,163,173,0.10)' : '#fbf3e6', border: `5px ${emptyBoxes ? 'dashed' : 'solid'} ${emptyBoxes ? '#c4cad6' : TINT_EDGE[1]}`, boxSizing: 'border-box' }}>
          {!emptyBoxes && <Dots n={n} w={110} h={110} />}
        </div>
      ))}
      <div style={{ position: 'absolute', left: 300, top: 80, width: 56, textAlign: 'center', fontSize: 64, fontWeight: 900, color: GREY, lineHeight: '64px' }}>…</div>
      <Dish cx={TW / 2 + DISH_DX} cy={TH / 2 + DISH_DY} text={dish === '' ? undefined : dish} cookies={dishCookies} glow={glow} ring={dishColor ?? GRN} />
    </div>
  );
};

/** Red cross over a point. */
export const Cross: React.FC<{ x: number; y: number; size?: number; start: number }> = ({ x, y, size = 90, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p < 0.01) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, opacity: p, transform: `scale(${0.6 + 0.4 * p})` }}>
      <circle cx={27} cy={27} r={27} fill={ERR} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
};

/** A dashed bracket under a list of x positions, with a label ("same"). */
export const SameBracket: React.FC<{ xs: number[]; y: number; start: number; end?: number; label?: string; size?: number }> = ({ xs, y, start, end, label = 'same', size = 52 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  const x1 = xs[0];
  const x2 = xs[xs.length - 1];
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o, pointerEvents: 'none' }}>
        <path d={`M ${x1} ${y} v 34 H ${x2} v -34 ${xs.slice(1, -1).map((x) => `M ${x} ${y} v 34`).join(' ')}`} fill="none" stroke={C.violet} strokeWidth={6} strokeDasharray="14 12" strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', left: (x1 + x2) / 2, top: y + 48, transform: 'translateX(-50%)', fontSize: size, fontWeight: 900, color: C.violet, opacity: o }}>{label}</div>
    </>
  );
};
