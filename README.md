# ΦSolomon · City of 72 Seals

**Operation First Seal / R0.1.** A local-first interactive blueprint and graph laboratory built from Michael and Ori’s design conversation. There are nine districts with eight addressable cells each. Select a cell, send or step a pulse, change its hop budget, or isolate a district and watch how reachability changes.

Open **index.html** directly in a current browser. No server, build, account, network connection, or runtime dependencies are needed. Source links only navigate away if clicked. The central Observatory is a visual landmark, not a hidden routing hub.

**New in R0.2:** [Bael Trace Inspector](trace.html), with the pinned historical crop, a central-mark overlay, and link- and degree-matched graph comparisons.

## What the city represents

- **Historical atlas:** 72 named catalogue slots keyed by entry number, with links to the historical text and the 1904 Mathers/Crowley facsimile. Names are normalized display names, not a diplomatic transcription. Three individually attributed public-domain reference crops are bundled for Bael, Vepar and Belial; the other entries link to the edition. Printed illustration numbers and catalogue ordinals are not interchangeable. Some entries have more than one historical form.
- **Modern city:** Genesis, Mnemosyne, Logos, Nexus, Chronos, Aether, Oracle, Forge, and Guardian are our design assignments. Their names describe intended architectural roles, not separate implemented processors.
- **PhiGlyph:** bounded integer-coordinate polylines are split at shared junctions and converted to a graph. It measures vertices, edges, components, cycle rank and unweighted distances. The example is original and synthetic. Curves, image tracing, rational-coordinate intersections, and overlapping collinear lines are not supported. The engine does not infer junctions for historical imagery.
- **Signal engine:** deterministic breadth-first propagation on a 72-node, 81-link city: nine eight-cell rings, with one portal per district and a nine-portal ring. Undirected links take one simulated hop. TTL limits distance, not wall time. Blocked districts are removed from the pulse; reset changes no graph data.

## Reality Gate

| Network | Links | Mean hops | Diameter |
| --- | ---: | ---: | ---: |
| City | 81 | 6.08 | 12 |
| Plain ring | 72 | 18.25 | 36 |
| Same-budget chord ring | 81 | 5.85 | 10 |
| 9×8 grid | 127 | 5.67 | 15 |

All graphs use 72 vertices. Metrics are over all unordered distinct reachable pairs. The city beats the plain ring under this model, but **loses to the same-link-budget chord ring on both measures**. A grid uses more links. This is not a measurement of circuit throughput, congestion, timing, chip area, power, or physical wire length.

Reproduce with Node 22 or newer:

```sh
node --test tests/first-seal.test.cjs tests/first-trace.test.cjs
node --check src/city.js
node research/measure.cjs
```

The test oracle is Floyd–Warshall, separate from the simulation’s breadth-first implementation. It checks all 20,736 ordered source/destination checks (including self distances) across four networks, plus isolation, hop limits, graph refusals and geometry fixtures. Optional browser acceptance: `python tests/browser-smoke.py` with Playwright and local Chromium; set `CHROMIUM` to the browser path if needed.

## Provenance and next rung

Primary historical source: [The Book of the Goetia of Solomon the King, 1904 facsimile](https://commons.wikimedia.org/wiki/File:The_Book_of_the_Goetia_(Mathers-Crowley,_1904).djvu). [Wikisource catalogue transcription](https://en.wikisource.org/wiki/The_Lesser_Key_of_Solomon) is an entry-number/reference aid. The historical volume is not evidence of authorship by the biblical Solomon, literal entities in silicon, or a circuit advantage.

R0.2 adds a bounded [historical Bael centerline study](research/BAEL-TRACE.md). The other catalogue entries are not vector-traced. No FPGA, PCB, ritual instructions, deployment, production integration or physical behavior is supplied.
