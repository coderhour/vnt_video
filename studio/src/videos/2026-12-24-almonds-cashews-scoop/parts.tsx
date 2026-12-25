import { useCurrentFrame } from 'remotion';
import { ease, fadeTo } from '../../lib/anim';
import { C } from '../../lib/theme';
import { Chip, FB, MUTED, RED } from './kit';

export const ALM = '#a8643a'; // almonds
export const CAS = '#f2d9a2'; // cashews
export const CAS_INK = '#b07d12';
export const OUT = '#8a6d3b';

type Kind = 'almond' | 'cashew' | 'peanut' | 'raisin';

const Nut: React.FC<{ kind: Kind; x: number; y: number; r: number }> = ({ kind, x, y, r }) => {
  const t = `translate(${x} ${y}) rotate(${r}) scale(1.35)`;
  if (kind === 'almond') return <path transform={t} d="M-15 0 C-8 -13 10 -13 16 -1 C10 11 -8 12 -15 0Z" fill={ALM} stroke="#6b3b1c" strokeWidth={2.2} />;
  if (kind === 'cashew') return <path transform={t} d="M-15 -2 C-12 -14 12 -14 15 2 C16 10 8 12 6 6 C4 -2 -6 -1 -9 8 C-13 9 -16 4 -15 -2Z" fill={CAS} stroke={OUT} strokeWidth={2.2} />;
  if (kind === 'peanut')
    return (
      <g transform={t} fill="#d9a769" stroke="#8a5a22" strokeWidth={2.2}>
        <ellipse cx={-7} cy={0} rx={9} ry={8} />
        <ellipse cx={7} cy={0} rx={9} ry={8} />
      </g>
    );
  return <ellipse transform={t} rx={11} ry={8} fill="#5b3a6e" stroke="#33203f" strokeWidth={2} />;
};

const place = (na: number, nb: number, ka: Kind, kb: Kind, seed: number) => {
  let s = seed;
  const rnd = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
  const kinds: Kind[] = [...Array(na).fill(ka), ...Array(nb).fill(kb)];
  for (let i = kinds.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [kinds[i], kinds[j]] = [kinds[j], kinds[i]];
  }
  return kinds.map((k) => {
    let x = 0, y = 0;
    do {
      x = 70 + rnd() * 220;
      y = 150 + rnd() * 210;
    } while (((x - 180) / 112) ** 2 + ((y - 255) / 100) ** 2 > 1);
    return { k, x, y, r: rnd() * 180 };
  });
};

const Fade: React.FC<{ x: number; y: number; start?: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end, children }) => {
  const f = useCurrentFrame();
  const o = (start === undefined ? 1 : ease(f, start, 12)) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.001) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o }}>{children}</div>;
};

/** Cloth bag of mixed nuts, 360x420 at scale 1. Decoration only (no weights drawn). */
export const Bag: React.FC<{ x: number; y: number; s?: number; start?: number; end?: number; mix?: 'nuts' | 'snack' }> = ({ x, y, s = 1, start, end, mix = 'nuts' }) => {
  const nuts = mix === 'nuts' ? place(16, 10, 'almond', 'cashew', 7) : place(18, 9, 'peanut', 'raisin', 11);
  return (
    <Fade x={x} y={y} start={start} end={end}>
      <svg width={360 * s} height={420 * s} viewBox="0 0 360 420">
        <path d="M60 120 C15 200 5 300 40 365 Q180 415 320 365 C355 300 345 200 300 120 Z" fill="#e6d3ae" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
        <path d="M95 55 L265 55 L300 120 L60 120 Z" fill="#d8c096" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
        <rect x={72} y={104} width={216} height={18} rx={9} fill="#a8643a" stroke="#6b3b1c" strokeWidth={4} />
        {nuts.map((n, i) => <Nut key={i} kind={n.k} x={n.x} y={n.y} r={n.r} />)}
      </svg>
    </Fade>
  );
};

