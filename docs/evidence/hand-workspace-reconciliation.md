# Measured hand-workspace reconciliation

Checked 2026-12-01. This is a source candidate with bounded CPU qualification,
not a published package or a browser acceptance claim.

## Exact ancestry and preserved work

A fresh fetch confirms live integration at
`d7e3659f30cd92410d2b8cc205518e8b3a82a01f`. Only these existing changes
were cherry-picked onto it:

| Original commit | Trial commit | Purpose |
| --- | --- | --- |
| `ad31e852c35230a3e477ae55707087a64068ea77` | `2e4390d2` | Fit paired grips and slots to measured hand geometry |
| `fc7ae6edd56b90eddf3bc6ea841dec4e525f6f39` | `1fd1e744` | Invalidate fitted plans when presence is republished |

Both apply cleanly, with no prerequisite or conflict resolution. In particular,
the original first commit's parent `76535b3c` and the later coupled-arm solver
are not required by this trial. The 24-commit `codex/arm-coupled-141` branch was
not merged, and none of its other runtime, fixture or shader changes were copied.
Original branches and other worktrees remain untouched.

The earlier `codex/foundation-gate-reporting` tip `bf6732db` and
`codex/browser-coat-finish` tip `bd4bd448` are already ancestors of integration;
they contain no additional unmerged change for this defect.

## Reproduced input and resulting behavior

The unchanged integration failure is the right-hand tall/short handshake:

- Both recipes are age 30. The first has gender 0.85 and height 0.8; the second
  gender 0.15 and height 0.2, with the other normal recipe defaults.
- The source pose is packaged `idle1` at 0.4 s. The shared interaction uses
  seed 5 and has advanced 0.4 s past blend-in; hand-contact weight is 1.
- The target is `[0, 1.1698614824563265, 0]`; the actual rendered hand frame is
  `[-0.04851009889225988, 1.2284057140350342, 0.012062640860676868]`.
- The measured hand-to-target gap is 0.07698158253901943 m. The orientation
  error is about 4e-7 rad, but the report is honestly `unreached`, despite the
  rigid geometric reach diagnostic being true.

The previous scalar-reach placement does not certify the measured palm's
workspace. The existing new contract explicitly proves that its legacy target
lies outside that workspace. The repaired planner uses actual shoulder and arm
spans, measured palm offset and bend reserve, fits both participant slots, and
publishes one shared target. The scalar reach measurement and arm solver are
not globally retuned.

On this two-commit trial all 13 hand-contact tests pass, including all six
left/right height-pair cases, moving contact, blend/release, cancellation,
age refusal, arm ownership and genuinely unreachable targets. The unchanged
assertions still measure final rendered affordance frames, require each hand
within 10 mm of the target, preserve segment lengths and check the elbow.

The tall/short right pair's hand-to-hand separation is 1.7mm; the six pair
separations are 1.3–3.0 mm. These are a different metric from the earlier
single-hand-to-target residual and must not be presented as that residual.

## Public boundary and compatibility

`FigurePresence.handWorkspaces` and the `hands` input to `presenceFromPose`
are optional additions. `HandWorkspaceGeometry` describes anchors and the
actual renderer skin weights. The existing pose helpers become root exports;
`HandWorkspace` is exported through the existing presence module. React
publication supplies evaluated hand geometry when it is ready.

`Interaction.contactWorkspaceStatus` reports `fitted`, `uncertified` or
`outside-workspace`. A presence without measured geometry retains its legacy
target and is explicitly uncertified. Existing interaction methods, resource
ownership, age rules and unreachable reporting remain. Registry revision and
plan fingerprints prevent reuse after republishing, removing or changing a
participant's workspace. The authored docs in PRESENCE and INTERACTIONS
travel with the two original commits.

The two focused files pass 20 tests with zero skips in 4.72 s. Five compatibility
files pass another 79 tests with zero skips in 2.71 s: presence, posed presence,
rest presence derivation, interactions and handshake lifecycle. Full types,
source build, focused Biome, both changed authored documents' Markdown lint
and `package:check` pass. All existing package entry points import under the
ESM-only profile; the known CommonJS dynamic-import warning is informational.
No dependency or lockfile change was needed.

## Next proof and limits

Native browser publication remains unrun: exercise `tests/browser/presence.test.tsx`
and `tests/browser/interactionReact.test.tsx` through the governed silent lane,
including late geometry, republishing and actual rendered contact. Then run
required hosted unit/browser matrices, coverage merge and normal package gates.
No job or assertion should be removed to accommodate unrelated failures.

This trial does not repair or qualify the separate reservoir generator,
self-contact, drill, surface-manifest, animation or full-suite duration failures.
There was no browser, heavy job, service change, push, package publication or
consumer-game edit in this lane.

## Native rendering confirmation

The exact source `8f0b130f` passed all 18 Chromium cases in the presence and
React interaction files on the Mac Metal profile. Both files passed in
17.61 seconds with zero skips. Evidence is under
`/tmp/hk-hand-workspace-reconcile/.heavy-slot/remote-artifacts/render-27d2040426e842cb8b1f35406491366c`.
The complete hosted gate remains required.
