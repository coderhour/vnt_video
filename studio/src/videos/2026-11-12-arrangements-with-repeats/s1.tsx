import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, BLU, Chime, Eq, F, FormulaCard, GRN, K_BAN, K_TOOT, Mk, Say, Slot, Tag, Terms, Tick, Tile, VIO, WordRow, mk, rowW, tA, tB, tG, tN } from './parts';

// ---------- Figure H: HORSE vs BANANA ----------
const HORSE = 'HORSE'.split('').map((ch) => ({ ch, k: 'x' as const }));
const BAN = mk('BANANA', K_BAN);
const S = 120;
const G = 14;
const HX = 960 - rowW(5, S, G) / 2;
const BX = 960 - rowW(6, S, G) / 2;

/** Two tiles of a row swap and swap back (the gentle shuffle). */
const Shuffled: React.FC<{ x: number; y: number; letters: { ch: string; k: 'a' | 'b' | 'x' }[]; i: number; j: number; t: number; o?: number }> = ({ x, y, letters, i, j, t, o = 1 }) => {
  const f = useCurrentFrame();
  const out = ease(f, t, 22) * (1 - ease(f, t + 28, 22)); // 0 -> 1 -> 0
  const dx = (j - i) * (S + G) * out;
  const lift = Math.sin(Math.PI * out) * 46;
  return (
    <>
      {letters.map((l, n) => {
        const px = x + n * (S + G) + (n === i ? dx : n === j ? -dx : 0);
        const py = y + (n === i ? -lift : n === j ? lift : 0);
        const mv = n === i || n === j ? Math.sin(Math.PI * out) : 0;
        return <Tile key={n} x={px} y={py} s={S} ch={l.ch} k={l.k} mv={mv} o={o} />;
      })}
    </>
  );
};

const Q: React.FC<{ x: number; y: number; o: number }> = ({ x, y, o }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 100, height: S, borderRadius: 999, background: C.card, boxShadow: '0 4px 14px rgba(30,40,80,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, color: C.muted, opacity: o }}>?</div>
);
const Vs: React.FC<{ y: number; o: number }> = ({ y, o }) => (
  <div style={{ position: 'absolute', left: 960 - 80, width: 160, top: y, display: 'flex', justifyContent: 'center', opacity: o }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '4px 36px', fontSize: 56, fontWeight: 900 }}>vs</div>
  </div>
);

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = at(scene, 1, 0);
  return (
    <>
      <Shuffled x={HX} y={250} letters={HORSE} i={1} j={3} t={20} />
      <Shuffled x={BX} y={520} letters={BAN} i={0} j={4} t={60} />
      <Vs y={417} o={1} />
      <Q x={HX + rowW(5, S, G) + 30} y={250} o={1} />
      <Q x={BX + rowW(6, S, G) + 30} y={520} o={1} />
      <div style={{ position: 'absolute', left: 300, width: 1320, top: 112, textAlign: 'center', fontSize: 92, fontWeight: 900, color: C.ink, ...fadeUp(f, t2 + 4, 16), opacity: ease(f, t2 + 4, 16) }}>
        Arrangements <span style={{ color: GRN }}>with Repeats</span>
      </div>
    </>
  );
};

// ---------- says ----------
const TOOT = mk('TOOT', K_TOOT);
const WORDS6 = ['TOOT', 'TTOO', 'OOTT', 'OTTO', 'TOTO', 'OTOT'];

