# Recipe-specific facial-color settlement

Test-only candidate from exact integration
`d7e3659f30cd92410d2b8cc205518e8b3a82a01f`, checked 2026-12-01.
Native/browser execution is still required; no runtime file is changed.

## Existing hosted failure

Integration run
[38639030089](https://github.com/jbcom/humanoid-kit/actions/runs/38639030089)
already fails browser shard 5 on Node 24, Node 26 and coverage. The same assertion
recurs in PR 159 run
[46728171606](https://github.com/jbcom/humanoid-kit/actions/runs/46728171606).
At the final beard white-to-black transition,
`tests/browser/facialHairColour.test.tsx:196` on that base still sees material
RGB `[1.375, 1.375, 1.375]` rather than exact black RGB
`[0.006010479298777105, 0.0005877675782043309, 0.0000053866659143198196]`.
This predates the separate draw-target coverage fix.

The initial two phases wait up to 60 s for `onSettled`. The last two recipe
changes instead use Vitest 5.0.3's default 1000 ms `expect.poll`. The logs show
that mismatch in readiness policy; they do not alone establish how long those
last evaluations take or rule out a runtime defect.

## Selected-recipe proof

The test observes the real `client.evaluate` promise without replacing its
worker, result, error or geometry. Each request receives a monotonic sequence
and a serialized copy of its actual recipe. A weak map associates the returned
`Evaluation` object with that request. `Humanoid` consumes that same object,
writes it, then passes it to `onSettled` after its pending loads and two draw
frames. The fixture records the association from that callback.

Each transition records the current request sequence before calling its real
React recipe setter. Readiness requires a later request for the exact selected
recipe to reach `onSettled`. A stale event for another recipe is insufficient.
The final baseline reset also cannot match the initial baseline event because
its sequence must be newer. Missing evaluation attribution fails the test.
No callback is tagged only by whatever React recipe happens to be current.

After that event, material RGB is asserted immediately with the same exact
values. Geometry/material identity, UV/index equality, unchanged scalp/brow/lash
colors and the observed worker recipe payload checks remain intact. The test
adds no tolerance, skip, retry or delayed success path. Settlement waits are
bounded at 60 s; the unchanged whole-test limit is 120 s. If the selected recipe
never settles, or settles with incorrect color, this candidate still fails.

## Qualification boundary

Full TypeScript and focused Biome checks pass. The nine existing CPU
facial-color tests also pass. Commit `231eb6d3` passed the live-worker test
in silent Chromium on the governed Metal render pool, with one browser case
passed and zero skipped. The slot receipt is
`render-c466b6be288244b0bb47aa491df5040e`.

The required owning-operator command, within the governed silent browser lane,
is:

```bash
pnpm exec vitest run --project browser tests/browser/facialHairColour.test.tsx
```

Hosted shard 5 on Node 24, Node 26 and coverage must then be requalified. A later
failure at recipe-specific settlement or exact RGB is evidence to investigate,
not permission to extend the timeouts or relax the colors. This candidate has
no dependency on the separate coverage shader change and is not published.
