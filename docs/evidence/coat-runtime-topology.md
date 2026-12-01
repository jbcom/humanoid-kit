# Selected beard topology and removal

The test now waits for settlement of the exact selected recipe and its
evaluation result before checking the rendered beard. The bundled beard-viking
source contains 6,557 vertices. Its rendered subdivision-one mesh contains
18,343 vertices and 68,184 indices. Seam expansion and subdivision account
for the difference. The check requires the selected asset ID, the actual
returned topology, matching rendered position, UV and index data, and an
empty facial-hair evaluation and absent mesh after removal.

The first native candidate reproduced the stale count in Chromium with the
Mac Metal profile. All six cases passed on the corrected source `702f4bf2`,
with no test skips, in 11.95 seconds. The artifact is under
`/tmp/hk-ci-reporter-readiness/.heavy-slot/remote-artifacts/render-960316679f024ea288d62121e41a8812`.
The focused correction changes no shipped source or asset packs.

Other already failing unit and Playground jobs remain part of the aggregate
hosted gate.
