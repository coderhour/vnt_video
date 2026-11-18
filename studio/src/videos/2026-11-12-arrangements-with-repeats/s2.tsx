import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { AMB, BLU, Chime, Eq, F, Frame, GRN, K_BAN, K_TOOT, Tag, Terms, Tick, Tile, VIO, WordRow, mk, tA, tB, tG, tN, type Kind } from './parts';

// =====================================================================================
// Proof 1: TOOT with name tags
const PERMS: string[][] = (() => {
  const base = ['T1', 'O1', 'O2', 'T2'];
  const out: string[][] = [];
  const rec = (cur: number[]) => {
    if (cur.length === 4) return void out.push(cur.map((i) => base[i]));
    for (let i = 0; i < 4; i++) if (!cur.includes(i)) rec([...cur, i]);
  };
  rec([]);
  return out;
})();
const WORDS6 = ['TOOT', 'TTOO', 'OOTT', 'OTTO', 'TOTO', 'OTOT'];
const plain = (p: string[]) => p.map((t) => t[0]).join('');
const pattern = (p: string[]) => {
  const o1 = p.indexOf('O1') < p.indexOf('O2');
  const t1 = p.indexOf('T1') < p.indexOf('T2');
  return o1 ? (t1 ? 0 : 2) : t1 ? 1 : 3;
};
const GX = 300;
const GP = 270;
const GY = 210;
const GR = 78;

const Chip: React.FC<{ p: string[]; x: number; y: number; mv?: number; o?: number; s?: number; badge?: boolean }> = ({ p, x, y, mv = 0, o = 1, s = 56, badge = true }) => (
  <>
    {p.map((t, i) => (
      <Tile key={i} x={x + i * (s + 6)} y={y} s={s} ch={t[0]} k={t[0] === 'T' ? 'a' : 'b'} tag={Number(t[1])} mv={mv} o={o} tagO={badge ? 1 : 0} />
    ))}
  </>
);

