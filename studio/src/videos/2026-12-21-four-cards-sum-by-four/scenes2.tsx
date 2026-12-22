import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { BigReveal, COLX, COLY, Card, ChoiceRow, Chip, Label, Mk, Pat, Pieces, RC, RowLabels, SIX, T, boardPos, cx, patW, win, BOARD, type Fx } from './parts';

/** The 12 cards already on the board (rem rows). */
export const BoardStatic: React.FC<{ n?: number; top?: number; pitch?: number; h?: number; fs?: number; fx?: Record<number, Fx>; o?: number }> = ({ n = 12, top = 200, pitch = 130, h = 100, fs = 64, fx = {}, o = 1 }) => (
  <>
    {Array.from({ length: n }, (_, i) => i + 1).map((k) => {
      const p = boardPos(k, top, pitch);
      return <Card key={k} k={k} x={p.x} y={p.y} w={BOARD.w} h={h} fs={fs} fx={{ colorAt: -1, ...fx[k] }} o={o} />;
    })}
    <RowLabels start={[-30, -30, -30, -30]} top={top} pitch={pitch} h={h} />
  </>
);

// ============================================================ patterns
const PR = [
  { d: '0000', ok: false, note: 'only three 0s', L: 1, t: 0.2 },
  { d: '0013', ok: true, note: '1 + 3 = 4', L: 2, t: 0.45 },
  { d: '0022', ok: true, note: '2 + 2 = 4', L: 2, t: 0.75 },
  { d: '0112', ok: true, note: '1 + 1 + 2 = 4', L: 3, t: 0.4 },
  { d: '0233', ok: true, note: '2 + 3 + 3 = 8', L: 3, t: 0.8 },
  { d: '1111', ok: false, note: 'only three 1s', L: 4, t: 0.12 },
  { d: '3333', ok: false, note: 'only three 3s', L: 4, t: 0.4 },
  { d: '2222', ok: false, note: 'only three 2s', L: 4, t: 0.62 },
  { d: '1133', ok: true, note: '1 + 1 + 3 + 3 = 8', L: 5, t: 0.4 },
  { d: '1223', ok: true, note: '1 + 2 + 2 + 3 = 8', L: 5, t: 0.75 },
];
export const Patterns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t6 = T(scene, 6, 0.05);
  const fx: Record<number, Fx> = {};
  [4, 8, 12].forEach((k) => (fx[k] = { pulse: T(scene, 1, 0.45) }));
  return (
    <>
      <BoardStatic fx={fx} />
      <Label x={COLX} y={110} size={46} color={C.ink} start={T(scene, 0, 0.35)} end={t6} w={880}>
        remainders must add to 0, 4, 8 or 12
      </Label>
      {PR.map((r, i) => {
        const y0 = 190 + 70 * i;
        const fi = SIX.indexOf(r.d);
        const y = fi >= 0 ? y0 + (COLY(fi) - y0) * ease(f, t6, 26) : y0;
        const t = T(scene, r.L, r.t);
        const o = ease(f, t, 10) * (fi >= 0 ? 1 : 1 - ease(f, t6, 12));
        return (
          <div key={r.d}>
            <Pat d={r.d} x={COLX} y={y} o={o} bg={r.ok && fi >= 0 && f > t6 + 30} />
            <Mk x={COLX + patW() + 22} y={y + 4} ok={r.ok} start={t + 8} size={48} end={fi >= 0 ? undefined : t6} />
            <Label x={COLX + patW() + 90} y={y + 4} start={t + 12} end={t6} size={40} color={r.ok ? C.ink : C.red} w={520}>
              {r.note}
            </Label>
          </div>
        );
      })}
      <Label x={120} y={760} start={T(scene, 4, 0.5)} end={T(scene, 5, 0)} size={48} color={C.ink} w={800}>
        no zeros: the sum must be 8
      </Label>
      <Chip x={COLX} y={740} start={T(scene, 6, 0.3)} color={C.primary} solid size={52}>
        6 patterns
      </Chip>
    </>
  );
};

// ============================================================ count
const RESULT: Record<string, string> = { '0013': '3\\times3\\times3=27', '0112': '3\\times3\\times3=27', '0233': '3\\times3\\times3=27', '1223': '3\\times3\\times3=27', '0022': '3\\times3=9', '1133': '3\\times3=9' };
// groups used by each pattern, in colour order for the factor chips
const GROUPS: Record<string, number[]> = { '0013': [0, 1, 3], '0112': [0, 1, 2], '0233': [0, 2, 3], '1223': [1, 2, 3], '0022': [0, 2], '1133': [1, 3] };
const colTex = (d: string) => `${GROUPS[d].map((g) => cx(g, 3)).join('\\times')}=${d === '0022' || d === '1133' ? 9 : 27}`;

