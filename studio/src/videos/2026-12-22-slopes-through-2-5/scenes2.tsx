import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { AMB, Axes, CHIME, Card, Chime, Choices, G, GREY, INK, L, Lbl, Ln, Mk, OK, PU, Pt, RED, TexRow, T, Tri, area, tc, win } from './parts';
import { Audio, Sequence } from 'remotion';

// ---------------------------------------------------------------- bar chart: slopes 1..16, 24 px per unit of area
export const BX = (m: number) => 980 + (m - 1) * 52;
const BASE = 775, K = 24;

export const BarChart: React.FC<{ appear: (m: number) => number; focus?: number; focusAt?: number; dashStart?: number }> = ({ appear, focus, focusAt = 0, dashStart = -999 }) => {
  const f = useCurrentFrame();
  const ds = win(f, dashStart);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d={`M960 ${BASE} L1850 ${BASE}`} stroke={INK} strokeWidth={4} />
        <g opacity={ds}>
          <path d={`M950 ${BASE - 20 * K} L1850 ${BASE - 20 * K}`} stroke={RED} strokeWidth={5} strokeDasharray="16 10" />
        </g>
        {Array.from({ length: 16 }, (_, i) => i + 1).map((m) => {
          const p = ease(f, appear(m), 12);
          if (p <= 0) return null;
          const h = Math.max(4, area(2, 5, m) * K) * p;
          const col = m <= 14 ? G : RED;
          const hl = focus === m ? ease(f, focusAt, 10) : 0;
          return <rect key={m} x={BX(m)} y={BASE - h} width={40} height={h} fill={col} rx={4} stroke={hl > 0.1 ? INK : 'none'} strokeWidth={4 * hl} />;
        })}
      </svg>
      <div style={{ position: 'absolute', left: 880, top: BASE - 20 * K - 74, width: 70, textAlign: 'right', fontSize: 48, fontWeight: 900, color: RED, opacity: ds }}>20</div>
      {[1, 5, 10, 14, 15, 16].map((m) => {
        const p = ease(f, appear(m), 12);
        return p > 0 ? <div key={m} style={{ position: 'absolute', left: BX(m) - 20, top: BASE + 6, width: 80, textAlign: 'center', fontSize: 36, fontWeight: 800, color: GREY, opacity: p }}>{m}</div> : null;
      })}
      <div style={{ position: 'absolute', left: 850, top: BASE + 6, width: 100, textAlign: 'right', fontSize: 36, fontWeight: 800, color: GREY }}>slope</div>
    </>
  );
};