export const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = F(f, at(scene, 1, 0), 20);
  const BS = 88 + 82 * (1 - m);
  const GAP = 8 + 8 * (1 - m);
  const BX = 1440 + (596 - 1440) * (1 - m);
  const BY = 195 + 205 * (1 - m);
  // tags on the big word, as numbers per tile (undefined = hidden)
  const popAt = [at(scene, 0, 0.52), at(scene, 0, 0.64), at(scene, 0, 0.76), at(scene, 0, 0.88)]; // O1, O2, T1, T2
  const plainStart = at(scene, 2, 0.02);
  const oShow = at(scene, 3, 0.0);
  const swapO1 = at(scene, 3, 0.4);
  const swapO2 = at(scene, 3, 0.78);
  const tShow = at(scene, 4, 0.0);
  const swapT1 = at(scene, 4, 0.2);
  const swapT2 = at(scene, 4, 0.5);
  const tags = (): (number | undefined)[] => {
    if (f < plainStart) return [f >= popAt[2] ? 1 : undefined, f >= popAt[0] ? 1 : undefined, f >= popAt[1] ? 2 : undefined, f >= popAt[3] ? 2 : undefined];
    if (f < oShow) return [undefined, undefined, undefined, undefined];
    const oSw = f >= swapO1 && f < swapO2;
    const o: [number, number] = oSw ? [2, 1] : [1, 2];
    if (f < tShow) return [undefined, o[0], o[1], undefined];
    const tSw = f >= swapT1 && f < swapT2;
    const t: [number, number] = tSw ? [2, 1] : [1, 2];
    return [t[0], 1, 2, t[1]];
  };
  const tg = tags();
  const bigTag = (i: number) => {
    const popped = i === 1 ? popAt[0] : i === 2 ? popAt[1] : i === 0 ? popAt[2] : popAt[3];
    const fade = f < plainStart ? 1 : f < oShow ? 0 : 1;
    return ease(f, popped, 8) * fade * (f < plainStart || f >= oShow ? 1 : 0);
  };
  void bigTag;
  const kinds: Kind[] = ['a', 'b', 'b', 'a'];
  const letters = ['T', 'O', 'O', 'T'];
  const hot = (i: number) => {
    // brief glow while the two O's or T's trade tags
    const sw = (a: number, b: number) => Math.max(0, Math.min(1, (f - a) / 8)) * (f < a + 24 ? 1 : 0) + (f >= b && f < b + 24 ? 1 : 0);
    if (i === 1 || i === 2) return Math.min(1, sw(swapO1, swapO2));
    return Math.min(1, sw(swapT1, swapT2));
  };

  // grid chips
  const sortT0 = at(scene, 5, 0.04);
  const chips = PERMS.map((p, i) => {
    const w = WORDS6.indexOf(plain(p));
    const c = pattern(p);
    const ox = GX + (i % 4) * GP;
    const oy = GY + Math.floor(i / 4) * GR;
    const tx = GX + c * GP;
    const ty = GY + w * GR;
    const st = sortT0 + w * 22;
    const pr = F(f, st, 28);
    return { p, i, w, x: ox + (tx - ox) * pr, y: oy + (ty - oy) * pr, mv: Math.sin(Math.PI * pr), o: ease(f, at(scene, 1, 0.04) + i * 6, 8) };
  });
  const toot = chips.filter((c) => plain(c.p) === 'TOOT');
  const rowDone = (w: number) => F(f, sortT0 + w * 22 + 26, 10);
  const lite = F(f, at(scene, 6, 0.3), 12);
  const pin = at(scene, 6, 0.0);
  const panelOut = 1 - F(f, pin - 6, 10);
  return (
    <>
      {/* the 24 tagged lists */}
      {toot.map((c, k) => (
        <Frame key={`g${k}`} x={c.x - 7} y={c.y - 7} w={254} h={70} color={AMB} bw={5} r={14} o={F(f, at(scene, 2, 0.25 + k * 0.15), 8) * (1 - F(f, at(scene, 2, 0.25 + k * 0.15 + 0.14), 8)) * (f < sortT0 ? 1 : 0)} />
      ))}
      {chips.map((c) => (
        <Chip key={c.i} p={c.p} x={c.x} y={c.y} mv={c.mv} o={c.o} />
      ))}
      <Eq x={GX} y={710} size={64} start={at(scene, 1, 0.08)} out={sortT0 - 4} tex={`${tN('4!')} = ${tN('24')}\\text{ lists}`} />
      {/* rows after the sort */}
      {range(6).map((w) => {
        const y = GY + w * GR;
        const o = rowDone(w);
        return (
          <div key={w}>
            <Frame x={GX - 12} y={y - 7} w={3 * GP + 242 + 24} h={70} color={GRN} bw={5} r={16} o={o} />
            <WordRow x={100} y={y + 8} s={40} gap={4} letters={mk(WORDS6[w], K_TOOT)} o={o} glow={lite} glowColor={GRN} />
          </div>
        );
      })}
      <Tag x={GX} y={700} start={at(scene, 5, 0.75)} out={at(scene, 6, 0.6)} color={C.ink} size={48}>rows of 4</Tag>

      {/* right panel */}
      <div style={{ opacity: 1 }}>
        {letters.map((ch, i) => (
          <Tile key={i} x={BX + i * (BS + GAP)} y={BY} s={BS} ch={ch} k={kinds[i]} tag={tg[i]} tagO={f >= (i === 1 ? popAt[0] : i === 2 ? popAt[1] : i === 0 ? popAt[2] : popAt[3]) ? 1 : 0} mv={hot(i)} />
        ))}
      </div>
      <div style={{ opacity: panelOut }}>
        <Tag x={BX} y={320} start={at(scene, 3, 0.55)} color={VIO} size={40}>O&apos;s: 2 orders</Tag>
        <Tag x={BX} y={385} start={at(scene, 4, 0.55)} color={AMB} size={40}>T&apos;s: 2 orders</Tag>
        <Eq x={BX} y={455} size={64} start={at(scene, 4, 0.7)} tex={`${tA('2')} \\times ${tB('2')} = 4`} />
        {[
          ['T1', 'O1', 'O2', 'T2'],
          ['T1', 'O2', 'O1', 'T2'],
          ['T2', 'O1', 'O2', 'T1'],
          ['T2', 'O2', 'O1', 'T1'],
        ].map((p, i) => (
          <div key={i} style={{ opacity: F(f, at(scene, 4, 0.78 + i * 0.05), 8) }}>
            <Chip p={p} x={BX + (i % 2) * 188} y={555 + Math.floor(i / 2) * 60} s={40} badge />
          </div>
        ))}
      </div>
      <Eq x={BX} y={430} size={84} start={at(scene, 6, 0.08)} tex={`\\dfrac{${tN('24')}}{4} = ${tG('6')}`} />
      <Chime at={at(scene, 6, 0.9)} />
      <Tick at={at(scene, 1, 0.1)} />
    </>
  );
};

