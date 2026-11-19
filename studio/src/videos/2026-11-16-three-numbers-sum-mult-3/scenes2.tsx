import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer, Confetti } from '../../lib/ui';
import { Board, CHIME, ChoiceRow, Chip, L, Label, Mk, Pieces, RC, RED, sorted, tA, tB, tR, tS, tV, tRem, win, type Fx } from './parts';

const FADE = (f: number, t: number) => 1 - ease(f, t, 12);

// ============================================================ patterns (Solution 1, part 2)
const PX = 790;
const PROWS: { y: number; r: [number, number, number]; sum: number; ok: boolean }[] = [
  { y: 180, r: [0, 0, 0], sum: 0, ok: true },
  { y: 260, r: [1, 1, 1], sum: 3, ok: true },
  { y: 340, r: [2, 2, 2], sum: 6, ok: true },
  { y: 420, r: [0, 1, 2], sum: 3, ok: true },
  { y: 500, r: [1, 1, 2], sum: 4, ok: false },
];
const rowTex = (r: [number, number, number], sum: number) => `${tRem(r[0], String(r[0]))} + ${tRem(r[1], String(r[1]))} + ${tRem(r[2], String(r[2]))} = ${sum}`;

const Card: React.FC<{ x: number; y: number; w: number; start: number; size?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, w, start, size = 52, align = 'left', children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '10px 32px', fontSize: size, fontWeight: 800, lineHeight: 1.3, textAlign: align, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 12) }}>
      {children}
    </div>
  );
};

export const Patterns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rt = [L(scene, 2, 0.15), L(scene, 2, 0.45), L(scene, 2, 0.75), L(scene, 3, 0.4), L(scene, 4, 0.45)];
  const mt = [L(scene, 3, 0.12), L(scene, 3, 0.18), L(scene, 3, 0.24), L(scene, 3, 0.85), L(scene, 4, 0.82)];
  const l6 = L(scene, 6, 0);
  const g = L(scene, 5, 0.3);
  const gl = f >= g && f < l6 ? Math.sin(Math.min(1, (f - g) / 30) * Math.PI * 0.5 + 0.2) : 0;
  const m = ease(f, L(scene, 6, 0.1), 14);
  const jump = ease(f, L(scene, 6, 0.2), 22);
  const mx = [900, 975, 1090, 1190, 1300, 1385, 1500];
  const mt6 = L(scene, 6, 0);
  return (
    <>
      <Board fx={sorted()} hdr={[-30, -30, -30]} />
      <div style={{ opacity: FADE(f, l6) }}>
        <Label x={PX} y={100} start={L(scene, 1, 0.2)} size={52} color={C.muted}>
          remainder patterns
        </Label>
        {PROWS.map((r, i) => (
          <div key={i}>
            <Pieces x={PX} y={r.y} size={52} pieces={[{ tex: rowTex(r.r, r.sum), t: rt[i] }]} />
            <Mk x={1172} y={r.y + 4} ok={r.ok} start={mt[i]} size={54} />
          </div>
        ))}
        <Label x={1245} y={PROWS[3].y + 8} start={L(scene, 3, 0.4)} size={48} color={C.ink}>
          all different
        </Label>
        <Label x={1245} y={PROWS[4].y + 8} start={L(scene, 4, 0.2)} size={48} color={C.ink}>
          two same, one different
        </Label>
        {gl > 0 && <div style={{ position: 'absolute', left: PX - 20, top: PROWS[1].y - 8, width: 400, height: 84, borderRadius: 18, border: `6px solid ${C.ink}`, opacity: gl, boxShadow: `0 0 24px ${C.violet}` }} />}
      </div>
      {/* L6: start from three the same, change one remainder */}
      <div style={{ opacity: ease(f, mt6, 12) }}>
        <Pieces x={mx[0]} y={200} size={80} pieces={[{ tex: tV('1'), t: mt6 }]} />
        <Pieces x={mx[1]} y={200} size={80} pieces={[{ tex: '+', t: mt6 }]} />
        <div style={{ position: 'absolute', left: mx[2], top: 200 }}>
          <div style={{ position: 'absolute', opacity: 1 - m }}><Tex tex={tV('1')} size={80} /></div>
          <div style={{ position: 'absolute', opacity: m, transform: `scale(${0.8 + 0.2 * m})` }}><Tex tex={tA('2')} size={80} /></div>
        </div>
        <Pieces x={mx[3]} y={200} size={80} pieces={[{ tex: '+', t: mt6 }]} />
        <Pieces x={mx[4]} y={200} size={80} pieces={[{ tex: tV('1'), t: mt6 }]} />
        <Pieces x={mx[5]} y={200} size={80} pieces={[{ tex: '=', t: mt6 }]} />
        <div style={{ position: 'absolute', left: mx[6], top: 200 }}>
          <div style={{ position: 'absolute', opacity: 1 - m }}><Tex tex="3" size={80} /></div>
          <div style={{ position: 'absolute', opacity: m }}><Tex tex={tR('4')} size={80} /></div>
        </div>
        {m > 0 && (
          <div style={{ position: 'absolute', left: mx[2] + (mx[6] - mx[2]) * jump - 10, top: 118 - 34 * Math.sin(jump * Math.PI), fontSize: 56, fontWeight: 900, color: C.amber, opacity: m }}>+1</div>
        )}
        <Mk x={1610} y={214} ok={false} start={L(scene, 6, 0.4)} size={64} />
      </div>
      <Card x={PX + 60} y={400} w={960} start={L(scene, 6, 0.55)} size={52}>
        <div>change one remainder:</div>
        <div>the sum moves by 1 or 2</div>
        <div style={{ color: RED }}>not a multiple of 3</div>
      </Card>
    </>
  );
};