/** Metal scoop (bowl + handle), 260x220 at scale 1, with a few nuts in it. */
export const Scoop: React.FC<{ x: number; y: number; s?: number; start?: number; end?: number; mix?: 'nuts' | 'snack' }> = ({ x, y, s = 1, start, end, mix = 'nuts' }) => {
  const [a, b]: Kind[] = mix === 'nuts' ? ['almond', 'cashew'] : ['peanut', 'raisin'];
  return (
    <Fade x={x} y={y} start={start} end={end}>
      <svg width={260 * s} height={220 * s} viewBox="0 0 260 220">
        <path d="M150 100 L235 25" stroke="#5b6573" strokeWidth={16} strokeLinecap="round" />
        <path d="M10 95 H160 Q160 200 85 200 Q10 200 10 95Z" fill="#b7bfca" stroke="#5b6573" strokeWidth={6} strokeLinejoin="round" />
        <Nut kind={a} x={45} y={90} r={20} />
        <Nut kind={b} x={80} y={84} r={-30} />
        <Nut kind={a} x={115} y={90} r={160} />
        <Nut kind={a} x={62} y={118} r={70} />
        <Nut kind={b} x={100} y={120} r={200} />
        <Nut kind={a} x={132} y={116} r={-20} />
      </svg>
    </Fade>
  );
};

export const Arrow: React.FC<{ x: number; y: number; w: number; dir?: 1 | -1; color?: string; start: number; end?: number }> = ({ x, y, w, dir = 1, color = C.ink, start, end }) => (
  <Fade x={x} y={y} start={start} end={end}>
    <svg width={w} height={60} viewBox={`0 0 ${w} 60`} style={{ transform: dir === -1 ? 'scaleX(-1)' : undefined }}>
      <path d={`M6 30 H${w - 24}`} stroke={color} strokeWidth={10} strokeLinecap="round" />
      <path d={`M${w - 40} 8 L${w - 6} 30 L${w - 40} 52`} stroke={color} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </Fade>
);

/** A weight segment / part box: wipes in from the left. `ghost` = dashed outline only. */
export const Seg: React.FC<{ x: number; y: number; w: number; h: number; c: string; start: number; end?: number; text?: string; tc?: string; size?: number; ghost?: boolean; ring?: number; ringColor?: string; label?: string; labelStart?: number; wEnd?: [number, number, number] }> = ({ x, y, w, h, c, start, end, text, tc = '#fff', size = 48, ghost, ring, ringColor = C.violet, label, labelStart, wEnd }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.001) return null;
  const ww = wEnd ? w + (wEnd[2] - w) * ease(f, wEnd[0], wEnd[1] - wEnd[0]) : w;
  const r = ring !== undefined ? ease(f, ring, 8) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: ww, height: h, opacity: o, boxSizing: 'border-box', background: ghost ? 'transparent' : c, border: ghost ? `5px dashed ${CAS_INK}` : `4px solid #fff`, borderRadius: 14, boxShadow: r > 0 ? `0 0 0 ${8 * r}px ${ringColor}` : '0 4px 12px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: tc, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scaleX(${0.4 + 0.6 * ease(f, start, 10)})`, transformOrigin: 'left center' }}>
      {text}
      {label && <span style={{ opacity: ease(f, labelStart ?? start, 8) }}>{label}</span>}
    </div>
  );
};

/** Bracket opening upward, with a text under it (centered on x). */
export const Brace: React.FC<{ x: number; y: number; w: number; text: string; color: string; start: number; end?: number; size?: number }> = ({ x, y, w, text, color, start, end, size = 48 }) => (
  <FB x={x} y={y} start={start} end={end} w={w} align="center">
    <svg width={w} height={18} viewBox={`0 0 ${w} 18`} style={{ display: 'block' }}>
      <path d={`M3 0 V13 H${w - 3} V0`} stroke={color} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    <div style={{ fontSize: size, fontWeight: 900, color, textAlign: 'center', whiteSpace: 'nowrap', lineHeight: 1.2 }}>{text}</div>
  </FB>
);

/** Scoop as n part boxes (a almonds, rest cashews). */
export const Parts: React.FC<{ x: number; y: number; b: number; a: number; n: number; start: number; end?: number; step?: number; labels?: string; labelStart?: number; ghostRest?: boolean; ring?: number; ac?: string; cc?: string }> = ({ x, y, b, a, n, start, end, step = 3, labels, labelStart, ghostRest, ring, ac = ALM, cc = CAS }) => (
  <>
    {Array.from({ length: n }, (_, i) => (
      <Seg key={i} x={x + i * b} y={y} w={b} h={b} c={i < a ? ac : cc} start={start + i * step} end={end} ghost={ghostRest && i >= a} label={labels} labelStart={labelStart} tc={i < a ? '#fff' : '#5a4310'} ring={i < a ? ring : undefined} />
    ))}
  </>
);

export { Chip, MUTED, RED };
