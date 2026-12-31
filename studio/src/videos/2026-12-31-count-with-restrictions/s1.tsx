import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { BrandMark } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import FIG from './figures.json';
import { CX, Card, Cat, Col, DK, Dog, GLUE, GREY, GRID, GX, Gap, Glue, Grid, Hi, Lb, Mk, RED, Slots, Snd, Star, Svg, T, TICK, beat, mv, useOn, wordsOf } from './kit';

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const [, L1, L2, L3] = scene.lines.map((l) => l.from);
  const tB = wf(1, 'build');
  const order = [3, 0, 4, 1, 2]; // columns fill at random
  const big = 1 - on(L1 - 4, undefined, 6), tiny = on(L1, tB - 2, 5), one = on(tB - 2, L2 - 6);
  const flash = f >= wf(0, 'no two') ? 0.55 + 0.45 * Math.cos((f - wf(0, 'no two')) / 4) : 0;
  const perm = (v: string[], p: string) => v.map((c) => [...c].map((x) => p['BOP'.indexOf(x)]).join(''));
  return (
    <>
      <Svg o={big}>
        {['B', 'O', 'P'].map((c, i) => <rect key={c} x={800 + i * 120} y={150} width={80} height={80} rx={14} fill={GRID[c]} opacity={on(-9 + i * 4)} />)}
        <Lb x={1180} y={190} s={60} a="start" o={on(wf(0, 'colors'))}>3 colors</Lb>
        <Grid x={960} y={440} s={150} gap={12} v={FIG.clash} show={(c) => on(wf(0, 'ten') + order.indexOf(c) * 5)} />
        <Lb x={1400} y={440} s={60} a="start" o={on(wf(0, 'ten'))}>10 squares</Lb>
        {/* the only two equal neighbours of this filling: top of columns 2 and 3 */}
        <rect x={960 - 162 - 85} y={440 - 81 - 85} width={332} height={170} rx={26} fill="none" stroke={RED} strokeWidth={13} opacity={flash} />
        <Mk x={879} y={274} s={1.2} o={on(wf(0, 'match'))} />
      </Svg>
      <T x={960} y={660} s={90} c col={C.violet} o={on(wf(0, 'how many')) * big}>How many ways?</T>
      <Svg o={tiny}>
        {range(18).map((i) => {
          const p = ['BOP', 'BPO', 'OBP', 'OPB', 'PBO', 'POB'][i % 6];
          const v = perm([FIG.fill, [...FIG.fill].reverse(), FIG.fill.map((c) => c[1] + c[0])][Math.floor(i / 6)], p); // row 3 = upside down: all 18 differ
          return <Grid key={i} x={330 + (i % 6) * 252} y={230 + Math.floor(i / 6) * 160 + (L1 + 20 - f) * 2} s={38} gap={4} v={v} o={on(L1 + i * 0.8, undefined, 4)} />;
        })}
        <path d={`M 230 610 L ${230 + 1460 * on(wf(1, 'list'), undefined, 10)} ${610 - 450 * on(wf(1, 'list'), undefined, 10)}`} stroke={RED} strokeWidth={20} strokeLinecap="round" opacity={on(wf(1, 'list'), undefined, 3)} />
      </Svg>
      <Svg o={one}>
        <Grid x={960} y={440} s={150} gap={12} />
        {f >= tB && <Col x={636} y={440} s={150} gap={12} v={FIG.fill[0]} dy={-300 * (1 - pop(f, tB))} o={ease(f, tB, 4)} />}
      </Svg>
      <T x={960} y={660} s={90} c col={DK} o={one}>Build them!</T>
      <Snd at={tB + 8} src={TICK} v={0.25} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 350, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30, opacity: on(L2, L3 - 6), transform: `scale(${0.9 + 0.1 * pop(f, L2)})` }}>
        <div style={{ fontSize: 100, fontWeight: 900 }}>Hi, I'm Vantee!</div>
        <BrandMark size={110} />
      </div>
      <T x={960} y={170} s={64} col={C.primary} c o={on(L3 + 4)}>Today's strategy</T>
      <T x={960} y={260} s={130} c o={on(wf(3, 'counting'))}>Count with Restrictions</T>
      <Svg o={on(L3)}>
        <g opacity={on(wf(3, 'it shows'))}><Cat x={410} y={590} /><Star x={470} y={520} s={1.1} o={on(wf(3, 'it shows') + 6)} /><Lb x={410} y={725} s={64}>first</Lb></g>
        <g opacity={on(wf(3, 'again and'))}><Dog x={890} y={590} /><Dog x={1030} y={590} /><Glue x={805} y={505} w={310} h={160} o={on(wf(3, 'again and') + 10)} /><Lb x={960} y={725} s={64}>glue</Lb></g>
        <g opacity={on(wf(3, 'in contest'))}><Dog x={1390} y={590} /><Gap x={1530} y={597} s={0.75} lit={on(wf(3, 'contest'))} /><Dog x={1670} y={590} /><Lb x={1530} y={725} s={64}>gaps</Lb></g>
      </Svg>
    </>
  );
};

