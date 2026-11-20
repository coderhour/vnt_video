import { at, type Scene } from '../../lib/Explainer';

// Reveal times taken from the voice WAVs' silence gaps (fractions of a line).
export const REVEAL_BOTH = (sc: Scene) => ({ v1: 0.08, v2: 0.2, v3: 0.5, v4: 0.84, ans: at(sc, 5, 0.38), chime: at(sc, 5, 0.9) });
export const REVEAL_VAR = (sc: Scene) => ({ ans: at(sc, 4, 0.85), chime: at(sc, 4, 0.96) });
const ROOT_T = [0.34, 0.4, 0.46, 0.52, 0.59, 0.65, 0.72, 0.8, 0.86];
export const REVEAL_SOL2 = (sc: Scene) => ({ root: (k: number) => at(sc, 5, ROOT_T[k]) });
