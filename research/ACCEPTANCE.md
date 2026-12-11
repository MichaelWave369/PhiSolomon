# First Seal acceptance record

Controlling design: Michael and Ori's Operation First Seal conversation, Dec 2026. Scope frozen to an additive offline R0.1 prototype over PhiSolomon baseline 136a0a9b590e43d1ab4db49fce807de148b97e22.

| Requirement | Evidence | R0.1 status |
| --- | --- | --- |
| Atlas: all 72 entry slots, source provenance | src/atlas.js, tests | Implemented; historical tracings deferred |
| Nine eight-cell districts | SVG observatory and graph | Implemented |
| PhiGlyph conversion | Exact bounded integer polyline splitter, 13-vertex/16-edge example, refusal fixtures | Implemented on synthetic line geometry |
| Deterministic signals, budget, isolation | BFS; separate all-pairs oracle; UI smoke | Implemented |
| Comparable evidence and negative findings | research/first-seal-metrics.json | Implemented; no physical measurement |
| FPGA and PCB implementations | None | Not attempted |

Recovery: no persisted user state or server. Reload resets the map. Code and metrics are separate from the historical source claims; future imports must not silently turn artwork into a graph.

Observed local acceptance: eleven Node tests passed. Chrome for Testing 151 with Playwright passed at 1440×1050 and 390×844 on the actual file entry point, including SVG selection via keyboard, district isolation, stepping, a bundled seal image, no overflow, and no HTTP(S) subresource requests. The system Chromium wrapper initially lacked its binary and the Playwright CDN refused download; the isolated Google Chrome for Testing build was used instead. An initial smoke assertion selected both the slider output and signal status; narrowing it to the signal status resolved the test ambiguity without changing app behavior.