// ============================================================ count (Solution 1, part 3)
export const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fx: Record<number, Fx> = sorted();
  const ct = [0.45, 0.58, 0.7, 0.82].map((t) => L(scene, 2, t));
  const ce = [ct[1], ct[2], ct[3], L(scene, 3, 0)];
  [3, 6, 9, 12].forEach((k, i) => (fx[k] = { move: -100, cross: { t: ct[i], end: ce[i] } }));
  const ring = { c: C.ink, t: L(scene, 4, 0.3), end: L(scene, 5, 0) };
  [3, 1, 2].forEach((k) => (fx[k] = { move: -100, ring }));
  const ans = L(scene, 6, 0.93);
  const done = f >= ans;
  return (
    <>
      <ChoiceRow x={880} y={105} size={48} gap={14} marks={done ? { 3: { c: 'green', a: ans } } : {}} />
      <Board fx={fx} hdr={[-30, -30, -30]} badge={[L(scene, 3, 0.42), L(scene, 3, 0.48), L(scene, 3, 0.54)]} badgeText={['4', '4', '4']} />
      <Card x={880} y={205} w={720} start={L(scene, 1, 0.3)} size={50}>all 3 from one group</Card>
      {ct.map((t, i) => (
        <Label key={i} x={880} y={300} start={t} end={i === 3 ? L(scene, 2, 0.9) : ce[i]} size={56} color={RED}>
          leave one out: {i + 1}
        </Label>
      ))}
      <Pieces x={880} y={290} size={60} pieces={[{ tex: '\\text{one group: } 4 \\text{ ways}', t: L(scene, 2, 0.9) }]} />
      <Pieces x={880} y={375} size={64} pieces={[{ tex: '3 \\times 4 =', t: L(scene, 3, 0.35) }, { tex: '12', t: L(scene, 3, 0.85) }]} />
      <Card x={880} y={470} w={720} start={L(scene, 1, 0.65)} size={50}>one from each group</Card>
      <Label x={475} y={765} w={760} align="center" size={50} start={L(scene, 4, 0.2)} end={L(scene, 5, 0)}>
        4 choices from each group
      </Label>
      <Pieces x={880} y={555} size={64} pieces={[{ tex: '4 \\times 4 \\times 4 =', t: L(scene, 5, 0.3) }, { tex: '64', t: L(scene, 5, 0.75) }]} />
      <Label x={880} y={635} start={L(scene, 5, 0.5)} size={48} color={C.muted}>
        each from its own group
      </Label>
      <Pieces x={880} y={715} size={72} pieces={[{ tex: '12 + 64 =', t: L(scene, 6, 0.25) }, { tex: tS('76'), t: L(scene, 6, 0.88) }]} />
      <Confetti x={1690} y={745} start={ans} seed={7} />
      <Answer x={1690} y={745} value="76" start={ans} chime={CHIME} />
    </>
  );
};