export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // L0: start from the intro figure, BANANA etc. fade, HORSE moves up
  const t0 = at(scene, 0, 0);
  const intro = 1 - F(f, t0 + 4, 16);
  const up = F(f, t0 + 6, 22);
  const hy = 250 - 80 * up;
  const slotY = 400;
  const labY = 535;
  const drop = (i: number) => F(f, at(scene, 0, 0.12 + i * 0.13), 20);
  const nums = [5, 4, 3, 2, 1];
  const toot = F(f, at(scene, 2, 0.02), 14);
  const horseO = 1 - F(f, at(scene, 2, 0.0), 10);
  // O tiles swap
  const sw = F(f, at(scene, 2, 0.5), 35);
  const lift = Math.sin(Math.PI * sw) * 50;
  const TX = 960 - rowW(4, S, G) / 2;
  const tootY = f < at(scene, 3, 0) ? 300 : 190;
  const tY = 300 - 110 * F(f, at(scene, 3, 0), 16);
  void tootY;
  const tabO = F(f, at(scene, 4, 0.0), 10);
  return (
    <>
      {/* HORSE phase */}
      <div style={{ opacity: horseO }}>
        {intro > 0 && (
          <div style={{ opacity: intro }}>
            <WordRow x={BX} y={520} s={S} gap={G} letters={BAN} />
            <Vs y={417} o={1} />
            <Q x={HX + rowW(5, S, G) + 30} y={250} o={1} />
            <Q x={BX + rowW(6, S, G) + 30} y={520} o={1} />
          </div>
        )}
        {HORSE.map((l, i) => (
          <Tile key={`t${i}`} x={HX + i * (S + G)} y={hy} s={S} ch={l.ch} k="x" o={1 - 0.6 * drop(i)} />
        ))}
        {HORSE.map((l, i) => (
          <Slot key={i} x={HX + i * (S + G)} y={slotY} s={S} o={up} />
        ))}
        {HORSE.map((l, i) => (
          <Tile key={`d${i}`} x={HX + i * (S + G)} y={slotY} s={S} ch={l.ch} k="x" o={drop(i)} mv={drop(i) * (1 - drop(i)) * 4} sc={0.9 + 0.1 * drop(i)} />
        ))}
        {nums.map((n, i) => (
          <div key={i} style={{ position: 'absolute', left: HX + i * (S + G), width: S, top: labY, textAlign: 'center', fontSize: 72, fontWeight: 900, color: BLU, opacity: drop(i), transform: `translateY(${(1 - drop(i)) * 16}px)` }}>
            {n}
          </div>
        ))}
        <Terms
          x={410}
          y={650}
          size={84}
          items={[
            { tex: '5', start: at(scene, 0, 0.22) },
            { tex: '\\times 4', start: at(scene, 0, 0.36) },
            { tex: '\\times 3', start: at(scene, 0, 0.5) },
            { tex: '\\times 2', start: at(scene, 0, 0.64) },
            { tex: '\\times 1', start: at(scene, 0, 0.78) },
            { tex: '= 5!', start: at(scene, 1, 0.08) },
            { tex: `= ${tN('120')}`, start: at(scene, 1, 0.55) },
          ].map((t) => ({ ...t, tex: t.tex.startsWith('\\times') || t.tex === '5' ? tN(t.tex) : t.tex.startsWith('= 5!') ? `= ${tN('5!')}` : t.tex }))}
        />
        <Tag x={960} y={775} center start={at(scene, 1, 0.1)} color={BLU} size={44}>5 factorial</Tag>
      </div>

      {/* TOOT phase */}
      <div style={{ opacity: toot }}>
        <Tile x={TX} y={tY} s={S} ch="T" k="a" />
        <Tile x={TX + (S + G)} y={tY - lift} s={S} ch="O" k="b" mv={Math.sin(Math.PI * sw)} />
        {/* the two O tiles trade places */}
        <Tile x={TX + 2 * (S + G)} y={tY + lift} s={S} ch="O" k="b" mv={Math.sin(Math.PI * sw)} />
        <Tile x={TX + 3 * (S + G)} y={tY} s={S} ch="T" k="a" />
      </div>
      <Tag x={960} y={tY + 160} center start={at(scene, 2, 0.82)} out={at(scene, 3, 0)} color={GRN} size={50}>same word!</Tag>
      <Eq center={960 - 60} y={400} size={96} start={at(scene, 3, 0.1)} tex={`${tN('4!')} = ${tN('24')}`} />
      <div style={{ position: 'absolute', left: 960 + 190, top: 410, opacity: F(f, at(scene, 3, 0.4), 10) * (1 - F(f, at(scene, 4, 0.05), 8)), fontSize: 90, fontWeight: 900, color: C.muted }}>?</div>
      <div style={{ position: 'absolute', left: 1120, top: 408, opacity: F(f, at(scene, 4, 0.7), 10) }}><Tex tex={`{\\color{#8a91a0}\\neq 6}`} size={96} /></div>

      {/* the six words */}
      {WORDS6.map((w, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const s = 72;
        const ww = rowW(4, s, 6);
        const x0 = 960 - (3 * ww + 2 * 70) / 2;
        const o = F(f, at(scene, 4, 0.08 + i * 0.12), 10);
        return <WordRow key={w} x={x0 + col * (ww + 70)} y={560 + row * 120 + (1 - o) * 14} s={s} gap={6} letters={mk(w, K_TOOT)} o={o} />;
      })}
      <div style={{ position: 'absolute', left: 1600, top: 590, opacity: F(f, at(scene, 4, 0.08), 10) }}>
        <div style={{ background: GRN, color: '#fff', borderRadius: 40, padding: '0 40px', fontSize: 120, fontWeight: 900, lineHeight: 1.3, transform: `scale(${1 + 0.0})` }}>
          {Math.min(6, [0, 1, 2, 3, 4, 5].filter((i) => f >= at(scene, 4, 0.08 + i * 0.12)).length)}
        </div>
      </div>
      <Tick at={at(scene, 4, 0.08)} />
    </>
  );
};

