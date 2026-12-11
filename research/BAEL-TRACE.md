# First Historical Trace · Bael central mark · R0.2

**Input:** original bytes of the public-domain [1904 edition reference crop](https://commons.wikimedia.org/wiki/File:01-Bael_seal.png), 450×450. SHA-256: 7143ba6094cb2e6951c65feaf12187b50a6834dabb61e523ef71b54cbff8304a. The original image file is unchanged.

**Model:** manual centerlines in pixel coordinates, spanning only the central mark. The outer borders and letters are visible but not in the graph. Filled tips are simplified to single branches. Intermediate stroke bends are drawing control points. The two lower rings are each represented by four explicit graph vertices; those subdivisions are a modeling choice that affects hop distances. Left/right terminal rings and the two lower curls are modeled individually. Junctions use explicitly shared vertex IDs; the benchmark does not infer circuit connectivity from overlaid pixels. This one interpretation is not a diplomatic tracing, proof of complete ink coverage, or a historical circuit model.

**Geometry diagnostic:** 875 of 878 samples (99.66%) along the selected lines were within four pixels of scan ink at grayscale <128 after white compositing. Lowest individual stroke: 89.29%. This is one-way proximity of selected lines to ink, not completeness of the trace or correctness of every junction. The browser shows source, overlay and trace-only modes.

## Comparison

39 vertices, 52 links, one connected component, cycle rank 14. On an undirected unit-hop graph, the trace averages **4.78 hops**, diameter **10**, over 741 unordered pairs. An equally sized chord ring with the same link count averages **5.32**, diameter **10**. Eight fixed degree-preserving 2-switch rewires average **3.63–4.08**; all outperform the trace on mean hops. Each control preserves the degree of every labeled vertex and is kept connected, but these fixed samples are not a representative distribution or an optimized minimum. No wire length, delay, area, crossings, physical resources or hardware performance enter the result.

## Reproduce

- Open trace.html or follow the link in the offline city.
- Node 22+: `node --test tests/first-seal.test.cjs tests/first-trace.test.cjs`. An independently implemented Floyd–Warshall oracle verifies all 15,210 ordered distances across ten graphs.
- Optional ink diagnostic with preinstalled Pillow: `python research/check-trace-ink.py`. Compare with bael-ink-evidence.json.
- The existing Playwright smoke test covers the new overlay selector at both viewport sizes.
- First Seal source-image custody is unchanged. No other historical seal has been traced. Next gate: independent review of junction choices or a second defensible tracing before making any causal geometry claim.
