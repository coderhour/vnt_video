import { useCurrentFrame } from 'remotion';
import { pop } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { Card, Cb, DTile, E, EqC, Layer, Txt, lerp, pitch, pulse, AMB, BLU, SLATE, VIO } from './kit';
import { Mk, Tag, tA, tB } from './parts';
import { cl } from './parts';

const ab = `\\overline{${tA()}${tB()}}`;
const ba = `\\overline{${tB()}${tA()}}`;
const abc = `\\overline{${tA()}${tB()}${cl('#3c83f6', 'c')}}`;

// ---------- hook rows: 8 2 -> 2 8, minus, bar, ? ----------
const TX = 842;
const S = 1.1;
const P = pitch(S);
const HookRows: React.FC<{ o?: number; t0: number; tMinus: number; tQ: number; fixed?: boolean }> = ({ o = 1, t0, tMinus, tQ, fixed }) => {
  const f = useCurrentFrame();
  const drop = (i: number) => (fixed ? 1 : lerp(f, t0, t0 + 30));
  const arc = (i: number) => (i === 0 ? -70 : 70) * Math.sin(Math.PI * drop(i));
  // copy i starts under tile i and ends under tile 1-i
  const minus = fixed ? 1 : E(f, tMinus, 10);
  const q = fixed ? 1 : E(f, tQ, 12);
  return (
    <div style={{ opacity: o }}>
      <DTile x={TX} y={150} ch="8" color={VIO} s={S} />
      <DTile x={TX + P} y={150} ch="2" color={AMB} s={S} />
      {/* copies: the 8 goes right (arc over), the 2 goes left (arc under) */}
      <DTile x={TX + (fixed ? P : P * drop(0))} y={150 + 190 * drop(0) + arc(0)} ch="8" color={VIO} s={S} z={2} />
      <DTile x={TX + P - (fixed ? P : P * drop(1))} y={150 + 190 * drop(1) + arc(1)} ch="2" color={AMB} s={S} z={1} />
      <div style={{ position: 'absolute', left: TX - 120, top: 346, fontSize: 110, fontWeight: 900, color: C.ink, opacity: minus }}>−</div>
      <div style={{ position: 'absolute', left: TX - 20, top: 500, width: 2 * 110 + 15 + 40, height: 8, borderRadius: 4, background: C.ink, opacity: minus, transformOrigin: '0 0', transform: `scaleX(${minus})` }} />
      <DTile x={TX - 7} y={525} ch="?" color={VIO} s={S} w={214} box glow={q * pulse(f) * 0.6} o={q} />
    </div>
  );
};

export const Intro: SceneComponent = ({ scene }) => {
  const t0 = at(scene, 0, 0.05);
  return <HookRows t0={t0} tMinus={at(scene, 0, 0.5)} tQ={at(scene, 0, 0.58)} />;
};

export const Hello: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chips = ['\\overline{ab}', '\\overline{abc}', '9', '99'];
  return (
    <>
      <HookRows o={0.3} t0={0} tMinus={0} tQ={0} fixed />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 300, textAlign: 'center', opacity: E(f, 4, 10), transform: `scale(${0.9 + 0.1 * E(f, 4, 12)})` }}>
        <div style={{ display: 'inline-block', background: C.card, borderRadius: 40, padding: '20px 70px 26px', boxShadow: '0 10px 36px rgba(30,40,80,0.12)' }}>
          <div style={{ fontSize: 120, fontWeight: 900, color: C.ink }}>
            <span style={{ color: VIO }}>Place</span> Value
          </div>
          <div style={{ fontSize: 56, fontWeight: 800, color: C.muted }}>and digit equations</div>
        </div>
      </div>
      {chips.map((c, i) => {
        const s = at(scene, 1, 0.05 + 0.1 * i);
        const o = E(f, s, 12);
        return (
          <div key={i} style={{ position: 'absolute', left: 360 + i * 330, top: 700 + Math.sin(f / 18 + i * 1.7) * 8 + (1 - o) * 40, opacity: o, background: C.card, border: `4px solid ${SLATE}`, borderRadius: 999, padding: '8px 40px', boxShadow: '0 6px 22px rgba(30,40,80,0.09)' }}>
            <Katex tex={c} />
          </div>
        );
      })}
    </>
  );
};
import { Tex } from '../../lib/Tex';
const Katex: React.FC<{ tex: string }> = ({ tex }) => <Tex tex={tex} size={64} />;

// ---------- says ----------
const Flat: React.FC<{ x: number; y: number; o: number; dy: number }> = ({ x, y, o, dy }) => (
  <g opacity={o} transform={`translate(0 ${dy})`}>
    <rect x={x} y={y} width={220} height={220} fill="#dbe3f2" stroke={SLATE} strokeWidth={2.5} />
    {Array.from({ length: 9 }, (_, k) => (
      <g key={k}>
        <line x1={x + (k + 1) * 22} x2={x + (k + 1) * 22} y1={y} y2={y + 220} stroke={SLATE} strokeWidth={1.3} opacity={0.6} />
        <line x1={x} x2={x + 220} y1={y + (k + 1) * 22} y2={y + (k + 1) * 22} stroke={SLATE} strokeWidth={1.3} opacity={0.6} />
      </g>
    ))}
  </g>
);
const Rod22: React.FC<{ x: number; y: number; o: number; dy: number }> = ({ x, y, o, dy }) => (
  <g opacity={o} transform={`translate(0 ${dy})`}>
    {Array.from({ length: 10 }, (_, k) => (
      <Cb key={k} x={x} y={y + k * 22} size={22} fill="#dbe3f2" stroke={SLATE} sw={1.5} />
    ))}
  </g>
);