const Head: React.FC<{ n: number; children: React.ReactNode }> = ({ n, children }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 56, fontWeight: 900 }}>
    <span style={{ width: 72, height: 72, borderRadius: '50%', background: C.primary, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50 }}>{n}</span>{children}
  </div>
);

export const Signals: SceneComponent = ({ scene }) => {
  const on = useOn();
  const wf = wordsOf(scene);
  const y = (i: number) => 125 + i * 240;
  const L = scene.lines.map((l) => l.from);
  const snip = { display: 'flex', gap: 80, marginTop: 30, paddingLeft: 94, fontSize: 54 } as const;
  const S: React.FC<{ t: number; a?: string; h: string; b?: string }> = ({ t, a, h, b }) => <span style={{ opacity: on(t - 8) }}>{a} <Hi at={t}>{h}</Hi> {b}</span>;
  return (
    <>
      <Card y={y(0)} h={224} o={on(-9)}>
        <Head n={1}><span style={{ opacity: on(wf(0, 'the question')) }}>next to each other, or not</span></Head>
        <div style={snip}><S t={wf(0, 'next to')} a="… sit" h="next to each other" b="…" /><S t={wf(0, 'never next')} a="…" h="no two next to each other" b="…" /></div>
      </Card>
      <Card y={y(1)} h={224} o={on(L[1])}>
        <Head n={2}><span style={{ opacity: on(wf(1, 'fussy')) }}>someone is fussy</span></Head>
        <div style={snip}><S t={wf(1, 'only')} h="only" b="Mom can drive" /><S t={wf(1, 'must')} h="must" b="sit in the back" /><S t={wf(1, "can't be")} h="can't be first" /></div>
      </Card>
      <Card y={y(2)} h={224} o={on(L[2])}>
        <Head n={3}><span style={{ opacity: on(wf(2, 'one rule')) }}>one rule that repeats everywhere</span></Head>
        <div style={snip}><S t={wf(2, 'every row')} h="every row" b="has …" /><S t={wf(2, 'all neighbors')} h="no two neighbors" b="match" /></div>
      </Card>
      <Svg>
        <g opacity={on(wf(0, 'next to') + 6)}><Cat x={1290} y={184} s={0.52} /><Cat x={1364} y={184} s={0.52} /><Glue x={1242} y={138} w={170} h={82} o={on(wf(0, 'next to') + 14)} /></g>
        <g opacity={on(wf(0, 'never next') + 6)}><Dog x={1540} y={180} s={0.52} /><Gap x={1624} y={184} s={0.46} lit={on(wf(0, 'never next') + 14)} /><Dog x={1708} y={180} s={0.52} /></g>
        <Star x={1690} y={430} s={1.4} o={on(wf(1, 'fussy') + 6)} />
        {[0, 1, 2, 3, 4].map((i) => <Col key={i} x={1410 + i * 75} y={705} s={62} gap={8} v={FIG.fill[i]} o={on(wf(2, 'everywhere') + i * 5)} />)}
      </Svg>
    </>
  );
};

