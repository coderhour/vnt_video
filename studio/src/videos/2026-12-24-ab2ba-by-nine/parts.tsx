import { staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { DTile, GRN, NEVER, VIO } from '../2026-11-15-abcabc-div-88/parts';

export const SLUG = '2026-12-24-ab2ba-by-nine';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const TW = 120;
export const TH = 150;
export const STEP = 170;
const COL = [VIO, GRN, C.muted, GRN, VIO];
export type TRing = { t: number; end?: number; c?: string };

/** The five digit tiles A B m B A (A violet, B green, middle grey). alt (digits) morphs in by altP; plus = the "+" signs between. */
export const Tiles: React.FC<{ x: number; y: number; s?: number; mid?: string; alt?: string[]; altP?: number; plus?: number; o?: number; rings?: Record<number, TRing>; fs?: number }> = ({
  x, y, s = 1, mid = '2', alt, altP = 0, plus = 0, o = 1, rings = {}, fs = 96,
}) => {
  const f = useCurrentFrame();
  const letters = ['A', 'B', mid, 'B', 'A'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 5 * STEP, transform: `scale(${s})`, transformOrigin: '0 0', opacity: o }}>
      {letters.map((l, i) => {
        const r = rings[i];
        const rp = r ? ease(f, r.t, 8) * (r.end === undefined ? 1 : 1 - ease(f, r.end, 8)) : 0;
        return (
          <DTile key={i} x={i * STEP} y={0} w={TW} h={TH} border={rp > 0.5 ? r!.c ?? COL[i] : C.line}>
            <div style={{ position: 'absolute', opacity: 1 - altP }}><Tex tex={i === 2 ? l : `\\mathbf{${l}}`} size={fs} color={COL[i]} /></div>
            {alt && <div style={{ position: 'absolute', opacity: altP }}><Tex tex={alt[i]} size={fs} color={COL[i]} /></div>}
          </DTile>
        );
      })}
      {plus > 0 && [0, 1, 2, 3].map((i) => (
        <div key={i} style={{ position: 'absolute', left: i * STEP + TW, width: STEP - TW, top: 28, textAlign: 'center', fontSize: 72, fontWeight: 900, color: C.muted, opacity: plus }}>+</div>
      ))}
    </div>
  );
};

/** Highlight sweep on text, from frame `on`. */
export const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>
  );
};

export const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; hl9?: number; hlA?: number; hlEq?: number; o?: number }> = ({ x, y, w, size, hl9 = NEVER, hlA = NEVER, hlEq = NEVER, o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
    How many five-digit numbers of the form <Tex tex="\mathrm{AB2BA}" size={size} /> are <Hl on={hl9}>divisible by 9</Hl>? Here A and B are digits, <Hl on={hlA}>A <Tex tex="\neq" size={size} /> 0</Hl>, and they <Hl on={hlEq}>may be equal</Hl>.
  </div>
);

export const CHOICES = [8, 9, 10, 11, 20];
export const ChoiceRow: React.FC<{ x: number; y: number; size?: number; show?: (i: number) => number }> = ({ x, y, size = 56, show = () => -30 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24 }}>
      {CHOICES.map((c, i) => {
        const o = ease(f, show(i), 10);
        return (
          <div key={c} style={{ opacity: o, transform: `translateY(${(1 - o) * 16}px)`, background: C.card, border: `5px solid ${C.line}`, borderRadius: 20, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};