export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sc: Scene = scene;
  const drop = (a: number) => ({ o: E(f, a, 12), dy: (1 - E(f, a, 14)) * -60 });
  const th = at(sc, 0, 0.5);
  const tt = at(sc, 0, 0.66);
  const to = at(sc, 0, 0.8);
  const blocksO = 1 - E(f, at(sc, 1, 0), 14);
  const glow = (a: number) => E(f, a, 6) * (1 - E(f, a + 50, 14));
  // letters
  const r1 = at(sc, 1, 0.1);
  const r2 = at(sc, 2, 0.12);
  const chipsA = at(sc, 3, 0.1);
  const out1 = at(sc, 4, 0);
  const flipS = at(sc, 4, 0.3);
  const L = (n: number, c: string) => ({ ch: c });
  void L;
  const rowsO = 1 - E(f, out1, 12);
  const smallPitch = pitch(0.64);
  const t345 = [
    { ch: '3', g: glow(th) },
    { ch: '4', g: glow(tt) },
    { ch: '5', g: glow(to) },
  ];
  return (
    <>
      <div style={{ opacity: blocksO }}>
        {t345.map((t, i) => (
          <DTile key={i} x={120 + i * smallPitch} y={130} ch={t.ch} s={0.64} glow={t.g} color={t.g > 0.05 ? C.primary : undefined} o={E(f, 4, 10)} />
        ))}
        <Layer>
          {[0, 1, 2].map((i) => {
            const d = drop(th + i * 8);
            return <Flat key={i} x={120 + 240 * i} y={250} o={d.o} dy={d.dy} />;
          })}
          {[0, 1, 2, 3].map((i) => {
            const d = drop(tt + i * 6);
            return <Rod22 key={i} x={860 + 36 * i} y={250} o={d.o} dy={d.dy} />;
          })}
          {[0, 1, 2, 3, 4].map((i) => {
            const d = drop(to + i * 5);
            return <Cb key={i} x={1010 + 30 * i} y={448 + d.dy} size={22} fill="#dbe3f2" stroke={SLATE} sw={1.5} o={d.o} />;
          })}
          <Txt x={470} y={520} text="3 hundreds" size={48} o={E(f, th + 12, 8)} />
          <Txt x={900} y={520} text="4 tens" size={48} o={E(f, tt + 12, 8)} />
          <Txt x={1110} y={520} text="5 ones" size={48} o={E(f, to + 12, 8)} />
        </Layer>
      </div>

      {/* formula cards */}
      <div style={{ opacity: rowsO }}>
        <Hdr y={70} xs={[875 + 40, 875 + pitch(0.8) + 40]} items={['10s', '1s']} start={r1} />
        <DTile x={875} y={122} ch="a" color={VIO} s={0.8} o={E(f, r1, 10)} dy={(1 - E(f, r1, 12)) * 20} />
        <DTile x={875 + pitch(0.8)} y={122} ch="b" color={AMB} s={0.8} o={E(f, r1 + 6, 10)} dy={(1 - E(f, r1 + 6, 12)) * 20} />
        <EqC y={236} start={r1 + 14} tex={`${ab} = 10${tA()} + ${tB()}`} size={88} />

        <Hdr y={373} xs={[829 + 40, 829 + pitch(0.8) + 40, 829 + 2 * pitch(0.8) + 40]} items={['100s', '10s', '1s']} start={r2} />
        <DTile x={829} y={425} ch="a" color={VIO} s={0.8} o={E(f, r2, 10)} dy={(1 - E(f, r2, 12)) * 20} />
        <DTile x={829 + pitch(0.8)} y={425} ch="b" color={AMB} s={0.8} o={E(f, r2 + 6, 10)} dy={(1 - E(f, r2 + 6, 12)) * 20} />
        <DTile x={829 + 2 * pitch(0.8)} y={425} ch="c" color={BLU} s={0.8} o={E(f, r2 + 12, 10)} dy={(1 - E(f, r2 + 12, 12)) * 20} />
        <EqC y={538} start={r2 + 20} tex={`${abc} = 100${tA()} + 10${tB()} + ${cl('#3c83f6', 'c')}`} size={88} />

        <Card x={420} y={700} start={chipsA} size={46} border={C.primary}>
          each digit: <span style={{ color: C.primary }}>0 – 9</span>
        </Card>
        <Card x={1010} y={700} start={chipsA + 22} size={46} border={C.primary}>
          first digit <span style={{ color: C.primary }}>≠ 0</span>
        </Card>
        <Tag x={1130} y={462} start={chipsA + 30} color={VIO} size={36}>a ≥ 1</Tag>
      </div>

      <EqC y={380} start={flipS} tex={`${ab} - ${ba} = 9(${tA()} - ${tB()})`} size={96} framed to={{ f: at(sc, 5, 0.0), y: 110 }} />
      <EqC y={330} start={at(sc, 5, 0.2)} tex={`${cl('#7b61ff', '5')}${cl('#f59f0a', '2')} - ${cl('#f59f0a', '2')}${cl('#7b61ff', '5')} = 27`} size={76} />
      <EqC y={440} start={at(sc, 5, 0.42)} tex={`${cl('#7b61ff', '5')} - ${cl('#f59f0a', '2')} = 3`} size={76} />
      <EqC y={550} start={at(sc, 5, 0.66)} tex={`9 \\times 3 = 27`} size={76} />
      <Mk x={1200} y={585} ok start={at(sc, 5, 0.86)} />
    </>
  );
};

const Hdr: React.FC<{ y: number; xs: number[]; items: string[]; start: number }> = ({ y, xs, items, start }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: xs[i] - 120, width: 240, top: y, textAlign: 'center', opacity: E(f, start + 4 * i, 10), fontSize: 40, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>
          {t}
        </div>
      ))}
    </>
  );
};
void pop;
