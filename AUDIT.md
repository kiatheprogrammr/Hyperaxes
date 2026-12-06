# HyperAxes data and algorithm audit

Run `node scripts/audit.mjs` for the numbers below and `npm test` for the invariants.

## Open data problems (need manual research, not fixable by script)
- **~300 of 451 ideology vectors are heuristic.** `scripts/add_ideologies.mjs` builds them from a group baseline, keyword rules and a deterministic jitter that only exists to keep entries >= 4 RMS apart. They are not researched positions.
- **Axes are highly correlated in the data**: Legitimacy/Coercion/Rule of Law r = 0.88 to 0.91, Ownership/Allocation r = 0.95, Tradition/Secularism r = 0.92. Effective dimensionality is far below 16.
- **206 of 313 parties share an exact vector with another party** (largest group: 27). Their order among ties is arbitrary; the UI now says so. Only 22 of 649 entities carry `verified`.
- **Group labels vs vectors**: 13 ideologies sit >6 RMS closer to another group's centre than their own (e.g. Solidarism, Islamism, Caesarism, Third Way, Agrarian Socialism, Ordoliberalism, Council Communism, Libertarian Socialism). Regrouping relabels only; review each vector by hand.
- Low-variance axes (Production sd 11, Technology 15, Intervention 16) barely separate ideologies.

## Fixed
- Regrouping to Centrism left Distributism with the Third Position baseline (legitimacy/coercion/rule of law 70, world order and trade 85). Its inherited axes now follow the Centrism baseline; its own overrides are unchanged.
- Nine question wordings with absolutes, loaded phrasing or two ideas in one sentence were reworded; ids, axes and keys are unchanged, so saved answers stay valid.
- `similarity` now ignores unanswered axes and non-finite values instead of treating a skipped axis as a neutral 50.

## Matching metric
Weighted RMS was compared with mean absolute gap, per-axis z-scaling and cosine on 600 simulated noisy profiles. RMS recovers the true ideology 90% of the time under +/-10 noise; the alternatives disagree with it on 22 to 28% of top matches, and mean absolute gap lets one 50-point disagreement cost only about 5 points. RMS is kept. A percentage means 100 minus the typical per-axis gap in points. It is a distance, not a probability: a random profile's best match is typically about 75%.
