import { useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { staticFile } from 'remotion';

export const SLUG = '2026-12-24-even-sides-thirty-six';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const CARD_SHADOW = '0 6px 22px rgba(30,40,80,0.08)';
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const seg = (f: number, a: number, b: number) => Math.max(0, Math.min(1, (f - a) / Math.max(1, b - a)));

// ---------- to-scale triangles ----------
/** Triangle with sides a, b, c (base c along the bottom), y grows downward, in side-length units. */
const geom = (a: number, b: number, c: number): Pt[] => {
  const x = (b * b + c * c - a * a) / (2 * c);
  const y = Math.sqrt(Math.max(0, b * b - x * x));
  return [[0, 0], [c, 0], [x, -y]];
};
const place = (pts: Pt[], cx: number, cy: number, u: number): Pt[] => {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const mx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const my = (Math.min(...ys) + Math.max(...ys)) / 2;
  return pts.map((p): Pt => [cx + (p[0] - mx) * u, cy + (p[1] - my) * u]);
};
const mix = (p: Pt[], q: Pt[], t: number): Pt[] => p.map((a, i): Pt => [lerp(a[0], q[i][0], t), lerp(a[1], q[i][1], t)]);
const tri = (a: number, b: number, c: number, cx: number, cy: number, u: number) => place(geom(a, b, c), cx, cy, u);

/** Labels at the middle of each edge (AB, BC, CA = c, a, b), pushed away from the centre. */
const SideLabels: React.FC<{ pts: Pt[]; labels: React.ReactNode[]; op?: number; push?: number; size?: number; colors?: string[] }> = ({ pts, labels, op = 1, push = 46, size = 52, colors }) => {
  if (op <= 0) return null;
  const g: Pt = [(pts[0][0] + pts[1][0] + pts[2][0]) / 3, (pts[0][1] + pts[1][1] + pts[2][1]) / 3];
  return (
    <>
      {labels.map((l, i) => {
        const a = pts[i];
        const b = pts[(i + 1) % 3];
        const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        let dx = m[0] - g[0];
        let dy = m[1] - g[1];
        const n = Math.hypot(dx, dy) || 1;
        dx /= n; dy /= n;
        return (
          <div key={i} style={{ position: 'absolute', left: m[0] + dx * push - 100, top: m[1] + dy * push - 36, width: 200, textAlign: 'center', fontSize: size, fontWeight: 900, color: colors?.[i] ?? C.ink, opacity: op, lineHeight: '72px' }}>
            {l}
          </div>
        );
      })}
    </>
  );
};

// ---------- small helpers ----------
const Tag: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode; size?: number; op?: number }> = ({ x, y, start, color, children, size = 42, op = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 12) * op }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; color?: string; op?: number }> = ({ x, y, start, tex, size = 56, color = C.ink, op = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 12) * op }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; start: number; children: React.ReactNode; color?: string; size?: number }> = ({ x, y, w, start, children, color = C.violet, size = 42 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 22, borderLeft: `12px solid ${color}`, padding: '14px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.35, boxShadow: CARD_SHADOW, ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size?: number; children: React.ReactNode; start?: number }> = ({ x, y, w, size = 50, children, start = 4 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '28px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

const CHOICES = ['5', '7', '10', '14', '27'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hi?: number; hiAt?: number; hiColor?: string; size?: number }> = ({ x, y, start, hi, hiAt = 0, hiColor = C.green, size = 52 }) => {
  const f = useCurrentFrame();
  const on = hi !== undefined ? ease(f, hiAt, 12) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const h = i === hi ? on : 0;
        return (
          <div key={c} style={{ ...fadeUp(f, start(i), 10), background: h > 0.5 ? hiColor : C.card, color: h > 0.5 ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: size, fontWeight: 800, boxShadow: CARD_SHADOW, transform: `scale(${1 + h * 0.12})` }}>
            <span style={{ opacity: 0.6, fontSize: size * 0.7, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- row list (rows of chips 'a, b') ----------
type Ghost = { p: [number, number]; slot: number; at: number; out?: number; note?: string; noteSlot?: number };
type RowCfg = { c: number; eq?: string; pairs: [number, number][]; times: number[]; cnt?: number; cntAt?: number; ghost?: Ghost; grey?: boolean; labelAt?: number; eqAt?: number; mirror?: boolean };
const PITCH = 158;

const Chip: React.FC<{ x: number; y: number; s: number; text: string; color?: string; soft?: string }> = ({ x, y, s, text, color = C.violet, soft = C.violetSoft }) => (
  <div style={{ position: 'absolute', left: x, top: y + 15, width: 148, height: 66, borderRadius: 18, background: soft, border: `3px solid ${color}`, color: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 900, transform: `scale(${s})`, opacity: Math.min(1, s), whiteSpace: 'nowrap' }}>
    {text}
  </div>
);

const RowTable: React.FC<{ rows: RowCfg[]; y0: number; pitch: number; chipX: number; bubbleX: number; eqX?: number; op?: number }> = ({ rows, y0, pitch, chipX, bubbleX, eqX = 330, op = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: op }}>
      {rows.map((r, ri) => {
        const y = y0 + ri * pitch;
        const bp = r.cntAt === undefined ? 0 : pop(f, r.cntAt);
        const la = ease(f, r.labelAt ?? r.times[0] - 12, 10);
        return (
          <div key={r.c} style={{ opacity: r.grey ? 0.55 : 1 }}>
            <div style={{ position: 'absolute', left: 50, top: y, width: 1810, height: 96, background: C.card, borderRadius: 26, boxShadow: '0 3px 12px rgba(30,40,80,0.06)', opacity: la }} />
            <div style={{ position: 'absolute', left: 80, top: y, height: 96, display: 'flex', alignItems: 'center', fontSize: 46, fontWeight: 900, opacity: la, whiteSpace: 'nowrap' }}>
              <span style={{ color: C.muted, fontSize: 32, marginRight: 10, fontWeight: 800 }}>longest</span>{r.c}
            </div>
            {r.eq && (
              <div style={{ position: 'absolute', left: eqX, top: y + 14, opacity: ease(f, r.eqAt ?? r.times[0] - 8, 10), whiteSpace: 'nowrap' }}>
                <Tex tex={r.eq} size={44} color={C.muted} />
              </div>
            )}
            {r.pairs.map((p, i) => {
              const s = pop(f, r.times[i]);
              if (s <= 0) return null;
              return <Chip key={i} x={chipX + i * PITCH} y={y} s={s} text={`${p[0]}, ${p[1]}`} color={r.grey ? C.muted : C.violet} soft={r.grey ? C.line : C.violetSoft} />;
            })}
            {r.ghost && (() => {
              const g = r.ghost;
              const o = ease(f, g.at, 8) * (g.out !== undefined ? 1 - ease(f, g.out, 8) : 1);
              return (
                <>
                  <div style={{ opacity: o * 0.9 }}>
                    <Chip x={chipX + g.slot * PITCH} y={y} s={1} text={`${g.p[0]}, ${g.p[1]}`} color={C.red} soft="#fde8e8" />
                  </div>
                  {g.note && (
                    <div style={{ position: 'absolute', left: chipX + (g.noteSlot ?? g.slot + 1) * PITCH, top: y + 18, opacity: o, whiteSpace: 'nowrap', fontSize: 44, fontWeight: 900, color: C.red }}>{g.note}</div>
                  )}
                </>
              );
            })()}
            {bp > 0 && r.cnt !== undefined && (
              <div style={{ position: 'absolute', left: bubbleX, top: y - 2, width: 100, height: 100, borderRadius: '50%', background: C.violet, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, transform: `scale(${bp})` }}>
                {r.cnt}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const lab = (a: number, b: number, c: number) => [c, a, b];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = at(scene, 0);
  const U = 30;
  const T1 = tri(10, 12, 14, 960, 520, U);
  const T2 = tri(8, 14, 14, 960, 520, U);
  const T3 = tri(12, 12, 12, 960, 520, U);
  const bend = ease(f, l + 40, 34);
  const pts = mix(mix(T1, T2, seg(f, l + 84, l + 112)), T3, seg(f, l + 120, l + 148));
  return (
    <>
      <div style={{ position: 'absolute', left: 960 - 18 * 30, top: 250, width: 36 * 30, height: 40, borderRadius: 20, background: C.primary, opacity: (1 - bend) * ease(f, 2, 10), display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 30, fontWeight: 900 }}>36 inches of wire</div>
      <Stage>
        <Poly pts={pts} progress={bend} color={C.primary} width={12} fill={C.primary} fillOpacity={0.1} />
      </Stage>
      <Tag x={700} y={140} start={l + 50} color={C.violet} size={48}>even sides only</Tag>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard x={90} y={140} w={1500} size={52} start={4}>
        <span>A triangle has a <Mark on={L(1, 0.5)}>perimeter of 36</Mark>. </span>
        <span>All three side lengths are <Mark on={L(2, 0.4)}>even whole numbers</Mark>. </span>
        <span>How many such triangles are there? </span>
      </QCard>
      <Tag x={90} y={560} start={L(1, 0.6)} color={C.primary} size={44}>perimeter 36</Tag>
      <Tag x={90} y={650} start={L(2, 0.7)} color={C.violet} size={44}>every side even</Tag>
      <Tag x={720} y={650} start={L(3, 0.7)} color={C.amber} size={44}>same three sides = one triangle</Tag>
      <ChoiceRow x={90} y={400} start={(i) => L(4, 0.15 + i * 0.13)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = tri(10, 12, 14, 480, 480, 38);
  const t2 = tri(14, 12, 10, 1380, 480, 38).map((p): Pt => p);
  return (
    <>
      <Eq x={90} y={120} start={at(scene, 0, 0.3)} tex={'\\text{even}+\\text{even}+\\text{even}=36'} size={64} />
      <Stage>
        <Poly pts={t1} progress={ease(f, at(scene, 1, 0.1), 24)} color={C.violet} width={8} fill={C.violet} />
        <Poly pts={t2} progress={ease(f, at(scene, 1, 0.45), 24)} color={C.violet} width={8} fill={C.violet} />
      </Stage>
      <SideLabels pts={t1} labels={lab(10, 12, 14)} op={ease(f, at(scene, 1, 0.2), 10)} />
      <SideLabels pts={t2} labels={lab(14, 12, 10)} op={ease(f, at(scene, 1, 0.55), 10)} />
      <Text x={930} y={440} w={120} size={110} weight={900} color={C.green} align="center" style={fadeUp(f, at(scene, 1, 0.75))}>=</Text>
      <Tag x={600} y={740} start={at(scene, 1, 0.8)} color={C.violet} size={42}>same three sides = one triangle</Tag>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={170} w={1050} size={50} start={6}>
      A triangle has a perimeter of 36, and all three sides are even whole numbers. How many such triangles are there?
    </QCard>
    <Tag x={90} y={560} start={14} color={C.amber} size={44}>perimeter 36 · every side even</Tag>
    <ChoiceRow x={90} y={690} start={() => 10} />
    <Countdown scene={scene} seconds={5} x={1560} y={520} tick={TICK} />
  </>
);

const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const u = 40;
  const x0 = 240;
  return (
    <>
      <Box x={90} y={130} w={1300} start={L(0, 0.35)} color={C.violet} size={44}>
        short + short <span style={{ color: C.red }}>&gt;</span> longest
      </Box>
      {/* bar of 36 split at 18 */}
      <div style={{ position: 'absolute', left: x0, top: 340, width: 36 * u, height: 70, borderRadius: 18, background: C.primary, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'flex-start', paddingLeft: 40, fontSize: 44, fontWeight: 900, opacity: ease(f, L(1, 0.15), 10) }}>36</div>
      <div style={{ position: 'absolute', left: x0 + 18 * u - 3, top: 310, width: 6, height: 130, background: C.red, opacity: ease(f, L(1, 0.6), 8) }} />
      <div style={{ position: 'absolute', left: x0 + 18 * u - 60, top: 445, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.red, opacity: ease(f, L(1, 0.65), 8) }}>18</div>
      <Eq x={90} y={520} start={L(1, 0.7)} tex={'\\text{longest}<18'} size={64} />
      <Eq x={90} y={630} start={L(2, 0.45)} tex={'\\text{even}\\Rightarrow\\text{longest}\\le 16'} size={64} />
      <Eq x={1130} y={620} start={L(3, 0.3)} tex={'10+10+10=30'} size={60} color={C.red} />
      <Tag x={1130} y={725} start={L(3, 0.45)} color={C.red} size={44}>too short</Tag>
      <Tag x={1130} y={520} start={L(3, 0.1)} color={C.primary} size={46}>12 at least</Tag>
    </>
  );
};

const List: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const span = (i: number, n: number, a = 0.1, b = 0.75) => Array.from({ length: n }, (_, k) => L(i, n > 1 ? a + (b - a) * (k / (n - 1)) : a));
  const rows: RowCfg[] = [
    { c: 16, eq: '36-16=20', eqAt: L(0, 0.25), labelAt: L(0, 0.1), pairs: [[4, 16], [6, 14], [8, 12], [10, 10]], times: [L(0, 0.75), ...span(2, 3, 0.2, 0.55)], cnt: 4, cntAt: L(2, 0.92),
      ghost: { p: [2, 18], slot: 1, at: L(1, 0.25), out: L(2, 0.1), note: '18 > 16', noteSlot: 2 } },
    { c: 14, eq: '36-14=22', eqAt: L(3, 0.1), labelAt: L(3, 0.0), pairs: [[8, 14], [10, 12]], times: span(3, 2, 0.5, 0.75), cnt: 2, cntAt: L(3, 0.95),
      ghost: { p: [11, 11], slot: 2, at: L(4, 0.2), note: 'odd', noteSlot: 3 } },
    { c: 12, eq: '36-12=24', eqAt: L(5, 0.1), labelAt: L(5, 0.0), pairs: [[12, 12]], times: [L(5, 0.55)], cnt: 1, cntAt: L(5, 0.9) },
  ];
  return <RowTable rows={rows} y0={170} pitch={170} chipX={700} bubbleX={1560} eqX={330} />;
};

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = L(1) + scene.lines[1].frames;
  return (
    <>
      <div style={{ position: 'absolute', left: 90, top: 200, display: 'inline-flex', gap: 18, fontSize: 130, fontWeight: 900, whiteSpace: 'nowrap' }}>
        {['4', '+', '2', '+', '1', '='].map((t, i) => (
          <span key={i} style={{ color: i % 2 ? C.muted : C.violet, ...fadeUp(f, L(0, 0.05 + i * 0.12), 8) }}>{t}</span>
        ))}
      </div>
      <Text x={90} y={380} w={900} size={44} weight={800} color={C.muted} style={fadeUp(f, L(0, 0.5))}>longest 16 + longest 14 + longest 12</Text>
      <ChoiceRow x={90} y={560} start={() => 0} hi={1} hiAt={end - 24} />
      <Answer x={1480} y={330} value="7" start={end - 18} chime={CHIME} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const big = tri(10, 12, 14, 500, 400, 28);
  const small = tri(5, 6, 7, 1380, 400, 28);
  const halve = 1 - ease(f, L(4, 0), 10);
  const rows: RowCfg[] = [
    { c: 8, eq: '18-8=10', labelAt: L(5, 0.05), pairs: [[2, 8], [3, 7], [4, 6], [5, 5]], times: [L(5, 0.4), L(5, 0.55), L(5, 0.7), L(5, 0.85)], cnt: 4, cntAt: L(5, 0.97) },
    { c: 7, eq: '18-7=11', labelAt: L(6, 0.0), pairs: [[4, 7], [5, 6]], times: [L(6, 0.15), L(6, 0.25)], cnt: 2, cntAt: L(6, 0.33) },
    { c: 6, eq: '18-6=12', labelAt: L(6, 0.4), pairs: [[6, 6]], times: [L(6, 0.55)], cnt: 1, cntAt: L(6, 0.65) },
  ];
  return (
    <>
      <div style={{ opacity: halve }}>
        <Stage>
          <Poly pts={big} progress={ease(f, 6, 24)} color={C.violet} width={8} fill={C.violet} />
          <Poly pts={small} progress={ease(f, L(0, 0.55), 24)} color={C.primary} width={8} fill={C.primary} />
        </Stage>
        <SideLabels pts={big} labels={lab(10, 12, 14)} op={ease(f, 14, 10)} />
        <SideLabels pts={small} labels={lab(5, 6, 7)} op={ease(f, L(0, 0.7), 10)} />
        <Tag x={340} y={640} start={12} color={C.violet} size={44}>perimeter 36</Tag>
        <Tag x={1220} y={640} start={L(1, 0.5)} color={C.primary} size={44}>perimeter 18</Tag>
        <Text x={960} y={300} w={400} size={64} weight={900} color={C.primary} align="center" style={fadeUp(f, L(0, 0.5))}>÷ 2 ➜</Text>
        <Text x={960} y={420} w={400} size={64} weight={900} color={C.violet} align="center" style={fadeUp(f, L(2, 0.4))}>⬅ × 2</Text>
        <Tag x={640} y={720} start={L(3, 0.1)} color={C.green} size={46}>same number of triangles</Tag>
      </div>
      <Eq x={90} y={120} start={L(4, 0.25)} tex={'6\\le\\text{longest}<9'} size={60} />
      <Eq x={900} y={120} start={L(4, 0.75)} tex={'6+6+6=18'} size={60} />
      <RowTable rows={rows} y0={270} pitch={140} chipX={680} bubbleX={1560} eqX={330} />
      <Eq x={90} y={710} start={L(6, 0.8)} tex={'4+2+1=7'} size={64} color={C.green} />
      <Tag x={560} y={725} start={L(7, 0.3)} color={C.violet} size={44}>sides share a factor: divide it out</Tag>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const ph = (a: number, b?: number) => ease(f, L(a, 0), 8) * (b === undefined ? 1 : 1 - ease(f, L(b, 0), 8));
  const hi = f < L(2) ? 4 : f < L(4) ? 3 : f < L(6) ? 2 : 0;
  const hiAt = f < L(2) ? L(0, 0.05) : f < L(4) ? L(2, 0.05) : f < L(6) ? L(4, 0.05) : L(6, 0.05);
  const t11 = tri(11, 12, 13, 1380, 560, 30);
  const sm = tri(5, 6, 7, 560, 520, 26);
  const bg = tri(10, 12, 14, 1300, 520, 26);
  const r16: RowCfg = { c: 16, labelAt: L(4, 0.05), pairs: [[4, 16], [16, 4], [6, 14], [14, 6], [8, 12], [12, 8], [10, 10]], times: [0.1, 0.22, 0.34, 0.46, 0.58, 0.7, 0.82].map((t) => L(4, t)), cnt: 7, cntAt: L(5, 0.35) };
  const r14: RowCfg = { c: 14, labelAt: L(6, 0.05), grey: true, pairs: [[8, 14], [10, 12]], times: [L(6, 0.05), L(6, 0.05)] };
  return (
    <>
      <ChoiceRow x={90} y={150} start={() => 0} hi={hi} hiAt={hiAt} hiColor={C.red} size={46} />
      {/* E: odd sides */}
      <div style={{ opacity: ph(0, 2) }}>
        <Tag x={90} y={330} start={L(0, 0.3)} color={C.red} size={44}>every whole-number triangle</Tag>
        <Tag x={90} y={430} start={L(1, 0.5)} color={C.red} size={44}>11 and 13 are odd</Tag>
        <Stage><Poly pts={t11} progress={ease(f, L(1, 0.05), 24)} color={C.violet} width={8} fill={C.violet} /></Stage>
        <SideLabels pts={t11} labels={lab(11, 12, 13)} op={ease(f, L(1, 0.2), 10)} colors={[C.red, C.red, C.ink]} />
      </div>
      {/* D: double the count */}
      <div style={{ opacity: ph(2, 4) }}>
        <Eq x={90} y={280} start={L(2, 0.5)} tex={'7\\times 2=14'} size={80} color={C.red} />
        <Tag x={90} y={720} start={L(3, 0.1)} color={C.green} size={44}>only the sides double</Tag>
        <Stage>
          <Poly pts={sm} progress={ease(f, L(3, 0.15), 20)} color={C.primary} width={8} fill={C.primary} />
          <Poly pts={bg} progress={ease(f, L(3, 0.4), 20)} color={C.violet} width={8} fill={C.violet} />
        </Stage>
        <Text x={930} y={460} w={140} size={80} weight={900} color={C.green} align="center" style={fadeUp(f, L(3, 0.55))}>↔</Text>
        <Text x={960} y={690} w={600} size={44} weight={900} color={C.muted} align="center" style={fadeUp(f, L(3, 0.65))}>one small, one big</Text>
      </div>
      {/* C: both orders */}
      <div style={{ opacity: ph(4, 6) }}>
        <RowTable rows={[r16]} y0={300} pitch={170} chipX={340} bubbleX={1500} eqX={330} />
        <Tag x={340 + 6 * PITCH - 20} y={410} start={L(5, 0.05)} color={C.amber} size={38}>no flip</Tag>
        <Eq x={90} y={560} start={L(5, 0.6)} tex={'7+2+1=10'} size={80} color={C.red} />
      </div>
      {/* A: row skipped */}
      <div style={{ opacity: ph(6) }}>
        <RowTable rows={[r14]} y0={300} pitch={170} chipX={700} bubbleX={1500} eqX={330} />
        <Tag x={1100} y={320} start={L(6, 0.3)} color={C.red} size={44}>skipped</Tag>
        <Eq x={90} y={560} start={L(6, 0.6)} tex={'4+1=5'} size={80} color={C.red} />
      </div>
    </>
  );
};

const VARIANT_TXT = <>Every side is a multiple of <b>3</b>, and the perimeter is <b>39</b>. How many such triangles are there?</>;

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={90} y={200} w={1400} size={56} start={6}>{VARIANT_TXT}</QCard>
      <Tag x={90} y={560} start={at(scene, 0, 0.6)} color={C.primary} size={46}>every side a multiple of 3</Tag>
      <Tag x={90} y={660} start={at(scene, 0, 0.8)} color={C.violet} size={46}>perimeter 39</Tag>
      {f < 0 && null}
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={170} w={1050} size={50} start={6}>{VARIANT_TXT}</QCard>
    <Tag x={90} y={560} start={14} color={C.amber} size={44}>multiples of 3 · perimeter 39</Tag>
    <Countdown scene={scene} seconds={5} x={1560} y={520} tick={TICK} />
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const rows: RowCfg[] = [
    { c: 6, eq: '13-6=7', pairs: [[1, 6], [2, 5], [3, 4]], times: [L(2, 0.2), L(2, 0.32), L(2, 0.44)], labelAt: L(2, 0.1), cnt: 3, cntAt: L(2, 0.5) },
    { c: 5, eq: '13-5=8', pairs: [[3, 5], [4, 4]], times: [L(2, 0.7), L(2, 0.8)], labelAt: L(2, 0.6), cnt: 2, cntAt: L(2, 0.88) },
  ];
  const end = L(4) + scene.lines[4].frames;
  return (
    <>
      <Eq x={90} y={125} start={L(0, 0.4)} tex={'39\\div 3=13'} size={64} />
      <Eq x={90} y={245} start={L(1, 0.4)} tex={'\\text{longest}<\\dfrac{13}{2}\\Rightarrow\\text{longest}\\le 6'} size={60} />
      <Eq x={90} y={430} start={L(1, 0.75)} tex={'4+4+4=12'} size={56} color={C.red} />
      <Tag x={600} y={445} start={L(1, 0.85)} color={C.red} size={40}>too short</Tag>
      <RowTable rows={rows} y0={590} pitch={115} chipX={680} bubbleX={1300} />
      <Eq x={1100} y={300} start={L(3, 0.4)} tex={'3+2='} size={80} />
      <Answer x={1620} y={380} value="5" start={end - 18} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const out = fadeTo(f, L(1), 0, 12);
  const big = tri(10, 12, 14, 500, 400, 28);
  const small = tri(5, 6, 7, 1380, 400, 28);
  return (
    <>
      <div style={{ opacity: out }}>
        <Stage>
          <Poly pts={big} progress={ease(f, 6, 24)} color={C.violet} width={8} fill={C.violet} />
          <Poly pts={small} progress={ease(f, L(0, 0.3), 24)} color={C.primary} width={8} fill={C.primary} />
        </Stage>
        <SideLabels pts={big} labels={lab(10, 12, 14)} op={ease(f, 14, 10)} />
        <SideLabels pts={small} labels={lab(5, 6, 7)} op={ease(f, L(0, 0.4), 10)} />
        <Text x={960} y={360} w={400} size={64} weight={900} color={C.primary} align="center" style={fadeUp(f, L(0, 0.3))}>÷ 2 ➜</Text>
        <Tag x={640} y={700} start={L(0, 0.6)} color={C.green} size={50}>same count</Tag>
      </div>
      <SignOff start={L(1, 0.1)} text="Enjoy that shortcut!" />
      <Confetti x={960} y={380} start={L(1, 0.2)} seed={11} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-rule': Rule,
  'sol1-list': List,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`2026-12-24-even-sides-thirty-six-thumb`): a wire bent into a triangle, "?" on each side, a "36" tag. No count, no halving.
export const Thumb: React.FC = () => {
  const t = place(geom(10, 12, 14), 340, 230, 36);
  const g: Pt = [(t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Bend the', <span style={{ color: C.red }}>Wire</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <polygon points={t.map((p) => p.join(',')).join(' ')} fill={C.primary} fillOpacity={0.12} stroke={C.primary} strokeWidth={14} strokeLinejoin="round" />
        {t.map((a, i) => {
          const b = t[(i + 1) % 3];
          const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
          const n = Math.hypot(m[0] - g[0], m[1] - g[1]);
          const p: Pt = [m[0] + ((m[0] - g[0]) / n) * 58, m[1] + ((m[1] - g[1]) / n) * 58];
          return <text key={i} x={p[0]} y={p[1]} textAnchor="middle" dominantBaseline="central" fontSize={96} fontWeight={900} fill={C.violet}>?</text>;
        })}
        <rect x={190} y={520} width={300} height={110} rx={55} fill={C.violet} />
        <text x={340} y={576} textAnchor="middle" dominantBaseline="central" fontSize={80} fontWeight={900} fill="#fff">36</text>
      </svg>
    </ThumbFrame>
  );
};