const Pill: React.FC<{ x: number; y: number; start: number; end?: number; r: number; children: React.ReactNode }> = ({ x, y, start, end, r, children }) => (
  <Chip x={x} y={y} start={start} end={end} color={RC[r]} size={42}>
    {children}
  </Chip>
);

/** Small group demo: cards of one remainder group, `lit` ones in colour, `out` one dimmed. */
const MiniGroup: React.FC<{ r: number; x: number; y: number; start: number; end?: number; out?: number; w?: number; h?: number; fs?: number }> = ({ r, x, y, start, end, out, w = 120, h = 90, fs = 54 }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? ease(f, start, 10) : win(f, start, end);
  if (o <= 0) return null;
  const ks = [0, 1, 2].map((i) => (r === 0 ? 4 : r) + 4 * i);
  return (
    <>
      {ks.map((k, i) => (
        <Card key={k} k={k} x={x + i * (w + 30)} y={y} w={w} h={h} fs={fs} o={o} fx={{ colorAt: -1, dim: out === i ? 0.28 : 1 }} />
      ))}
    </>
  );
};

export const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => T(scene, i, x);
  const e1 = t(1, 0);
  const e2 = t(2, 0);
  const e3 = t(3, 0);
  const e4 = t(4, 0);
  const e5 = t(5, 0);
  const e6 = t(6, 0);
  const e7 = t(7, 0);
  const resT: Record<string, number> = { '0013': t(2, 0.82), '0112': t(3, 0.2), '0233': t(3, 0.45), '1223': t(3, 0.7), '0022': t(4, 0.8), '1133': t(5, 0.7) };
  const cur: Record<string, [number, number]> = { '0013': [t(2, 0.3), e3], '0112': [t(3, 0.15), e4], '0233': [t(3, 0.4), e4], '1223': [t(3, 0.65), e4], '0022': [t(4, 0.3), e5], '1133': [t(5, 0.3), e6] };
  const colO = 1 - 0.65 * ease(f, e7, 12);
  // group-of-three demo (R1: 1, 5, 9)
  const dx = [150, 350, 550];
  const step = [t(0, 0.35), t(0, 0.52), t(0, 0.68)];
  const bigFx = (i: number): Fx => ({ colorAt: -1, ring: { c: C.ink, t: step[i], end: step[i] + 22 }, glow: { t: step[i], end: step[i] + 22 } });
  const rev = (i: number) => t(1, 0.3 + i * 0.2);
  return (
    <>
      {/* L0 / L1 : one group, pick one / pick two */}
      <Chip x={120} y={120} start={t(0, 0.05)} end={e1} color={RC[1]} size={46}>
        one group of 3: pick 1
      </Chip>
      {[1, 5, 9].map((k, i) => (
        <Card key={k} k={k} x={dx[i]} y={230} w={150} h={110} fs={66} o={1 - ease(f, e1, 8)} fx={{ ...bigFx(i), colorAt: -1 }} />
      ))}
      <Chip x={730} y={245} start={t(0, 0.72)} end={e1} color={RC[1]} solid size={56}>
        ×3
      </Chip>
      <Chip x={120} y={120} start={e1 + 4} end={e2} color={RC[1]} size={46}>
        pick 2 = leave 1 out
      </Chip>
      {[0, 1, 2].map((i) => (
        <MiniGroup key={i} r={1} x={150} y={230 + i * 120} start={rev(i)} end={e2} out={[2, 1, 0][i]} />
      ))}
      <Chip x={680} y={350} start={t(1, 0.85)} end={e2} color={RC[1]} solid size={56}>
        ×3
      </Chip>
      <Label x={120} y={600} start={t(1, 0.6)} end={e2} size={44} color={C.muted} w={800}>
        from a group of 3:
      </Label>
      <Label x={120} y={660} start={t(1, 0.65)} end={e2} size={44} color={C.muted} w={800}>
        pick 1 → 3 ways, pick 2 → 3 ways
      </Label>

      {/* L2 : 0013 */}
      <Pill x={120} y={190} r={0} start={t(2, 0.08)} end={e3}>rem 0: pick 2 → ×3</Pill>
      <Pill x={120} y={290} r={1} start={t(2, 0.3)} end={e3}>rem 1: pick 1 → ×3</Pill>
      <Pill x={120} y={390} r={3} start={t(2, 0.5)} end={e3}>rem 3: pick 1 → ×3</Pill>
      <Pieces x={120} y={510} size={88} end={e3} pieces={[{ tex: `${cx(0, 3)}\\times${cx(1, 3)}\\times${cx(3, 3)}=27`, t: t(2, 0.7) }]} />
      <Label x={120} y={640} start={t(2, 0.35)} end={e3} size={40} color={C.muted} w={800}>the two 0s are one group: one ×3</Label>

      {/* L3 : three more */}
      {['0112', '0233', '1223'].map((d, i) => (
        <div key={d}>
          <Pat d={d} x={120} y={200 + i * 120} s={56} o={ease(f, t(3, 0.1 + i * 0.25), 10) * (1 - ease(f, e4, 8))} />
          <Pieces x={420} y={190 + i * 120} size={64} end={e4} pieces={[{ tex: colTex(d), t: t(3, 0.15 + i * 0.25) }]} />
        </div>
      ))}

      {/* L4 : 0022 */}
      <Pat d="0022" x={120} y={200} o={ease(f, t(4, 0.1), 10) * (1 - ease(f, e5, 8))} />
      <Pill x={120} y={300} r={0} start={t(4, 0.2)} end={e5}>rem 0: pick 2 → ×3</Pill>
      <Pill x={120} y={400} r={2} start={t(4, 0.4)} end={e5}>rem 2: pick 2 → ×3</Pill>
      <Pieces x={120} y={520} size={88} end={e5} pieces={[{ tex: `${cx(0, 3)}\\times${cx(2, 3)}=9`, t: t(4, 0.65) }]} />
      {/* L5 : 1133 */}
      <Pat d="1133" x={120} y={200} o={ease(f, t(5, 0.1), 10) * (1 - ease(f, e6, 8))} />
      <Pill x={120} y={300} r={1} start={t(5, 0.2)} end={e6}>rem 1: pick 2 → ×3</Pill>
      <Pill x={120} y={400} r={3} start={t(5, 0.4)} end={e6}>rem 3: pick 2 → ×3</Pill>
      <Pieces x={120} y={520} size={88} end={e6} pieces={[{ tex: `${cx(1, 3)}\\times${cx(3, 3)}=9`, t: t(5, 0.65) }]} />

      {/* L6 : totals */}
      <Pieces x={120} y={220} size={100} end={e7} pieces={[{ tex: tex27, t: t(6, 0.1) }]} />
      <Pieces x={120} y={400} size={100} end={e7} pieces={[{ tex: '+\\,9\\,+\\,9', t: t(6, 0.55) }]} />

      {/* the six patterns, right */}
      <div style={{ opacity: colO }}>
        {SIX.map((d, i) => {
          const [a, b] = cur[d];
          const hl = win(f, a, b);
          const sum = (d === '0022' || d === '1133' ? ease(f, e6 + 5, 10) * (1 - ease(f, e7, 10)) : ease(f, t(6, 0.1), 10) * (1 - ease(f, e7, 10)));
          return (
            <div key={d}>
              {hl > 0 && <div style={{ position: 'absolute', left: COLX - 24, top: COLY(i) - 14, width: 860, height: 84, borderRadius: 42, background: C.primarySoft, opacity: hl }} />}
              {sum > 0 && i < 4 && <div style={{ position: 'absolute', left: COLX - 24, top: COLY(i) - 14, width: 860, height: 84, borderRadius: 42, background: `${C.primary}33`, opacity: sum * 0.6 }} />}
              <Pat d={d} x={COLX} y={COLY(i)} s={56} />
              <Pieces x={COLX + patW() + 40} y={COLY(i) - 6} size={52} pieces={[{ tex: RESULT[d], t: resT[d] }]} />
            </div>
          );
        })}
      </div>

      {/* L7 : reveal */}
      <Pieces x={120} y={190} size={80} pieces={[{ tex: '108+9+9=', t: t(7, 0.12) }]} />
      <BigReveal x={120} y={310} w={560} h={300} value="126" start={t(7, 0.52)} chime={t(7, 0.88)} seed={7} />
      <ChoiceRow x={960} w={1700} y={745} size={46} gap={22} show={() => e7} marks={{ 3: { c: 'green', a: t(7, 0.55) } }} />
    </>
  );
};
const tex27 = `4\\times 27=108`;