// =====================================================================================
// Proof 2: BANANA with tags
const APERMS = [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]];
const NPERMS = [[1, 2], [2, 1]];
const bananaTagged = (ap: number[], np: number[]): { ch: string; k: Kind; tag?: number }[] => {
  let ai = 0;
  let ni = 0;
  return 'BANANA'.split('').map((ch) => {
    if (ch === 'A') return { ch, k: 'a', tag: ap[ai++] };
    if (ch === 'N') return { ch, k: 'b', tag: np[ni++] };
    return { ch, k: 'x' };
  });
};
const T2X = [300, 640];
const T2Y = 335;
const T2P = 58;

const BChip: React.FC<{ ap: number[]; np: number[]; x: number; y: number; o?: number; mv?: number; s?: number }> = ({ ap, np, x, y, o = 1, mv = 0, s = 48 }) => (
  <>
    {bananaTagged(ap, np).map((l, i) => (
      <Tile key={i} x={x + i * (s + 4)} y={y} s={s} ch={l.ch} k={l.k} tag={l.tag} o={o} mv={mv} tagO={1} />
    ))}
  </>
);

export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const BS = 100;
  const BXL = 120;
  const BYL = 150;
  const tagAt = [0.1, 0.18, 0.26, 0.34, 0.42].map((t) => at(scene, 0, t));
  // BANANA positions: A N A N A are tagged in order of appearance: A(1) N(2) A(3) N(4) A(5)
  const idxOrder = [1, 2, 3, 4, 5];
  const tagOf: Record<number, number> = { 1: 1, 2: 1, 3: 2, 4: 2, 5: 3 };
  const letters = 'BANANA'.split('');
  const kinds: Kind[] = ['x', 'a', 'b', 'a', 'b', 'a'];
  const tagShown = (i: number) => (idxOrder.includes(i) ? ease(f, tagAt[idxOrder.indexOf(i)], 8) : 0);
  const stack = F(f, at(scene, 0, 0.58), 12);
  const col1 = (r: number) => F(f, at(scene, 1, 0.1) + r * 11, 8);
  const col2 = (r: number) => F(f, at(scene, 1, 0.62) + r * 7, 8);
  const l5 = at(scene, 4, 0);
  const gone = 1 - F(f, l5 - 8, 12); // table + panel fade before Figure H
  const l4 = at(scene, 3, 0);
  const p3 = 1 - F(f, l4 - 4, 10);
  const hsc = F(f, l5 + 4, 14);
  const halfPop = pop(f, at(scene, 4, 0.72));
  const tie = F(f, at(scene, 5, 0.0), 12);
  return (
    <>
      <div style={{ opacity: gone }}>
        {letters.map((ch, i) => (
          <Tile key={i} x={BXL + i * (BS + 12)} y={BYL} s={BS} ch={ch} k={kinds[i]} tag={tagOf[i]} tagO={tagShown(i)} mv={0} />
        ))}
        {/* headers */}
        {NPERMS.map((np, c) => (
          <div key={c} style={{ opacity: F(f, c === 0 ? at(scene, 1, 0.08) : at(scene, 1, 0.6), 10) }}>
            {np.map((t, i) => (
              <Tile key={i} x={T2X[c] + (T2P * 6 - 4 - 2 * 38 - 4) / 2 + i * 42 - 6} y={290} s={38} ch="N" k="b" tag={t} />
            ))}
          </div>
        ))}
        {APERMS.map((ap, r) => (
          <div key={r}>
            <div style={{ opacity: col1(r) }}>
              {ap.map((t, i) => (
                <Tile key={i} x={120 + i * 42} y={T2Y + r * T2P + 4} s={38} ch="A" k="a" tag={t} />
              ))}
            </div>
            {NPERMS.map((np, c) => {
              const o = c === 0 ? col1(r) : col2(r);
              return <BChip key={c} ap={ap} np={np} x={T2X[c]} y={T2Y + r * T2P} o={o} mv={o > 0 && o < 1 ? 1 : 0} />;
            })}
          </div>
        ))}
        <Frame x={292} y={T2Y - 8} w={668} h={T2P * 6 + 2} color={GRN} bw={6} r={16} o={F(f, at(scene, 2, 0.45), 10)} />
        {/* panel */}
        <div style={{ position: 'absolute', left: 1060, top: 175, opacity: stack }}>
          <svg width={150} height={130} viewBox="0 0 150 130">
            {[2, 1, 0].map((k) => (
              <rect key={k} x={8 + k * 16} y={8 + (2 - k) * 16} width={100} height={60} rx={12} fill="#fff" stroke={BLU} strokeWidth={5} transform={`translate(0 ${-0})`} />
            ))}
          </svg>
        </div>
        <Eq x={1235} y={170} size={72} start={at(scene, 0, 0.6)} tex={`${tN('6!')}`} />
        <Eq x={1235 + 130} y={170} size={72} start={at(scene, 0, 0.74)} tex={`= ${tN('720')}\\text{ lists}`} />
        <div style={{ opacity: p3 }}>
          <Tag x={1060} y={330} start={at(scene, 1, 0.42)} color={AMB} size={46}>3! = 6</Tag>
          <Tag x={1060} y={415} start={at(scene, 1, 0.86)} color={VIO} size={46}>2! = 2</Tag>
          <Eq x={1060} y={500} size={76} start={at(scene, 2, 0.12)} tex={`${tA('6')} \\times ${tB('2')} = 12`} />
          <Tag x={1060} y={640} start={at(scene, 2, 0.6)} color={GRN} size={44}>1 word: BANANA</Tag>
        </div>
        <Terms x={1060} y={300} size={80} items={[
          { tex: `\\dfrac{${tN('720')}}{12}`, start: at(scene, 3, 0.04) },
          { tex: `= ${tG('60')}`, start: at(scene, 3, 0.34) },
        ]} />
        <Terms x={1060} y={590} size={80} items={[
          { tex: `\\dfrac{${tN('6!')}}{${tA('3!')}\\;${tB('2!')}}`, start: at(scene, 3, 0.55) },
          { tex: `= ${tG('60')}`, start: at(scene, 3, 0.8) },
        ]} />
      </div>

      {/* Figure H back */}
      <div style={{ opacity: hsc * (1 - F(f, at(scene, 5, 0.0) - 6, 10)) }}>
        <WordRow x={440} y={230} s={96} gap={10} letters={mk('HORSE', {})} />
        <WordRow x={440} y={470} s={96} gap={10} letters={mk('BANANA', K_BAN)} />
        <Eq x={1010} y={215} size={110} start={at(scene, 4, 0.22)} tex={tN('120')} />
        <Eq x={1100} y={455} size={110} start={at(scene, 4, 0.55)} tex={tG('60')} />
        {halfPop > 0 && (
          <div style={{ position: 'absolute', left: 1400, top: 330, transform: `rotate(-6deg) scale(${halfPop})`, background: C.violet, color: '#fff', borderRadius: 999, padding: '4px 44px', fontSize: 96, fontWeight: 900, boxShadow: '0 16px 40px rgba(123,97,255,0.35)' }}>HALF!</div>
        )}
        <Chime at={at(scene, 4, 0.94)} />
      </div>

      {/* tie-back */}
      <div style={{ opacity: tie, position: 'absolute', left: 260, top: 200, width: 1400 }}>
        {['Tag the repeats', 'Count every list', 'Divide out the swaps'].map((t, i) => {
          const o = F(f, at(scene, 5, 0.12 + i * 0.27), 12);
          return (
            <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 36, marginBottom: 54, opacity: o, transform: `translateX(${(1 - o) * -40}px)` }}>
              <div style={{ width: 110, height: 110, borderRadius: '50%', background: [BLU, AMB, GRN][i], color: '#fff', fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
              <div style={{ fontSize: 96, fontWeight: 900, color: C.ink }}>{t}</div>
            </div>
          );
        })}
      </div>
    </>
  );
};
