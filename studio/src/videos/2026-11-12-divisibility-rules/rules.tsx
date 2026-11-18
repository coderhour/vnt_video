import { useCurrentFrame } from 'remotion';
import { fadeUp } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMBER, VIOLET } from './blocks';

export const ROWS: { div: string; test: string }[] = [
  { div: '2 \\cdot 5 \\cdot 10', test: 'last digit' },
  { div: '4', test: 'last 2 digits' },
  { div: '8', test: 'last 3 digits' },
  { div: '3 \\cdot 9', test: 'digit sum' },
  { div: '11', test: 'alternating sum' },
];
const RY = [120, 215, 310, 405, 500];

/** THE rules card (Says + Summary). Positions are inside the card (1420 x 700); `x`,`y` place it, `scale` shrinks it from the top-left. */
export const RulesCard: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  show?: number[];
  glow?: number[];
  hdr?: number;
  ex?: number[];
  sub?: number;
  testGlow?: number;
  note?: number;
  noteWhole?: number;
  extra?: React.ReactNode;
}> = ({ x = 250, y = 120, scale = 1, show = [1, 1, 1, 1, 1], glow = [0, 0, 0, 0, 0], hdr = 1, ex = [0, 0, 0], sub = 1, testGlow = 0, note = 0, noteWhole = 0, extra }) => {
  const f = useCurrentFrame();
  void f;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 1420, height: 650, transform: `scale(${scale})`, transformOrigin: '0 0', background: C.card, borderRadius: 36, boxShadow: '0 10px 40px rgba(30,40,80,0.10)', fontFamily: NUNITO }}>
      <div style={{ position: 'absolute', left: 50, top: 36, fontSize: 38, fontWeight: 800, color: C.muted, opacity: hdr }}>divisor</div>
      <div style={{ position: 'absolute', left: 440, top: 36, fontSize: 38, fontWeight: 800, color: C.muted, opacity: hdr }}>check this</div>
      {ROWS.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 0, top: RY[i], width: 1420, height: 84, opacity: show[i], transform: `translateY(${(1 - show[i]) * 22}px)`, display: 'flex', alignItems: 'center' }}>
          <div style={{ position: 'absolute', left: 24, top: 0, width: 1372, height: 84, borderRadius: 22, background: `rgba(245,159,10,${0.16 * glow[i]})`, border: `4px solid rgba(245,159,10,${0.8 * glow[i]})`, boxSizing: 'border-box' }} />
          <div style={{ width: 440, paddingLeft: 50, display: 'flex', alignItems: 'center', height: 84, boxSizing: 'border-box' }}>
            <Tex tex={r.div} size={68} color={VIOLET} />
          </div>
          <div style={{ fontSize: 64, fontWeight: 900, color: AMBER, textShadow: testGlow > 0 ? `0 0 ${12 * testGlow}px rgba(245,159,10,${0.35 * testGlow})` : undefined, whiteSpace: 'nowrap', lineHeight: '84px' }}>{r.test}</div>
        </div>
      ))}
      {/* row 1 mini examples */}
      {['2: even', '5: 0 or 5', '10: 0'].map((t, i) => (
        <div key={t} style={{ position: 'absolute', left: 800 + [0, 200, 430][i], top: RY[0] + 18, fontSize: 42, fontWeight: 900, color: '#fff', background: AMBER, borderRadius: 999, padding: '4px 22px', whiteSpace: 'nowrap', opacity: ex[i], transform: `translateY(${(1 - ex[i]) * 12}px)` }}>
          {t}
        </div>
      ))}
      <div style={{ position: 'absolute', left: 440, top: RY[4] + 88, fontSize: 48, fontWeight: 800, color: C.muted, opacity: sub * show[4], whiteSpace: 'nowrap' }}>+ ones − tens + hundreds …</div>
      {/* L7 notes */}
      <div style={{ position: 'absolute', left: 920, top: 222, width: 470, fontSize: 46, fontWeight: 900, lineHeight: 1.25, color: C.ink, opacity: note }}>
        divisible <span style={{ color: VIOLET }}>⇔</span> its <span style={{ color: AMBER }}>small piece</span> is
      </div>
      <div style={{ position: 'absolute', left: 920, top: 420, fontSize: 46, fontWeight: 900, color: '#fff', background: VIOLET, borderRadius: 999, padding: '6px 30px', opacity: noteWhole, whiteSpace: 'nowrap' }}>whole numbers</div>
      {extra}
    </div>
  );
};

export const useShow = (f: number, starts: number[], d = 10) => starts.map((s) => fadeUp(f, s, d).opacity as number);
