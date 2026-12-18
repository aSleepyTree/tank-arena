import { createV1ModularBot } from './v1_next/runner.js';

export default createV1ModularBot({
  id: 'v1_next',
  name: 'V1 Next',
  quietGate: true, quietP2: 60, nonCqbScale: 0.40,
  detPly2Nodes: 260, detPly3Nodes: 60, K1: 7, E1: 5, mmMaxU: 20,
  rayCount: 108, shotEvalTop: 8, pincerTop: 2, farScanPeriod: 4,
});
