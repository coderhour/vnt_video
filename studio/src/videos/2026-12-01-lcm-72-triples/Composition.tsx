import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-lcm-72-triples';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GOLD = '#f59e0b';
const GOLD_SOFT = 'rgba(245, 158, 11, 0.28)';
const OFF = '#cfd4e0';
const CHOICES = ['54', '63', '70', '84', '108'];

// ---------- small helpers ----------

/** A maths expression that fades up at `start`. */
const Ex: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; start: number; center?: number; end?: number }> = ({ x, y, tex, size = 64, color = C.ink, start, center, end }) => {
  const f = useCurrentFrame();
  const out = end === undefined ? 1 : 1 - ease(f, end, 8);
  const style: React.CSSProperties = center
    ? { position: 'absolute', left: 0, width: 1920, top: y, textAlign: 'center', whiteSpace: 'nowrap', ...fadeUp(f, start) }
    : { position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start) };
  return (
    <div style={{ ...style, opacity: (style.opacity as number) * out }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Rel: React.FC<{ x: number; y: number; start: number; children: React.ReactNode; style?: React.CSSProperties; end?: number }> = ({ x, y, start, children, style, end }) => {
  const f = useCurrentFrame();
  const out = end === undefined ? 1 : 1 - ease(f, end, 8);
  const fu = fadeUp(f, start);
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fu, ...style, opacity: (fu.opacity as number) * out }}>{children}</div>;
};

const Chip: React.FC<{ children: React.ReactNode; border?: string; size?: number; bg?: string; color?: string }> = ({ children, border = C.line, size = 54, bg = C.card, color }) => (
  <div style={{ display: 'inline-block', background: bg, border: `4px solid ${border}`, borderRadius: 20, padding: '6px 24px', fontSize: size, fontWeight: 900, color }}>{children}</div>
);

const LCM3 = '\\operatorname{lcm}(a, b) = \\operatorname{lcm}(b, c) = \\operatorname{lcm}(c, a) = 72';

const PromptCard: React.FC<{ x: number; y: number; w: number; size: number; texSize: number; m1?: number; m2?: number; start: number; lcm?: string; n?: string }> = ({ x, y, w, size, texSize, m1 = 99999, m2 = 99999, start, lcm = LCM3, n = 'satisfy' }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '28px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <div>
        How many <Mark on={m1}>ordered triples (a, b, c)</Mark> of positive integers {n}
      </div>
      <div style={{ textAlign: 'center', marginTop: 6, whiteSpace: 'nowrap' }}>
        <Mark on={m2}>
          <Tex tex={lcm} size={texSize} />
        </Mark>
        ?
      </div>
    </div>
  );
};

/** Row of the five answer choices, centred on cx. state: 'plain' | 'green' | 'red' */
const ChoiceRow: React.FC<{ cx: number; y: number; start: (i: number) => number; state?: (i: number) => 'plain' | 'green' | 'red'; scale?: number }> = ({ cx, y, start, state = () => 'plain', scale = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx - 800, width: 1600, top: y, display: 'flex', justifyContent: 'center', gap: 22, transform: `scale(${scale})`, transformOrigin: '50% 0' }}>
      {CHOICES.map((c, i) => {
        const s = state(i);
        const bd = s === 'green' ? C.green : s === 'red' ? C.red : 'transparent';
        const bg = s === 'green' ? 'rgba(33,196,93,0.18)' : s === 'red' ? 'rgba(239,67,67,0.12)' : C.card;
        return (
          <div key={c} style={{ ...fadeUp(f, start(i), 10), background: bg, border: `5px solid ${bd}`, borderRadius: 18, padding: '8px 26px', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 38, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the triangle of three boxes ----------

const POS: Record<string, [number, number]> = { a: [960, 260], b: [720, 560], c: [1200, 560] };
const BW = 200;
const BH = 140;
type ES = 'off' | 'green' | 'red';
const ECOL: Record<ES, string> = { off: OFF, green: C.green, red: C.red };
const EDGE_PTS: [string, string][] = [['a', 'b'], ['b', 'c'], ['c', 'a']];
const PILL_AT: [number, number][] = [[780, 400], [960, 560], [1140, 400]];

type PillSpec = { t: React.ReactNode; dx?: number; dy?: number; size?: number; op?: number } | null;

const Tri: React.FC<{
  vals?: React.ReactNode[];
  edges?: ES[];
  pills?: PillSpec[];
  s?: number;
  cx?: number;
  cy?: number;
  op?: number;
  children?: React.ReactNode;
  boxBorder?: string[];
}> = ({ vals = ['a', 'b', 'c'], edges = ['off', 'off', 'off'], pills = [null, null, null], s = 1, cx = 960, cy = 410, op = 1, children, boxBorder }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${cx - 960 * s}px, ${cy - 410 * s}px) scale(${s})`, transformOrigin: '0 0', opacity: op }}>
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      {EDGE_PTS.map(([p, q], i) => (
        <line key={i} x1={POS[p][0]} y1={POS[p][1]} x2={POS[q][0]} y2={POS[q][1]} stroke={ECOL[edges[i]]} strokeWidth={edges[i] === 'off' ? 6 : 9} strokeLinecap="round" />
      ))}
    </svg>
    {['a', 'b', 'c'].map((k, i) => {
      const v = vals[i];
      const letter = typeof v === 'string' && /^[abc]$/.test(v);
      return (
        <div key={k} style={{ position: 'absolute', left: POS[k][0] - BW / 2, top: POS[k][1] - BH / 2, width: BW, height: BH, background: C.card, border: `4px solid ${boxBorder?.[i] ?? C.ink}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, fontStyle: letter ? 'italic' : 'normal', fontFamily: letter ? 'Georgia, "Times New Roman", serif' : undefined }}>
          {v}
        </div>
      );
    })}
    {pills.map((p, i) =>
      p ? (
        <div key={i} style={{ position: 'absolute', left: PILL_AT[i][0] + (p.dx ?? 0), top: PILL_AT[i][1] + (p.dy ?? 0), transform: `translate(-50%, -50%) scale(${p.op ?? 1})`, opacity: Math.min(1, p.op ?? 1), whiteSpace: 'nowrap', background: C.card, border: `5px solid ${ECOL[edges[i]]}`, color: edges[i] === 'red' ? C.red : edges[i] === 'green' ? '#12994f' : C.ink, borderRadius: 999, padding: '4px 24px', fontSize: p.size ?? 44, fontWeight: 900 }}>
          {p.t}
        </div>
      ) : null,
    )}
    {children}
  </div>
);