// ============================================================ complement (Solution 2)
const ORDERS = ['1 5 9', '1 9 5', '5 1 9', '5 9 1', '9 1 5', '9 5 1'];
const OC: Record<string, number> = { 1: 1, 5: 2, 9: 0 };
export const Complement: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l5 = L(scene, 5, 0);
  const l10 = L(scene, 10, 0);
  const bad = { ring: { c: RED, t: L(scene, 5, 0.55) } };
  const fx: Record<number, Fx> = { ...sorted(), 1: { move: -100, ...bad }, 4: { move: -100, ...bad }, 2: { move: -100, ...bad } };
  return (
    <>
      <ChoiceRow x={880} y={105} size={48} gap={14} marks={{ 3: { c: 'green', a: -30 } }} />
      <Chip x={110} y={140} start={4} color={C.ink} size={52}>
        all picks − bad picks
      </Chip>
      {/* left: the "all picks" box, then the small board */}
      <div style={{ opacity: FADE(f, l5) }}>
        <div style={{ position: 'absolute', left: 110, top: 240, width: 680, height: 470, boxSizing: 'border-box', background: C.card, border: `5px solid ${C.line}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
        <Label x={140} y={256} start={6} size={56}>
          all picks
        </Label>
        <Label x={380} y={268} start={L(scene, 3, 0.3)} size={42} color={C.muted}>
          1 pick = 6 orders
        </Label>
        {ORDERS.map((o, i) => {
          const t = L(scene, 3, 0.3 + i * 0.09);
          const cx = 140 + (i % 3) * 215;
          const cy = 350 + Math.floor(i / 3) * 100;
          return (
            <div key={i} style={{ position: 'absolute', left: cx, top: cy, opacity: ease(f, t, 10), transform: `scale(${0.8 + 0.2 * ease(f, t, 10)})`, background: '#fff', border: `4px solid ${C.line}`, borderRadius: 20, padding: '2px 22px', fontSize: 56, fontWeight: 800, whiteSpace: 'nowrap' }}>
              {o.split(' ').map((d, j) => (
                <span key={j} style={{ color: C.ink, marginRight: j < 2 ? 14 : 0 }}>{d}</span>
              ))}
            </div>
          );
        })}
        <Label x={450} y={580} w={640} align="center" size={110} start={L(scene, 4, 0.7)} color={C.ink}>
          220
        </Label>
      </div>
      <Board s={0.8} ty={130} fx={fx} hdr={[-30, -30, -30]} o={ease(f, l5, 14) * FADE(f, l10)} />
      <Label x={110} y={700} w={760} start={L(scene, 5, 0.6)} end={l10} size={48} color={RED}>
        two from one group
      </Label>
      <Label x={110} y={760} w={760} start={L(scene, 5, 0.6)} end={l10} size={48} color={RED}>
        + one from another
      </Label>
      {/* right panel, first half */}
      <div style={{ opacity: FADE(f, l5) }}>
        <Pieces x={880} y={230} size={64} pieces={[{ tex: '12 \\times 11 \\times 10 =', t: L(scene, 2, 0.3) }, { tex: '1320', t: L(scene, 2, 0.75) }]} />
        <Label x={1580} y={246} start={L(scene, 2, 0.08)} size={48} color={C.muted}>
          in order
        </Label>
        <Pieces x={880} y={340} size={64} pieces={[{ tex: '3 \\times 2 \\times 1 =', t: L(scene, 3, 0.25) }, { tex: '6', t: L(scene, 3, 0.85) }]} />
        <Pieces x={880} y={450} size={64} pieces={[{ tex: '1320 \\div 6 =', t: L(scene, 4, 0.12) }, { tex: '220 \\text{ picks}', t: L(scene, 4, 0.62) }]} />
      </div>
      <Chip x={880} y={225} start={l5} color={C.ink} size={52}>
        220 picks in all
      </Chip>
      <Pieces x={880} y={310} size={64} pieces={[{ tex: '3 \\times 2 =', t: L(scene, 6, 0.5) }, { tex: '6', t: L(scene, 6, 0.88) }]} />
      <Label x={1330} y={324} start={L(scene, 6, 0.4)} size={48} color={C.muted}>
        which groups
      </Label>
      <Pieces x={880} y={410} size={64} pieces={[{ tex: '\\dfrac{4 \\times 3}{2} =', t: L(scene, 7, 0.4) }, { tex: '6', t: L(scene, 7, 0.88) }]} />
      <Label x={1330} y={450} start={L(scene, 7, 0.6)} size={48} color={C.muted}>
        pair has 2 orders
      </Label>
      <Pieces x={880} y={560} size={64} pieces={[{ tex: '6 \\times 6 \\times 4 =', t: L(scene, 8, 0.3) }, { tex: `${tR('144')} \\text{ bad}`, t: L(scene, 8, 0.8) }]} />
      <Label x={1010} y={638} start={L(scene, 8, 0.5)} size={36} color={C.muted}>
        single: 4 choices
      </Label>
      <Pieces x={880} y={685} size={72} pieces={[{ tex: '220 - 144 =', t: L(scene, 9, 0.2) }, { tex: tS('76'), t: L(scene, 9, 0.62) }]} />
      <Mk x={1470} y={696} ok start={L(scene, 9, 0.85)} size={64} />
      <Card x={110} y={250} w={720} start={l10} size={52}>
        <div>pick this when</div>
        <div>the bad picks are</div>
        <div>easier to count,</div>
        <div>or to double check</div>
      </Card>
    </>
  );
};
void [win, tB, RC, OC];