export const Steps: SceneComponent = ({ scene }) => {
  const on = useOn();
  const wf = wordsOf(scene);
  const t = [wf(0, 'step one'), wf(1, 'step two'), wf(3, 'step three'), wf(4, 'step four')];
  const text = [['Fussiest rule first', wf(0, 'find')], ['Pick the tool', wf(1, 'pick')], ['Slot by slot, multiply', wf(3, 'go slot')], ['Same count every time?', wf(4, 'check')]] as [string, number][];
  const row = (i: number) => 209 + i * 178;
  const g = wf(2, 'then use');
  return (
    <>
      {text.map(([s, ts], i) => {
        const p = on(t[i]);
        return (
          <div key={i} style={{ position: 'absolute', left: 100, top: 130 + i * 178, width: 1720, height: 160, boxSizing: 'border-box', background: C.card, borderRadius: 26, border: `6px solid ${p > 0.5 ? GLUE : 'transparent'}`, opacity: 0.3 + 0.7 * p, padding: '0 40px', display: 'flex', alignItems: 'center', gap: 32, fontSize: 58, fontWeight: 900, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>
            <span style={{ width: 92, height: 92, borderRadius: '50%', background: p > 0.5 ? GLUE : GREY, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{i + 1}</span>
            <span style={{ opacity: on(ts) }}>{s}</span>
          </div>
        );
      })}
      <Svg>
        <Cat x={1240} y={row(0) + 14} s={0.85} o={on(wf(0, 'person'))} /><Star x={1296} y={row(0) - 30} o={on(wf(0, 'gets placed'))} />
        <rect x={1440} y={row(0) - 48} width={100} height={100} rx={20} fill="#fff" stroke={GREY} strokeWidth={7} opacity={on(wf(0, 'seat'))} /><Star x={1540} y={row(0) - 30} o={on(wf(0, 'placed'))} />
        {/* together: two cats snap into one block */}
        <Lb x={810} y={row(1) - 34} s={48} a="start" o={on(wf(1, 'must'))}>together:</Lb>
        <Lb x={810} y={row(1) + 30} s={56} a="start" col={DK} o={on(wf(1, 'glue'))}>glue</Lb>
        <Cat x={1130 - 30 * (1 - on(wf(1, 'glue'), undefined, 12))} y={row(1) + 10} s={0.72} o={on(wf(1, 'must'))} />
        <Cat x={1225 + 30 * (1 - on(wf(1, 'glue'), undefined, 12))} y={row(1) + 10} s={0.72} o={on(wf(1, 'must'))} />
        <Glue x={1078} y={row(1) - 54} w={200} h={112} o={on(wf(1, 'one block'))} />
        {/* apart: the others first, then the gaps between them */}
        <Lb x={1330} y={row(1) - 34} s={48} a="start" o={on(wf(2, 'apart'))}>apart:</Lb>
        <Lb x={1330} y={row(1) + 30} s={56} a="start" col={DK} o={on(wf(2, 'gaps'))}>gaps</Lb>
        <Cat x={1540} y={row(1) + 10} s={0.72} o={on(wf(2, 'line up'))} /><Cat x={1735} y={row(1) + 10} s={0.72} o={on(wf(2, 'the others'))} />
        <Gap x={1638} y={row(1) + 9} s={0.6} o={on(g)} lit={on(wf(2, 'between'))} />
        {range(3).map((i) => <g key={i}><rect x={1140 + i * 180} y={row(2) - 48} width={100} height={96} rx={18} fill={on(wf(3, 'slot by') + i * 14) > 0.5 ? '#dcf7ec' : '#fff'} stroke={on(wf(3, 'slot by') + i * 14) > 0.5 ? GLUE : GREY} strokeWidth={6} opacity={on(wf(3, 'go slot'))} />{i > 0 && <Lb x={1100 + i * 180} y={row(2)} s={64} o={on(wf(3, 'multiply') + i * 5)}>×</Lb>}</g>)}
        <g opacity={on(wf(4, 'no choice'))}>
          <Lb x={1200} y={row(3)} s={48} a="start" col="#6b7280">any pick</Lb>
          <Lb x={1410} y={row(3)} s={48} a="start" o={on(wf(4, 'how many'))}>→ same count</Lb>
        </g>
        <Mk x={1775} y={row(3)} ok o={on(wf(4, 'come next'))} />
      </Svg>
    </>
  );
};

const Y = 425; // the line of animals
export const Demo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const tc = [wf(1, 'three times'), wf(1, 'two times'), wf(1, 'one')];
  const t6 = wf(1, 'six');
  const cat0 = wf(0, 'cats'), dog0 = wf(0, 'dogs');
  const aside = wf(1, 'dogs');
  const a = wf(3, 'first dog'), b = wf(3, 'second dog');
  const d1 = mv(f, [[0, 1220, 300], [aside + 7, 1620, 178], [a, GX[0], Y], [a + 16, GX[1], Y], [a + 30, GX[2], Y], [a + 44, GX[3], Y], [a + 62, GX[1], Y]], 12, 120);
  const d2 = mv(f, [[0, 1420, 300], [aside, 1780, 178], [b, GX[0], Y], [b + 20, GX[2], Y], [b + 38, GX[3], Y]], 12, 120);
  const small = on(aside), back1 = on(a), back2 = on(b);
  const tNo = wf(0, "can't be");
  const four = wf(2, 'four gaps');
  const got1 = f >= a + 62, got2 = f >= b + 48;
  const lit = (i: number) => (got2 ? (i === 1 || i === 3 ? 1 : 0) : f >= b ? (i !== 1 ? 1 : 0) : f >= a && !got1 ? 1 : got1 && i === 1 ? 1 : 0);
  const btw = Math.max(beat(f, wf(4, "there's"), 1, 20), beat(f, wf(4, 'cat between'), 2, 14));
  const five = wf(5, 'six');
  return (
    <>
      <T x={960} y={180} s={80} c col={C.primary} o={on(-9, cat0 - 6)}>Let's try it!</T>
      <Svg>
        {/* line 1: three places for the cats */}
        {CX.map((x, i) => <line key={i} x1={x - 70} x2={x + 70} y1={Y + 62} y2={Y + 62} stroke={GREY} strokeWidth={8} strokeLinecap="round" opacity={on(wf(1, 'line up'), tc[i])} />)}
        {GX.map((x, i) => <Gap key={i} x={x} y={Y} n={i + 1} o={on(four + i * 4)} lit={lit(i)} hot={i === 0 || i === 3 ? beat(f, wf(2, 'one at'), 2, 14) : beat(f, wf(2, 'two between'), 2, 14)} />)}
        {CX.map((x, i) => {
          const [cx, cy] = mv(f, [[0, 500 + i * 200, 300], [wf(1, 'line up'), x, 270], [tc[i], x, Y]], 12, 40);
          return <Cat key={i} x={cx} y={cy} l={'ABC'[i]} o={on(cat0 + i * 5)} hot={(i > 0 ? btw : 0) + (f < L[1] ? beat(f, wf(0, 'all different') + i * 4, 1) : 0)} />;
        })}
        <Dog x={d1[0]} y={d1[1]} l={f < a || d1[1] > Y - 10 ? 'dog 1' : undefined} s={1 - 0.25 * small * (1 - back1)} o={on(dog0)} hot={f < L[1] ? beat(f, wf(0, 'all different') + 14, 1) : 0} />
        <Dog x={d2[0]} y={d2[1]} l={f < b || d2[1] > Y - 10 ? 'dog 2' : undefined} s={1 - 0.25 * small * (1 - back2)} o={on(dog0 + 5)} hot={f < L[1] ? beat(f, wf(0, 'all different') + 18, 1) : 0} />
        <rect x={1125} y={215} width={390} height={215} rx={30} fill="none" stroke={RED} strokeWidth={9} opacity={on(tNo, aside)} />
        <Mk x={1320} y={215} s={1.2} o={on(tNo + 6, aside)} />
        {/* the block between the two dogs: always at least a cat */}
        <path d={`M ${GX[1]} 566 V 586 H ${GX[3]} V 566`} fill="none" stroke={GLUE} strokeWidth={9} strokeLinecap="round" opacity={on(wf(4, 'always'), L[5])} />
        <Lb x={960} y={190} s={56} col={DK} o={on(four + 2, L[3] - 6)}>3 cats → 4 gaps</Lb>
        {/* cat orders, all six drawn */}
        {FIG.catOrders.map((s, i) => <Lb key={s} x={370 + i * 185} y={215} s={54} col="#5c657a" o={on(t6 + i * 2, four - 8)}>{s}</Lb>)}
        <Slots x={760} y={755} o={on(L[1])} step={250} items={[{ l: 'cats', v: '6', at: t6 + 4 }, { l: 'dog 1', v: '4', at: a + 62 }, { l: 'dog 2', v: '3', at: wf(3, 'three') }]} total="72" tAt={wf(5, 'seventy')} hot={[five, wf(5, 'four'), wf(5, 'three')]} />
      </Svg>
      <Svg>
        {['3', '2', '1'].map((n, i) => <Lb key={n} x={CX[i]} y={590} s={64} o={on(tc[i], four - 4)}>{n}</Lb>)}
        {[760, 1160].map((x, i) => <Lb key={x} x={x} y={590} s={56} col={C.muted} o={on(tc[i + 1], four - 4)}>×</Lb>)}
        <Lb x={1560} y={590} s={64} col={DK} o={on(t6, four - 4)}>= 6</Lb>
      </Svg>
      <T x={960} y={600} s={56} c k="chip" col={RED} o={on(wf(0, 'the dogs'), L[1] - 4)}>the dogs are not next to each other</T>
      {[a + 72, b + 48].map((t) => <Snd key={t} at={t} src={TICK} v={0.25} />)}
      <Snd at={wf(5, 'seventy') + 10} v={0.2} />
    </>
  );
};

/** "A1BC2" as animals, step px apart, centred on x. */
export const Line: React.FC<{ x: number; y: number; step: number; s: number; o?: number }> = ({ x, y, step, s, o = 1 }) =>
  o <= 0 ? null : <g opacity={o}>{[...FIG.line].map((c, i) => (c < '3' ? <Dog key={i} x={x + (i - 2) * step} y={y} s={s} l={`dog ${c}`} /> : <Cat key={i} x={x + (i - 2) * step} y={y} s={s} l={c} />))}</g>;

export const Safe: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L1 = scene.lines[1].from;
  const w = wf(0, 'whichever'), hop = range(4).map((i) => w + i * 23);
  const at = hop.filter((t) => f >= t).length - 1; // gap the first dog is in now
  const [dx, dy] = mv(f, [[0, 1780, 215], ...hop.map((t, i): [number, number, number] => [t, GX[i], Y - 70])], 10, 145);
  const o0 = 1 - on(L1 - 4), y2 = 310;
  const parts: [number, string][] = [[wf(1, 'one order'), "the cats' order"], [wf(1, 'one gap'), "dog 1's gap"], [wf(1, 'each dog'), "dog 2's gap"]];
  return (
    <>
      <T x={960} y={125} s={56} c col={C.violet} o={on(-9, w - 6)}>Why can we multiply?</T>
      <Svg o={o0}>
        {GX.map((x, i) => <Gap key={i} x={x} y={Y - 70} n={i + 1} lit={at >= 0 && at !== i ? 1 : 0} />)}
        {CX.map((x, i) => <Cat key={i} x={x} y={Y - 70} l={'ABC'[i]} />)}
        <Dog x={dx} y={dy} l={f < w || dy > Y - 80 ? 'dog 1' : undefined} />
        <Slots x={760} y={690} step={250} o={1 - on(w - 8)} items={[{ l: 'cats', v: '6', at: -9 }, { l: 'dog 1', v: '4', at: -9 }, { l: 'dog 2', v: '3', at: -9 }]} hot={[wf(0, 'trust'), wf(0, 'the multiplying'), wf(0, 'multiplying') + 8]} />
        {/* one record per choice of dog 1: the three gaps left stay green */}
        {hop.map((t, k) => (
          <g key={k} opacity={on(t + 6)}>
            {range(4).map((i) => <g key={i}><rect x={GX[k] - 150 + i * 76} y={600} width={68} height={68} rx={12} fill={i === k ? '#fff' : '#dcf7ec'} stroke={i === k ? GREY : GLUE} strokeWidth={6} />{i === k && <Dog x={GX[k] - 116 + i * 76} y={634} s={0.45} />}</g>)}
            <Lb x={GX[k]} y={725} s={56} col={DK} o={on(wf(0, 'still') + k * 4)}>3 left</Lb>
          </g>
        ))}
      </Svg>
      <Svg o={on(L1)}>
        <Line x={960} y={y2 - 60} step={250} s={1.15} />
        {parts.map(([t, s], i) => {
          const p = ease(f, t, 14), x = 400 + i * 560;
          return (
            <g key={i}>
              <rect x={x - 240} y={520} width={480} height={280} rx={28} fill="#fff" stroke={GLUE} strokeWidth={7} opacity={on(t - 6)} />
              <Lb x={x} y={565} s={50} col="#6b7280" o={p}>{s}</Lb>
              {i === 0 ? [0, 2, 3].map((k, j) => <Cat key={k} s={1.15 - 0.2 * p} o={Math.max(0, p - 0.55) / 0.45} l={'ABC'[j]} x={460 + k * 250 + (x + (j - 1) * 145 - 460 - k * 250) * p} y={y2 - 60 + (675 - y2 + 60) * p} />)
                : <><Dog s={1.15 - 0.2 * p} o={Math.max(0, p - 0.55) / 0.45} l={`dog ${i}`} x={(i === 1 ? 710 : 1460) + (x - 100 - (i === 1 ? 710 : 1460)) * p} y={y2 - 60 + (675 - y2 + 60) * p} /><Lb x={x + 90} y={680} s={60} col={DK} o={p}>{`gap ${i * 2}`}</Lb></>}
            </g>
          );
        })}
      </Svg>
      <T x={960} y={405} s={60} c k="chip" col={DK} o={on(wf(1, 'built exactly'))}>built exactly once</T>
    </>
  );
};