/** Label above bar m (value as TeX) */
export const BarLabel: React.FC<{ m: number; tex: string; y?: number; start: number; end?: number; color?: string }> = ({ m, tex, y, start, end, color = INK }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const top = BASE - area(2, 5, m) * K;
  return <div style={{ position: 'absolute', left: BX(m) + 20 - 100, width: 200, top: y ?? top - 135, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * 10}px)` }}><Tex tex={tex} size={52} color={color} /></div>;
};

// ============================================================ sol1-table
export const Table: SceneComponent = ({ scene }) => {
  const a1 = L(scene, 0, 0.1), a2 = L(scene, 1, 0.1);
  const e3 = L(scene, 2, 0), e4 = L(scene, 3, 0), e5 = L(scene, 4, 0);
  const appear = (m: number) => {
    if (m === 1) return a1;
    if (m === 2) return a2;
    if (m <= 10) return L(scene, 2, 0.08 + 0.09 * (m - 3));
    if (m <= 14) return L(scene, 3, 0.08 + 0.2 * (m - 11));
    if (m === 15) return L(scene, 4, 0.1);
    return 99999;
  };
  return (
    <>
      <Axes />
      <Ln m={1} color={PU} start={a1} end={a2} id="t1" />
      <Tri m={1} start={a1} end={a2} />
      <Ln m={2} color={PU} start={a2} end={e3} id="t2" />
      <Tri m={2} start={a2} end={e3} />
      <Ln m={3} color={PU} start={L(scene, 2, 0.05)} end={L(scene, 2, 0.55)} id="t3" />
      <Tri m={3} start={L(scene, 2, 0.05)} end={L(scene, 2, 0.55)} />
      <Ln m={10} color={PU} start={L(scene, 2, 0.55)} end={e4} id="t10" />
      <Tri m={10} start={L(scene, 2, 0.55)} end={e4} />
      <Ln m={14} color={PU} start={e4} end={e5} id="t14" />
      <Tri m={14} start={e4} end={e5} />
      <Ln m={15} color={RED} start={e5} id="t15" />
      <Tri m={15} start={e5} />
      <Pt start={-999} labelStart={-999} />
      <BarChart appear={appear} dashStart={a1} />
      <BarLabel m={1} tex="\dfrac92" start={L(scene, 0, 0.4)} end={a2} />
      <BarLabel m={2} tex="\dfrac14" start={L(scene, 1, 0.4)} end={e3} />
      <BarLabel m={10} tex="\dfrac{45}{4}" start={L(scene, 2, 0.8)} end={e4} />
      <BarLabel m={14} tex="\dfrac{529}{28}" y={100} start={L(scene, 3, 0.4)} end={e5} />
      <Lbl x={BX(14) - 460} y={120} w={340} align="right" start={L(scene, 3, 0.6)} end={e5} size={44} color={GREY}>just under 19</Lbl>
      <BarLabel m={15} tex="\dfrac{125}{6}" y={120} start={L(scene, 4, 0.4)} color={RED} />
    </>
  );
};

// ============================================================ sol1-beyond
export const Beyond: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const appear = (m: number) => (m === 16 ? L(scene, 1, 0.5) : -999);
  const arr = ease(f, L(scene, 2, 0.35), 20);
  return (
    <>
      <BarChart appear={appear} dashStart={-999} />
      <TexRow x={500} w={860} y={130} size={64} start={L(scene, 0, 0.55)} tex={`${tc(PU, '2m-10')}+${tc(G, '\\dfrac{25}{2m}')}`} />
      <TexRow x={500} w={860} y={330} size={60} start={L(scene, 1, 0.3)} tex={`m\\ge15\\ \\to\\ ${tc(PU, '2m-10')}\\ge20`} />
      <TexRow x={500} w={860} y={500} size={60} start={L(scene, 2, 0.25)} tex={`${tc(PU, '\\ge20')}+${tc(G, '\\text{positive}')}\\ >\\ 20`} />
      <Lbl x={1330} y={100} w={500} align="center" start={L(scene, 2, 0.35)} end={L(scene, 3, 0.2)} size={52} color={RED}>no way back</Lbl>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: win(f, L(scene, 2, 0.35), L(scene, 3, 0.2)) }} width={1920} height={1080}>
        <path d={`M1590 190 L${1590 + 260 * arr} 190`} stroke={RED} strokeWidth={10} strokeLinecap="round" />
        <path d={`M${1590 + 260 * arr - 26} 164 L${1590 + 260 * arr} 190 L${1590 + 260 * arr - 26} 216`} stroke={RED} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, L(scene, 3, 0.35), 12) }} width={1920} height={1080}>
        <path d={`M${BX(1)} 270 L${BX(1)} 250 L${BX(14) + 40} 250 L${BX(14) + 40} 270`} stroke={OK} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <Lbl x={(BX(1) + BX(14) + 40) / 2 - 250} y={170} w={500} align="center" start={L(scene, 3, 0.4)} size={52} color={OK}>slopes 1 to 14</Lbl>
    </>
  );
};

// ============================================================ sol1-downhill
export const Downhill: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e5 = L(scene, 5, 0);
  const diffGlow = L(scene, 3, 0.15);
  return (
    <>
      <Axes />
      <Tri m={-2} start={L(scene, 0, 0.2)} />
      <Ln m={-2} color={PU} start={-999} />
      <Tri m={2} start={L(scene, 5, 0.1)} />
      <Ln m={2} color={PU} start={L(scene, 5, 0.1)} id="d2" />
      <Pt start={-999} labelStart={-999} />
      <Lbl x={X0} y={Y0} start={L(scene, 0, 0.35)} size={52} color={PU} w={300}>{T('\\text{slope }-k', 52, PU)}</Lbl>
      <Lbl x={960} y={160} start={L(scene, 1, 0.3)} size={48} color={RED} w={250}>downhill</Lbl>
      <TexRow x={1270} y={130} size={68} start={L(scene, 1, 0.5)} tex={`2k${tc(AMB, '+10')}+\\dfrac{25}{2k}`} />
      <Lbl x={960} y={360} start={L(scene, 2, 0.3)} size={48} color={G} w={250}>uphill</Lbl>
      <TexRow x={1270} y={330} size={68} start={L(scene, 2, 0.5)} tex={`2k${tc(AMB, '-10')}+\\dfrac{25}{2k}`} />
      <div style={{ position: 'absolute', left: 1130, top: 570, opacity: win(f, diffGlow, L(scene, 4, 0.1)), transform: `scale(${pop(f, diffGlow, 30)})`, transformOrigin: 'left center', background: RED, color: '#fff', borderRadius: 28, padding: '8px 40px', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap' }}>
        difference = 20
      </div>
      <TexRow x={1420} w={900} y={570} size={60} start={L(scene, 4, 0.2)} end={e5} tex={`\\text{up}>0\\ \\Rightarrow\\ \\text{down}>20`} />
      <TexRow x={1420} w={900} y={560} size={72} start={L(scene, 5, 0.25)} tex={`\\dfrac14\\ \\xrightarrow{\\;+20\\;}\\ 20\\dfrac14`} />
    </>
  );
};
const X0 = 340, Y0 = 125;

// ============================================================ sol1-answer
export const AnswerScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = L(scene, 1, 0.8);
  const big = pop(f, c, 30);
  return (
    <>
      <Card x={110} y={150} w={780} size={56} start={L(scene, 0, 0.15)} color={G}>
        <div><span style={{ color: G }}>uphill</span>: slopes 1 to 14</div>
      </Card>
      <Card x={110} y={300} w={780} size={56} start={L(scene, 0, 0.45)} color={RED}>
        <div><span style={{ color: RED }}>downhill</span>: none</div>
      </Card>
      <Card x={960} y={150} w={900} size={40} start={L(scene, 1, 0.1)}>
        <Choices w={836} cols={5} size={40} hi={{ i: 1, at: c }} />
      </Card>
      <div style={{ position: 'absolute', left: 960, top: 330, width: 900, textAlign: 'center', fontSize: 300, fontWeight: 900, color: OK, opacity: ease(f, c, 8), transform: `scale(${big})` }}>14</div>
      <Sequence from={c} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

void [Chime];