const ScoreChip: React.FC<{ x: number; y: number; v: React.ReactNode; color: string; gold?: boolean; p?: number }> = ({ x, y, v, color, gold, p = 1 }) =>
  p > 0 ? (
    <div style={{ position: 'absolute', left: x - 44, top: y - 44, width: 88, height: 88, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, border: gold ? `7px solid ${GOLD}` : '7px solid transparent', transform: `scale(${p})`, boxSizing: 'border-box' }}>
      {v}
    </div>
  ) : null;

/** Three cells (scores of a, b, c). Top-power cells gold, the below-top one tinted `low`. */
const Strip: React.FC<{ x: number; y: number; vals: number[]; top: number; low: string; start?: number; cross?: boolean; op?: number; cell?: [number, number] }> = ({ x, y, vals, top, low, start = 0, cross, op = 1, cell = [84, 70] }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0) return null;
  const w = 3 * cell[0] + 12;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: cell[1], display: 'flex', gap: 6, opacity: p * op, transform: `translateY(${(1 - p) * 14}px)` }}>
      {vals.map((v, i) => {
        const isTop = v === top;
        return (
          <div key={i} style={{ width: cell[0], height: cell[1], borderRadius: 12, background: isTop ? GOLD_SOFT : `${low}33`, border: `3px solid ${isTop ? GOLD : low}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, boxSizing: 'border-box' }}>
            {v}
          </div>
        );
      })}
      {cross && (
        <svg width={w} height={cell[1]} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={0} y1={cell[1] - 4} x2={w} y2={4} stroke={C.red} strokeWidth={8} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};

const lowStrip = (top: number, pos: number, s: number) => range(3).map((i) => (i === pos ? s : top));

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p1 = at(scene, 0, 0);
  const p2 = at(scene, 1, 0);
  const pl = pop(f, p2 + 40, 30);
  return (
    <>
      {/* left: the 35 pairs */}
      <div style={{ position: 'absolute', left: 0, top: 0, width: 960, height: 1080, ...fadeUp(f, p1 + 4) }}>
        {[330, 630].map((x, i) => (
          <div key={x} style={{ position: 'absolute', left: x - 100, top: 330, width: 200, height: 140, background: C.card, border: `4px solid ${C.ink}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, fontStyle: 'italic', fontFamily: 'Georgia, serif' }}>
            {i === 0 ? 'a' : 'b'}
          </div>
        ))}
        <div style={{ position: 'absolute', left: 430, top: 396, width: 100, height: 9, borderRadius: 5, background: C.green }} />
        <div style={{ position: 'absolute', left: 355, top: 222, width: 250, textAlign: 'center', background: C.card, border: `5px solid ${C.green}`, color: '#12994f', borderRadius: 999, padding: '4px 0', fontSize: 44, fontWeight: 900 }}>lcm = 72</div>
        <div style={{ position: 'absolute', left: 0, width: 960, top: 520, textAlign: 'center', fontSize: 76, fontWeight: 900, color: C.violet, ...fadeUp(f, at(scene, 0, 0.45)) }}>35 pairs</div>
      </div>
      {/* right: the triangle */}
      <div style={{ opacity: ease(f, p2, 12) }}>
        <Tri s={0.7} cx={1400} cy={430} edges={['green', 'green', 'green']} pills={[{ t: '72', size: 64 }, { t: '72', size: 64 }, { t: '72', size: 64 }]} />
        <div style={{ position: 'absolute', left: 1320, top: 360, width: 160, textAlign: 'center', fontSize: 110, fontWeight: 900, color: C.violet, transform: `scale(${1 + 0.06 * Math.sin(f / 5)})` }}>?</div>
        {pl > 0 && (
          <div style={{ position: 'absolute', left: 1400 - 380, width: 760, top: 650, textAlign: 'center', transform: `scale(${pl})` }}>
            <span style={{ display: 'inline-block', background: C.violet, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>More or fewer than 35?</span>
          </div>
        )}
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={960} y={70} w={1200} size={50} weight={900} color={C.muted} align="center" style={fadeUp(f, 0)}>
        Today's question
      </Text>
      <PromptCard x={170} y={150} w={1580} size={56} texSize={60} m1={at(scene, 0, 0.45)} m2={at(scene, 1, 0.25)} start={at(scene, 0, 0)} />
      <ChoiceRow cx={960} y={520} start={(i) => at(scene, 1, 0.55 + i * 0.07)} scale={1.2} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lit = (i: number): ES => (f >= at(scene, 0, 0.1 + i * 0.3) ? 'green' : 'off');
  const filled = f >= at(scene, 1, 0.05);
  const swapped = f >= at(scene, 1, 0.55);
  const vals = !filled ? ['a', 'b', 'c'] : swapped ? ['8', '72', '9'] : ['72', '8', '9'];
  const e: ES[] = [0, 1, 2].map(lit);
  const tupleTxt = swapped ? '(8, 72, 9)' : '(72, 8, 9)';
  return (
    <>
      <Tri vals={vals} edges={e} pills={[0, 1, 2].map((i) => (e[i] === 'green' ? { t: 'lcm = 72', op: pop(f, at(scene, 0, 0.1 + i * 0.3), 30) } : null))} />
      <Rel x={150} y={380} start={at(scene, 1, 0.1)} style={{ fontSize: 72, fontWeight: 900 }}>
        <Tex tex={swapped ? '(8,\\ 72,\\ 9)' : '(72,\\ 8,\\ 9)'} size={72} />
      </Rel>
      {swapped && (
        <div style={{ position: 'absolute', left: 1340, top: 330, background: C.violet, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pop(f, at(scene, 1, 0.55), 30)})` }}>
          a different triple
        </div>
      )}
      <span style={{ display: 'none' }}>{tupleTxt}</span>
    </>
  );
};

const makePause = (seconds: number, variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {!variant && (
        <>
          <PromptCard x={60} y={150} w={1100} size={46} texSize={48} start={4} />
          <ChoiceRow cx={610} y={540} start={() => 6} scale={1} />
        </>
      )}
      {variant && (
        <>
          <PromptCard x={120} y={190} w={1160} size={52} texSize={52} start={4} lcm={'\\operatorname{lcm}(a, b) = \\operatorname{lcm}(b, c) = \\operatorname{lcm}(c, a) = 100'} n="have" />
          <div style={{ position: 'absolute', left: 120, top: 580, fontSize: 60, fontWeight: 900, color: C.violet, ...fadeUp(f, 10) }}>Same idea. New number!</div>
        </>
      )}
      <Countdown scene={scene} seconds={seconds} x={1560} y={490} tick={TICK} />
    </>
  );
};

const RuleChip: React.FC<{ x: number; y: number; start: number; color: string; tex: string; label: string }> = ({ x, y, start, color, tex, label }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 760, background: C.card, border: `6px solid ${color}`, borderRadius: 30, padding: '16px 24px', textAlign: 'center', transform: `scale(${s})`, boxShadow: '0 8px 24px rgba(30,40,80,0.09)' }}>
      <div style={{ fontSize: 44, fontWeight: 800 }}>{label}</div>
      <Tex tex={tex} size={64} color={color} />
    </div>
  );
};

const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lanes = ease(f, at(scene, 4, 0.12), 14);
  const board = 1 - lanes;
  const circ = ease(f, at(scene, 2, 0.55), 14);
  const cb = (t: string) => (circ > 0.3 ? `\\colorbox{#fde68a}{$${t}$}` : t);
  return (
    <>
      <div style={{ opacity: board }}>
        <Ex x={0} y={140} tex={'72 = \\textcolor{#7b61ff}{2^{3}} \\times \\textcolor{#0cc281}{3^{2}}'} size={76} start={at(scene, 0, 0.3)} center={1} />
        <Ex x={0} y={290} tex={'a \\mid \\operatorname{lcm}(a, b) = 72'} size={60} start={at(scene, 1, 0.1)} center={1} />
        <Ex x={0} y={390} tex={'\\text{so } a, b, c \\text{ all divide } 72'} size={60} start={at(scene, 1, 0.6)} center={1} />
        <Ex x={0} y={490} tex={`\\operatorname{lcm}(8, 18) = \\operatorname{lcm}(2^{${cb('3')}}\\cdot 3^{0},\\ 2^{1}\\cdot 3^{${cb('2')}}) = 2^{3}\\cdot 3^{2} = 72`} size={52} start={at(scene, 2, 0.1)} center={1} />
        <RuleChip x={150} y={615} start={at(scene, 3, 0.25)} color={C.violet} label="every pair" tex={'\\text{someone has } 2^{3}'} />
        <RuleChip x={1010} y={615} start={at(scene, 3, 0.6)} color={C.primary} label="every pair" tex={'\\text{someone has } 3^{2}'} />
      </div>
      <div style={{ opacity: lanes }}>
        <div style={{ position: 'absolute', left: 190, top: 240, width: 620, height: 420, background: C.card, border: `6px solid ${C.violet}`, borderRadius: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `translateX(${(1 - lanes) * 120}px)` }}>
          <div style={{ fontSize: 140, fontWeight: 900, color: C.violet }}>2s</div>
          <Tex tex={'2^{3}'} size={84} color={C.violet} />
        </div>
        <div style={{ position: 'absolute', left: 1110, top: 240, width: 620, height: 420, background: C.card, border: `6px solid ${C.primary}`, borderRadius: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `translateX(${(1 - lanes) * -120}px)` }}>
          <div style={{ fontSize: 140, fontWeight: 900, color: C.primary }}>3s</div>
          <Tex tex={'3^{2}'} size={84} color={C.primary} />
        </div>
        <div style={{ position: 'absolute', left: 810, width: 300, top: 330, textAlign: 'center', fontSize: 190, fontWeight: 900 }}>×</div>
      </div>
    </>
  );
};

/** Three columns "a below / b below / c below", each growing strips whose low cell steps 0, 1, ... */
const Cols: React.FC<{ top: number; color: string; start: (k: number, s: number) => number; titleStart: (k: number) => number; xs?: number[]; y0?: number; end?: number }> = ({ top, color, start, titleStart, xs = [760, 1110, 1460], y0 = 300 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(3).map((k) => (
        <div key={k}>
          <div style={{ position: 'absolute', left: xs[k], top: y0 - 78, width: 264, textAlign: 'center', fontSize: 48, fontWeight: 900, color, ...fadeUp(f, titleStart(k)) }}>{'abc'[k]} below</div>
          {range(top).map((s) => (
            <Strip key={s} x={xs[k]} y={y0 + s * 90} vals={lowStrip(top, k, s)} top={top} low={color} start={start(k, s)} />
          ))}
        </div>
      ))}
    </>
  );
};

const Twos: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tri = 1 - ease(f, at(scene, 4, 0.05), 12);
  const L1 = f < at(scene, 0, 0.45) ? ['?', '?', '?'] : ['2', '0', '3'];
  const S = f < at(scene, 1, 0.3) ? [2, 0, 3] : [1, 2, 3];
  const showScores = f >= at(scene, 0, 0.12);
  const ed = (i: number): ES => {
    if (f < at(scene, 1, 0.3)) return 'off';
    const [p, q] = EDGE_PTS[i];
    const v = (k: string) => S['abc'.indexOf(k)];
    return Math.max(v(p), v(q)) === 3 ? 'green' : 'red';
  };
  const edges: ES[] = [0, 1, 2].map(ed);
  const chipPos: [number, number][] = [[960, 380], [720, 680], [1200, 680]];
  const scores = f < at(scene, 1, 0.3) ? L1 : S.map(String);
  const redPill = f >= at(scene, 2, 0.2);
  return (
    <>
      <div style={{ opacity: tri }}>
        <Tri edges={edges} pills={[redPill ? { t: <Tex tex={'\\max(1,2)=2 \\to 2^{2}\\text{ only}'} size={48} color={C.red} />, dx: -240, dy: 30, op: pop(f, at(scene, 2, 0.2), 30) } : null, null, null]}>
          {chipPos.map(([x, y], i) => (
            <ScoreChip key={i} x={x} y={y} v={scores[i]} color={C.violet} gold={scores[i] === '3'} p={showScores ? pop(f, at(scene, 0, 0.12 + i * 0.05), 30) : 0} />
          ))}
        </Tri>
        <Rel x={90} y={175} start={at(scene, 0, 0.1)} style={{ fontSize: 48, fontWeight: 900, color: C.violet }}>
          score = number of 2s
        </Rel>
        <div style={{ position: 'absolute', left: 1360, top: 230, width: 500, background: C.card, border: `6px solid ${C.violet}`, borderRadius: 28, padding: '14px 24px', fontSize: 54, fontWeight: 900, textAlign: 'center', lineHeight: 1.2, ...fadeUp(f, at(scene, 3, 0.15)) }}>
          At most one score below 3
        </div>
      </div>
      {/* patterns */}
      <Strip x={330} y={300} vals={[3, 3, 3]} top={3} low={C.violet} start={at(scene, 4, 0.1)} />
      <Rel x={330} y={392} start={at(scene, 4, 0.45)} style={{ fontSize: 60, fontWeight: 900, color: C.violet }}>1 way</Rel>
      <Cols top={3} color={C.violet} titleStart={(k) => at(scene, 5, 0.05 + k * 0.1)} start={(k, s) => at(scene, 5, 0.12 + k * 0.2 + s * 0.07)} />
      <Ex x={1010} y={600} tex={'3 \\times 3 = 9'} size={72} color={C.violet} start={at(scene, 5, 0.82)} />
      <Ex x={300} y={640} tex={'1 + 9 = 10'} size={84} color={GOLD} start={at(scene, 6, 0.1)} />
    </>
  );
};

const Threes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tri = 1 - ease(f, at(scene, 1, 0.02), 12);
  const L1 = f < at(scene, 0, 0.5) ? ['?', '?', '?'] : ['2', '0', '1'];
  const chipPos: [number, number][] = [[960, 380], [720, 680], [1200, 680]];
  return (
    <>
      <div style={{ opacity: tri }}>
        <Tri>
          {chipPos.map(([x, y], i) => (
            <ScoreChip key={i} x={x} y={y} v={L1[i]} color={C.primary} gold={L1[i] === '2'} p={pop(f, at(scene, 0, 0.15 + i * 0.05), 30)} />
          ))}
        </Tri>
        <Rel x={90} y={175} start={at(scene, 0, 0.1)} style={{ fontSize: 48, fontWeight: 900, color: C.primary }}>
          score = number of 3s
        </Rel>
      </div>
      <Strip x={330} y={300} vals={[2, 2, 2]} top={2} low={C.primary} start={at(scene, 1, 0.05)} />
      <Rel x={330} y={392} start={at(scene, 1, 0.12)} style={{ fontSize: 60, fontWeight: 900, color: C.primary }}>1 way</Rel>
      <Cols top={2} color={C.primary} titleStart={(k) => at(scene, 1, 0.2 + k * 0.1)} start={(k, s) => at(scene, 1, 0.28 + k * 0.15 + s * 0.07)} />
      <Ex x={1010} y={520} tex={'3 \\times 2 = 6'} size={72} color={C.primary} start={at(scene, 1, 0.8)} />
      <Ex x={300} y={640} tex={'1 + 6 = 7'} size={84} color={GOLD} start={at(scene, 2, 0.1)} />
    </>
  );
};

// the 10 twos patterns and 7 threes patterns, in a fixed order
const TWOS: number[][] = [[3, 3, 3], ...range(3).flatMap((k) => range(3).map((s) => lowStrip(3, k, s)))];
const THREES: number[][] = [[2, 2, 2], ...range(3).flatMap((k) => range(2).map((s) => lowStrip(2, k, s)))];
const iT = TWOS.findIndex((v) => v.join() === '3,3,0');
const iH = THREES.findIndex((v) => v.join() === '2,0,2');

const Answer1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const GX = 610;
  const GY = 240;
  const ST = 70;
  const sel = f >= at(scene, 1, 0.15);
  const card = ease(f, at(scene, 2, 0.1), 12) * (1 - ease(f, at(scene, 3, 0.05), 8));
  const pulse = f >= at(scene, 1, 0.55) ? 1 + 0.07 * Math.sin(f / 3.2) : 1;
  const done = f >= at(scene, 3, 0.1);
  return (
    <>
      <Rel x={GX - 40} y={GY - 78} start={at(scene, 0, 0.1)} style={{ width: 780, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.violet }}>10 patterns for the 2s</Rel>
      <div style={{ position: 'absolute', left: 60, top: GY - 78, width: 520, textAlign: 'right', fontSize: 48, fontWeight: 900, color: C.primary, lineHeight: 1.2, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 0, 0.3)) }}>
        7 patterns for the 3s
      </div>
      {range(7).flatMap((r) =>
        range(10).map((c) => {
          const inCol = sel && c === iT;
          const inRow = sel && r === iH;
          const both = inCol && inRow;
          const a = ease(f, at(scene, 0, 0.2 + (r + c) * 0.025), 10);
          return (
            <div
              key={`${r}-${c}`}
              style={{
                position: 'absolute',
                left: GX + c * ST,
                top: GY + r * ST,
                width: 60,
                height: 60,
                borderRadius: 12,
                opacity: a,
                background: both ? 'linear-gradient(135deg, rgba(123,97,255,0.6) 50%, rgba(12,194,129,0.6) 50%)' : inCol ? 'rgba(123,97,255,0.30)' : inRow ? 'rgba(12,194,129,0.30)' : C.card,
                border: `${both ? 7 : 3}px solid ${both ? C.ink : inCol ? C.violet : inRow ? C.primary : C.line}`,
                transform: both ? `scale(${pulse})` : undefined,
                zIndex: both ? 2 : 1,
              }}
            />
          );
        }),
      )}
      <Rel x={GX + iT * ST - 60} y={GY - 30} start={at(scene, 1, 0.15)} style={{ width: 180, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.violet, top: GY + 7 * ST + 6 }}>
        (3, 3, 0)
      </Rel>
      <Rel x={60} y={GY + iH * ST + 2} start={at(scene, 1, 0.3)} style={{ width: GX - 90, textAlign: 'right', fontSize: 48, fontWeight: 900, color: C.primary, top: GY + iH * ST - 4 }}>
        (2, 0, 2)
      </Rel>
      <div style={{ position: 'absolute', left: 1340, top: 230, width: 540, background: C.card, border: `6px solid ${C.ink}`, borderRadius: 28, padding: '18px 26px', opacity: card, transform: `scale(${0.9 + 0.1 * card})`, boxShadow: '0 10px 30px rgba(30,40,80,0.12)' }}>
        <div style={{ lineHeight: 1.45 }}>
          <Tex tex={'a = 2^{3}\\cdot 3^{2} = 72'} size={52} /><br />
          <Tex tex={'b = 2^{3}\\cdot 3^{0} = 8'} size={52} /><br />
          <Tex tex={'c = 2^{0}\\cdot 3^{2} = 9'} size={52} /><br />
          <Tex tex={'(72,\\ 8,\\ 9)'} size={64} color={C.green} />
        </div>
      </div>
      <Ex x={1340} y={300} tex={'10 \\times 7 = 70'} size={92} color={C.green} start={at(scene, 3, 0.1)} />
      <ChoiceRow cx={960} y={745} start={(i) => at(scene, 3, 0.02 + i * 0.03)} state={(i) => (done && i === 2 ? 'green' : 'plain')} />
      <Sequence from={at(scene, 3, 0.88)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Confetti x={1600} y={600} start={at(scene, 3, 0.88)} seed={5} />
    </>
  );
};

// ---------- solution 2 ----------

const TXX = 690;
const TYY = 300;
const TWW = 150;
const THH = 122;
const VALS = [
  [1, 2, 4, 8],
  [3, 6, 12, 24],
  [9, 18, 36, 72],
];

const Pigeon: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tag = (c: number, r: number): { t: string; col: string } | null => {
    const v = VALS[r][c];
    if (v === 72) return null;
    if (c === 3) return { t: 'no 9', col: C.primary }; // 8, 24
    return { t: 'no 8', col: C.violet };
  };
  const tagOn = (c: number, r: number) => ease(f, at(scene, 1, 0.5 + (r * 4 + c) * 0.03), 8);
  const spec = f >= at(scene, 2, 0.45);
  const tint = ease(f, at(scene, 2, 0.25), 12);
  const bins = ease(f, at(scene, 3, 0.1), 12);
  const drop = (t: number) => ease(f, t, 16);
  // tokens: a -> bin 0 (misses the 8), b -> bin 1 (misses the 9), c -> bin 0
  const binX = [760, 1160];
  const tokens = [
    { k: 'a', bin: 0, slot: 0, t: at(scene, 3, 0.45) },
    { k: 'b', bin: 1, slot: 0, t: at(scene, 3, 0.65) },
    { k: 'c', bin: 0, slot: 1, t: at(scene, 4, 0.2) },
  ];
  const same = f >= at(scene, 4, 0.6);
  const pulse = f >= at(scene, 5, 0.55) ? 1 + 0.07 * Math.sin(f / 3.2) : 1;
  return (
    <>
      <div style={{ position: 'absolute', left: TXX, width: 4 * TWW, top: TYY - 128, textAlign: 'center', fontSize: 44, fontWeight: 900, color: C.violet, opacity: tint }}>full 8</div>
      {range(4).map((c) => (
        <div key={c} style={{ position: 'absolute', left: TXX + c * TWW, width: TWW, top: TYY - 68, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.muted, opacity: ease(f, at(scene, 0, 0.3), 10) }}>
          <Tex tex={`2^{${c}}`} size={48} color={C.muted} />
        </div>
      ))}
      {range(3).map((r) => (
        <div key={r} style={{ position: 'absolute', left: TXX - 150, width: 130, top: TYY + r * 130 + 28, textAlign: 'right', fontSize: 48, fontWeight: 900, color: C.muted, opacity: ease(f, at(scene, 0, 0.3), 10) }}>
          <Tex tex={`3^{${r}}`} size={48} color={C.muted} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 300, width: 250, top: TYY + 2 * 130 + 34, textAlign: 'right', fontSize: 44, fontWeight: 900, color: C.primary, opacity: tint }}>full 9 →</div>
      {range(3).flatMap((r) =>
        range(4).map((c) => {
          const v = VALS[r][c];
          const inCol = c === 3;
          const inRow = r === 2;
          const is72 = v === 72;
          const a = ease(f, at(scene, 0, 0.15 + (r * 4 + c) * 0.04), 10);
          const bg = is72 ? `rgba(245,158,11,${0.1 + 0.25 * tint})` : inCol ? `rgba(123,97,255,${0.2 * tint})` : inRow ? `rgba(12,194,129,${0.2 * tint})` : C.card;
          const tg = tag(c, r);
          const ta = tagOn(c, r);
          return (
            <div key={`${r}-${c}`} style={{ position: 'absolute', left: TXX + c * TWW + 4, top: TYY + r * 130 + 4, width: TWW - 8, height: THH - 8, borderRadius: 18, background: bg, border: `${is72 && f >= at(scene, 5, 0.55) ? 8 : 3}px solid ${is72 && f >= at(scene, 5, 0.55) ? GOLD : C.line}`, opacity: a, transform: `scale(${(0.7 + 0.3 * a) * (is72 ? pulse : 1)})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, lineHeight: 1, zIndex: is72 ? 2 : 1 }}>
              <div>{v}</div>
              {tg && (
                <div style={{ marginTop: 6, fontSize: 42, fontWeight: 900, color: spec ? tg.col : C.red, opacity: ta, whiteSpace: 'nowrap' }}>{spec ? tg.t : '?'}</div>
              )}
            </div>
          );
        }),
      )}
      {/* bins */}
      {binX.map((x, i) => (
        <div key={i} style={{ position: 'absolute', left: x - 170, top: 700, width: 340, height: 142, borderRadius: 24, border: `6px solid ${i === 0 ? C.violet : C.primary}`, background: C.card, opacity: bins, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 6, fontSize: 40, fontWeight: 900, color: i === 0 ? C.violet : C.primary, whiteSpace: 'nowrap' }}>
          misses the {i === 0 ? '8' : '9'}
        </div>
      ))}
      {tokens.map((tk) => {
        const p = drop(tk.t);
        if (p <= 0) return null;
        const tx = binX[tk.bin] - 60 + tk.slot * 80;
        const ty = 708;
        const x = tx;
        const y = ty - (1 - p) * 120;
        const ring = same && tk.bin === 0;
        return (
          <div key={tk.k} style={{ position: 'absolute', left: x, top: y, width: 66, height: 66, borderRadius: '50%', background: C.ink, color: '#fff', fontStyle: 'italic', fontFamily: 'Georgia, serif', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: Math.min(1, p * 2), outline: ring ? `6px solid ${C.red}` : undefined, outlineOffset: 4, zIndex: 3 }}>
            {tk.k}
          </div>
        );
      })}
      <Rel x={1350} y={720} start={at(scene, 5, 0.1)} style={{ fontSize: 44, fontWeight: 900, color: C.red, background: C.card, border: `5px solid ${C.red}`, borderRadius: 999, padding: '6px 28px' }}>lcm misses it too</Rel>
      <Rel x={1350} y={420} start={at(scene, 5, 0.6)} style={{ fontSize: 60, fontWeight: 900, color: GOLD, background: C.card, border: `6px solid ${GOLD}`, borderRadius: 999, padding: '6px 32px' }}>someone = 72</Rel>
    </>
  );
};

const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const DIVS = [1, 2, 3, 4, 6, 8, 9, 12, 18, 24, 36];
  const l2 = at(scene, 1, 0.08);
  const l2End = at(scene, 1, 0.92);
  const idx = Math.max(0, Math.min(10, Math.floor(((f - l2) / (l2End - l2)) * 11)));
  const slot = f < l2 ? '?' : f >= l2End ? '?' : String(DIVS[idx]);
  const triple = (a: string, b: string, c: string, hi = -1) => (
    <span style={{ fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap' }}>
      (
      {[a, b, c].map((v, i) => (
        <span key={i}>
          <span style={{ display: 'inline-block', minWidth: 90, textAlign: 'center', color: i === hi ? C.violet : C.ink }}>{v}</span>
          {i < 2 ? ',' : ''}
        </span>
      ))}
      )
    </span>
  );
  const Y1 = 215;
  const Y2 = 385;
  const Y3 = 555;
  const label = (n: number, y: number, t: number) => (
    <Rel x={110} y={y + 6} start={t} style={{ fontSize: 48, fontWeight: 900, color: C.muted }}>Case {n}</Rel>
  );
  const mini = [
    ['8', '9'], ['8', '18'], ['8', '36'],
    ['24', '9'], ['24', '18'], ['24', '36'],
  ];
  const chipsOut = ease(f, at(scene, 6, 0.1), 10);
  return (
    <>
      {label(1, Y1, at(scene, 0, 0.1))}
      <Rel x={380} y={Y1} start={at(scene, 0, 0.1)}>{triple('72', '72', '72')}</Rel>
      <Ex x={960} y={Y1 - 6} tex={'= 1\\text{ triple}'} size={60} color={C.green} start={at(scene, 0, 0.7)} />

      {label(2, Y2, at(scene, 1, 0.0))}
      <Rel x={380} y={Y2} start={at(scene, 1, 0.0)}>{triple('72', '72', slot, 2)}</Rel>
      <Ex x={960} y={Y2 - 6} tex={'\\times\\, 3 \\text{ spots} = 33'} size={60} color={C.green} start={at(scene, 2, 0.35)} />
      {f >= at(scene, 2, 0.1) && f < at(scene, 2, 0.35) && null}

      {label(3, Y3, at(scene, 3, 0.0))}
      <Rel x={380} y={Y3} start={at(scene, 3, 0.0)}>{triple('72', '?', '?')}</Rel>
      <div style={{ opacity: 1 - chipsOut }}>
        <Rel x={820} y={Y3 - 4} start={at(scene, 4, 0.1)} style={{ fontSize: 40, fontWeight: 900, color: C.violet }}>
          has the 8:
        </Rel>
        {[8, 24].map((v, i) => (
          <Rel key={v} x={820 + i * 130} y={Y3 + 50} start={at(scene, 4, 0.25 + i * 0.15)}>
            <Chip size={52} border={C.violet}>{v}</Chip>
          </Rel>
        ))}
        <Rel x={1120} y={Y3 - 4} start={at(scene, 5, 0.1)} style={{ fontSize: 40, fontWeight: 900, color: C.primary }}>
          has the 9:
        </Rel>
        {[9, 18, 36].map((v, i) => (
          <Rel key={v} x={1120 + i * 130} y={Y3 + 50} start={at(scene, 5, 0.25 + i * 0.12)}>
            <Chip size={52} border={C.primary}>{v}</Chip>
          </Rel>
        ))}
      </div>
      {mini.map(([p, q], i) => (
        <Rel key={i} x={780 + (i % 3) * 210} y={Y3 - 6 + Math.floor(i / 3) * 70} start={at(scene, 6, 0.1 + i * 0.07)} end={at(scene, 7, 0.1)}>
          <Chip size={42} border={C.line}>({p}, {q})</Chip>
        </Rel>
      ))}
      <Ex x={1430} y={Y3 + 10} tex={'6 \\times 2 = 12'} size={56} color={C.ink} start={at(scene, 6, 0.65)} />
      <Ex x={810} y={Y3 + 4} tex={'3 \\times 12 = 36'} size={72} color={C.green} start={at(scene, 7, 0.45)} />

      <Ex x={110} y={715} tex={'1 + 33 + 36 = 70'} size={84} color={C.green} start={at(scene, 8, 0.2)} />
      <Sequence from={at(scene, 8, 0.88)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Rel x={1000} y={665} start={at(scene, 9, 0.5)} style={{ fontSize: 50, fontWeight: 900, background: C.card, border: `5px solid ${C.primary}`, borderRadius: 24, padding: '8px 28px' }}>
        2 primes → pigeonhole works
      </Rel>
      <Rel x={1000} y={756} start={at(scene, 10, 0.2)} style={{ fontSize: 50, fontWeight: 900, background: C.card, border: `5px solid ${C.violet}`, borderRadius: 24, padding: '8px 28px' }}>
        3 primes → go prime by prime
      </Rel>
    </>
  );
};

// ---------- common traps ----------

const TrapCard: React.FC<{ cx: number; cy: number; start: number; letter: string; val: string; sum: string; sumStart?: number; stamp: number; children?: React.ReactNode }> = ({ cx, cy, start, letter, val, sum, sumStart, stamp, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  const s = pop(f, stamp, 30);
  return (
    <div style={{ position: 'absolute', left: cx - 380, top: cy - 115, width: 760, height: 230, background: C.card, border: `6px solid ${C.red}`, borderRadius: 32, boxShadow: '0 10px 36px rgba(30,40,80,0.09)', opacity: o, transform: `translateY(${(1 - o) * 24}px)` }}>
      <div style={{ position: 'absolute', left: 24, top: 16, width: 68, height: 68, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ position: 'absolute', left: 112, top: 6, fontSize: 64, fontWeight: 900, color: C.red, ...(sumStart === undefined ? {} : {}) }}>{val}</div>
      <Rel x={290} y={14} start={sumStart ?? start} style={{ whiteSpace: 'nowrap' }}>
        <Tex tex={sum} size={56} />
      </Rel>
      {children}
      {s > 0 && (
        <div style={{ position: 'absolute', right: 20, bottom: 18, width: 64, height: 64, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})` }}>✗</div>
      )}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const tw = (a: number) => ({ x: 28, y: 108 + a * 0 });
  void tw;
  const red = [s(0, 0.6), s(1, 0.6), s(3, 0.7), s(4, 0.6), 0]; // A B D? (mapped below by index)
  void red;
  const stateAt = (i: number) => {
    // A=0 B=1 C=2 D=3 E=4
    const t = [s(0, 0.5), s(1, 0.5), 1e9, s(4, 0.5), s(3, 0.5)][i];
    if (i === 2) return 'green' as const;
    return f >= t ? ('red' as const) : ('plain' as const);
  };
  return (
    <>
      <TrapCard cx={520} cy={330} start={s(0, 0)} letter="A" val="54" sum={'= 9 \\times 6'} sumStart={s(0, 0.55)} stamp={s(0, 0.8)}>
        <Strip x={28} y={110} vals={[3, 3, 3]} top={3} low={C.violet} start={s(0, 0.3)} cross cell={[64, 60]} />
        <Strip x={310} y={110} vals={[2, 2, 2]} top={2} low={C.primary} start={s(0, 0.45)} cross cell={[64, 60]} />
      </TrapCard>
      <TrapCard cx={1400} cy={330} start={s(1, 0)} letter="B" val="63" sum={'= 9 \\times 7'} sumStart={s(1, 0.55)} stamp={s(1, 0.8)}>
        <Strip x={28} y={110} vals={[3, 3, 3]} top={3} low={C.violet} start={s(1, 0.3)} cross cell={[64, 60]} />
        <Strip x={310} y={110} vals={[2, 2, 2]} top={2} low={C.primary} start={s(1, 0.45)} cell={[64, 60]} />
      </TrapCard>
      <TrapCard cx={520} cy={600} start={s(2, 0)} letter="E" val="108" sum={'= 12 \\times 9'} sumStart={s(3, 0.5)} stamp={s(3, 0.8)}>
        <Rel x={28} y={90} start={s(2, 0.45)}>
          <Tex tex={'12 = 3 \\times 4'} size={52} />
        </Rel>
        <Strip x={330} y={110} vals={[3, 3, 3]} top={3} low={C.violet} start={s(3, 0.1)} cell={[64, 60]} />
        <Rel x={28} y={150} start={s(3, 0.45)}>
          <Tex tex={'9 = 3 \\times 3'} size={48} color={C.green} />
        </Rel>
        <Rel x={550} y={114} start={s(3, 0.25)} style={{ fontSize: 52, fontWeight: 900, color: C.red, background: C.card, border: `4px solid ${C.red}`, borderRadius: 999, padding: '0 18px' }}>×3</Rel>
      </TrapCard>
      <TrapCard cx={1400} cy={600} start={s(4, 0)} letter="D" val="84" sum={'= 12 \\times 7'} sumStart={s(4, 0.4)} stamp={s(4, 0.8)}>
        <Rel x={28} y={106} start={s(4, 0.2)}>
          <Tex tex={'12 = 3 \\times 4'} size={52} />
        </Rel>
        <Strip x={330} y={110} vals={[3, 3, 3]} top={3} low={C.violet} start={s(4, 0.3)} cell={[64, 60]} />
        <Rel x={550} y={114} start={s(4, 0.35)} style={{ fontSize: 52, fontWeight: 900, color: C.red, background: C.card, border: `4px solid ${C.red}`, borderRadius: 999, padding: '0 18px' }}>×3</Rel>
      </TrapCard>
      <ChoiceRow cx={960} y={740} start={() => 4} state={stateAt} scale={0.9} />
    </>
  );
};

// ---------- variant ----------

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e: ES[] = ['green', 'green', 'green'];
  return (
    <>
      <Text x={960} y={100} w={1200} size={56} weight={900} color={C.violet} align="center" style={fadeUp(f, 0)}>
        Your turn!
      </Text>
      <Tri edges={e} pills={[0, 1, 2].map((i) => ({ t: 'lcm = 100', op: pop(f, at(scene, 0, 0.35 + i * 0.12), 30) }))} cy={400} />
      <Ex x={0} y={690} tex={'100 = 2^{2} \\times 5^{2}'} size={80} start={at(scene, 1, 0.3)} center={1} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fade = 1 - ease(f, at(scene, 3, 0.02), 10);
  const board = (y: number, color: string, tag: string, t0: number, withStart: (n: number) => number, res: number) => (
    <>
      <Rel x={50} y={y + 24} start={t0} style={{ fontSize: 60, fontWeight: 900, color, width: 90, textAlign: 'center' }}>{tag}</Rel>
      <Strip x={170} y={y + 10} vals={[2, 2, 2]} top={2} low={color} start={withStart(0)} />
      <Cols top={2} color={color} xs={[500, 790, 1080]} y0={y + 10} titleStart={() => 99999} start={(k, s) => withStart(1 + k * 2 + s)} />
      <Ex x={1380} y={y + 20} tex={'1 + 3 \\times 2 = 7'} size={60} color={color} start={res} />
    </>
  );
  return (
    <>
      <div style={{ opacity: fade }}>
        {board(150, C.violet, '2s', at(scene, 0, 0.0), (n) => at(scene, 0, 0.12 + n * 0.1), at(scene, 0, 0.8))}
        {board(430, C.primary, '5s', at(scene, 1, 0.0), (n) => at(scene, 1, 0.08 + n * 0.1), at(scene, 1, 0.7))}
        <Ex x={0} y={690} tex={'7 \\times 7 = 49'} size={100} color={C.green} start={at(scene, 2, 0.1)} center={1} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 250, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', gap: 30, ...fadeUp(f, at(scene, 3, 0.1)) }}>
        {[
          ['1', 'three 100s'],
          ['24', 'two 100s'],
          ['24', 'one 100'],
        ].map(([v, l], i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 30 }}>
            {i > 0 && <Tex tex={'+'} size={90} />}
            <div style={{ textAlign: 'center' }}>
              <Tex tex={v} size={100} color={C.green} />
              <div style={{ fontSize: 44, fontWeight: 800, color: C.muted, marginTop: 6 }}>{l}</div>
            </div>
          </div>
        ))}
        <Tex tex={'= 49'} size={100} color={C.green} />
      </div>
      <Sequence from={at(scene, 2, 0.88)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Confetti x={1500} y={800} start={at(scene, 2, 0.88)} seed={7} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const thumbs = 1 - ease(f, at(scene, 2, 0.02), 10);
  return (
    <>
      <div style={{ opacity: thumbs }}>
        <div style={{ position: 'absolute', left: 210, top: 140, width: 1500, textAlign: 'center', fontSize: 66, fontWeight: 900, lineHeight: 1.3, ...fadeUp(f, at(scene, 0, 0.1)) }}>
          For <span style={{ color: C.primary }}>each prime</span>, at least <span style={{ color: C.violet }}>two of the three</span> numbers reach the top power.
        </div>
        <div style={{ position: 'absolute', left: 90, top: 470, width: 780, background: C.card, border: `6px solid ${C.violet}`, borderRadius: 32, padding: '22px 0', textAlign: 'center', whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 1, 0.15)) }}>
          <div style={{ fontSize: 44, fontWeight: 800, color: C.violet, marginBottom: 4 }}>for the 2s</div>
          <Tex tex={'1 + 3 \\times (\\text{top power})'} size={56} />
        </div>
        <Ex x={880} y={520} tex={'\\times'} size={110} start={at(scene, 1, 0.55)} />
        <div style={{ position: 'absolute', left: 1050, top: 470, width: 780, background: C.card, border: `6px solid ${C.primary}`, borderRadius: 32, padding: '22px 0', textAlign: 'center', whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 1, 0.7)) }}>
          <div style={{ fontSize: 44, fontWeight: 800, color: C.primary, marginBottom: 4 }}>for the 3s</div>
          <Tex tex={'1 + 3 \\times (\\text{top power})'} size={56} />
        </div>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.25)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5, false),
  'sol1-split': Split,
  'sol1-twos': Twos,
  'sol1-threes': Threes,
  'sol1-answer': Answer1,
  'sol2-pigeon': Pigeon,
  'sol2-cases': Cases,
  traps: Traps,
  variant: Variant,
  try2: makePause(5, true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the hook "More Than 35?" + the triangle of three boxes, all edges lcm 72. No answer.
const TP: Record<string, [number, number]> = { a: [370, 210], b: [200, 500], c: [540, 500] };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['More Than', <span style={{ color: C.violet }}>35?</span>]}>
    <div style={{ position: 'relative', width: 720, height: 640, marginRight: -30 }}>
      <svg width={720} height={640} style={{ position: 'absolute', left: 0, top: 0 }}>
        {[['a', 'b'], ['b', 'c'], ['c', 'a']].map(([p, q], i) => (
          <line key={i} x1={TP[p][0]} y1={TP[p][1] - 40} x2={TP[q][0]} y2={TP[q][1] - 40} stroke={C.green} strokeWidth={12} strokeLinecap="round" />
        ))}
      </svg>
      {['a', 'b', 'c'].map((k) => (
        <div key={k} style={{ position: 'absolute', left: TP[k][0] - 85, top: TP[k][1] - 40 - 60, width: 170, height: 120, background: C.card, border: `5px solid ${C.ink}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, fontStyle: 'italic', fontFamily: 'Georgia, serif', boxShadow: '0 8px 24px rgba(30,40,80,0.12)' }}>{k}</div>
      ))}
      {[[200, 318], [540, 318], [370, 548]].map(([x, y], i) => (
        <div key={i} style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', background: C.card, border: `6px solid ${C.green}`, color: '#12994f', borderRadius: 999, padding: '2px 22px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>
          lcm 72
        </div>
      ))}
    </div>
  </ThumbFrame>
);