// ---------- formula ----------
export const Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const CX = 150;
  const CY = 260;
  const s2 = at(scene, 2, 0);
  const rowsIn = F(f, s2, 14);
  const l4 = at(scene, 4, 0);
  const out4 = F(f, l4 - 6, 10);
  const RX = 980;
  const tootX = RX;
  const TS = 100;
  const glowN = (k: string) => (f >= at(scene, 2, 0.12) && f < at(scene, 2, 0.3) ? 1 : 0) + (k === 'a' ? F(f, at(scene, 2, 0.34), 10) : k === 'b' ? F(f, at(scene, 2, 0.5), 10) : 0);
  void glowN;
  return (
    <>
      {/* L1: card */}
      <FormulaCard x={CX} y={CY} size={130} start={at(scene, 0, 0.18)} step={26} />
      {/* L2: labels */}
      <Tag x={CX - 10} y={CY - 100} start={at(scene, 1, 0.05)} color={BLU} size={44}>n: all the letters</Tag>
      <Tag x={CX - 10} y={CY + 345} start={at(scene, 1, 0.45)} color={AMB} size={44}>a</Tag>
      <Tag x={CX + 80} y={CY + 345} start={at(scene, 1, 0.55)} color={VIO} size={44}>b</Tag>
      <Say x={CX + 190} y={CY + 345} start={at(scene, 1, 0.6)} w={640} size={40} color={C.muted}>how many of each repeat</Say>
      {/* L3: TOOT */}
      <div style={{ opacity: (1 - out4) * rowsIn }}>
        {TOOT.map((l, i) => (
          <Tile key={i} x={tootX + i * (TS + 8)} y={170} s={TS} ch={l.ch} k={l.k} glow={f >= at(scene, 2, 0.4) ? (l.k === 'a' ? F(f, at(scene, 2, 0.4), 10) : F(f, at(scene, 2, 0.55), 10)) : F(f, at(scene, 2, 0.12), 8) * (1 - F(f, at(scene, 2, 0.3), 8))} glowColor={f >= at(scene, 2, 0.4) ? (l.k === 'a' ? AMB : VIO) : BLU} />
        ))}
        <Tag x={tootX} y={300} start={at(scene, 2, 0.14)} color={BLU} size={44}>n = 4</Tag>
        <Tag x={tootX + 190} y={300} start={at(scene, 2, 0.4)} color={AMB} size={44}>a = 2</Tag>
        <Tag x={tootX + 380} y={300} start={at(scene, 2, 0.58)} color={VIO} size={44}>b = 2</Tag>
        <Terms x={tootX} y={400} size={76} gap={22} items={[
          { tex: `\\dfrac{${tN('4')}!}{${tA('2')}!\\;${tB('2')}!}`, start: at(scene, 2, 0.72) },
          { tex: `= \\dfrac{${tN('24')}}{${tA('2')} \\times ${tB('2')}}`, start: at(scene, 3, 0.05) },
          { tex: `= \\dfrac{24}{4}`, start: at(scene, 3, 0.4) },
        ]} />
        <Eq x={tootX + 170} y={590} size={100} start={at(scene, 3, 0.62)} tex={`= ${tG('6')}`} />
        <Mk x={tootX + 370} y={625} ok start={at(scene, 3, 0.75)} />
        <Tag x={tootX} y={720} start={at(scene, 3, 0.8)} color={GRN} size={42}>matches the list</Tag>
      </div>
      <Chime at={at(scene, 3, 0.9)} />
      {/* L5: a letter once */}
      <div style={{ opacity: out4 }}>
        <Tile x={RX + 40} y={190} s={120} ch="V" k="x" o={F(f, l4 + 6, 10)} />
        <Eq x={RX + 200} y={200} size={96} start={at(scene, 4, 0.2)} tex={`1! = 1`} />
        <Say x={RX} y={400} start={at(scene, 4, 0.55)} w={860} size={46} color={C.muted}>a letter used once: nothing to divide</Say>
      </div>
      <div style={{ position: 'absolute', left: CX + 395, top: CY + 168, opacity: F(f, at(scene, 4, 0.35), 10) * (1 - F(f, at(scene, 4, 0.85), 12)) }}>
        <Tex tex="\times 1!" size={64} color="#9aa0ad" />
      </div>
      {/* L6: the rule */}
      <Tag x={960} y={730} center start={at(scene, 5, 0.1)} color={C.ink} size={52}>use ALL the letters, each tile once</Tag>
    </>
  );
};

void [Chime, Mk, pop, tG];
