# Hair coverage follows the draw target

Source-review candidate, 2026-12-01. The original fix has a native GPU pass;
the later integration merge has separate source evidence below.

## Exact source and scope

The base is `9b9fbcb3a1b6ba888e4839b627a73cb8e050f2af`, the source
of registered core `0.0.0-integration.9b9fbcb`. A fresh fetch from
`https://github.com/jbcom/humanoid-kit.git` verified that commit is an
ancestor of `origin/integration` at
`d7e3659f30cd92410d2b8cc205518e8b3a82a01f`.

This candidate changes hair coverage selection and its React wiring only.
It regenerates no pack, texture, topology, binding, rig or recipe. No public
export or consumer configuration is added. The normal `Humanoid` API continues
to own scalp and facial hair, their materials and their lifetimes.

## Causal source evidence

The base calls `isMultisampled(gl.getContext())` from a `useThree` selector
during React render. `HairMesh` then copies that value into its material.
Framebuffer changes do not update that React store. An antialiased canvas
therefore does not establish that a later composer's scene target is
multisampled.

The material is opaque, double-sided and depth-writing, with an alpha cutoff
of 0.4. Its shader has both a multisample-coverage path and a hard-discard path.
Selecting the former for a target with zero samples leaves the wrong alpha
branch active. This is a reproducible source defect; whether it explains any
particular host image still needs an exact native comparison. Pigment,
highlight strength, groom shape and lighting remain separate variables.

Three 0.186.1's `WebGLRenderer.renderObject` calls `material.onBeforeRender`
before `renderBufferDirect` chooses the material program. The scene target is
already bound. The candidate reads the actual bound framebuffer's `gl.SAMPLES`
at that boundary, rather than the canvas's antialias request or a target's
requested sample count. This also handles a requested MSAA format that the
implementation cannot actually multisample.

## Bounded work and program selection

A weak map belongs to each renderer. All hair materials in one render and
contiguous target binding share one sample query. The key includes Three's
render counter, target identity, requested samples, active mip and cube face.
A later render rechecks the actual framebuffer, including after a resize or
context restoration. The map cannot keep a disposed renderer alive.

There is no React state update or worker evaluation on this path. A material
is invalidated only when its coverage branch changes. Stable targets keep the
same material version; alternating targets use the two ordinary Three program
variants. The additional GPU regression checks that their warmed program count
stops growing. There is no claim yet about measured driver time on hardware.

`HairMaterial.setMultisampled(boolean)` remains an internal manual choice for
analytic comparisons. Passing `null` restores automatic selection. It is not
exported through the package's public entry points, and a host must not reach
into meshes or import private modules to apply it. Normal figures never pin
this choice.

## Checks run

- The five original target/cache assertions failed against the unchanged base.
- The original fix passes 25 focused CPU tests: six target-selection tests,
  three existing hairline tests and 16 existing pigment tests.
- After merging current integration, the same 25 tests and nine upstream
  independent facial-color tests pass: 34 tests, zero skips.
- Eight materials over 11 stable renders issue 11 shared sample reads rather
  than 88, with no material-version changes after their first correct choice.
- Full TypeScript checking, focused Biome checking and the source build pass.
- No browser, audio, heavy-slot job, asset build or publication was run.

## Native result and integration boundary

The owning operator reports that all 23 tests in the hair browser file passed
in headful Chrome-for-Testing on Metal, with zero skips, at exactly
`e8cbd11c5db609b63f1d27cf464bff3ec2b52eec`. This lane did not launch that
browser. The result qualifies that original revision's hair test file, not the
whole package suite or a particular consumer image.

The source-review branch then normally merged fetched integration
`d7e3659f30cd92410d2b8cc205518e8b3a82a01f`. The merge commit is
`53922d57942ac76031409b5ff5ebbc414ee66741`, with the original fix and that
integration tip as its two parents. It was not rebased or force-pushed.

There was one conflict within `Humanoid.tsx`'s facial `HairMesh`: upstream's
new `facialHairColour(recipe, facial.topology.id)` is retained; only the
obsolete `multisampled` prop is removed. No conflict occurred outside the hair
wiring, and no equivalent draw-target selection fix was present upstream.
Relative to integration, the source-review branch still changes only the two
hair source files, the two targeted test files and this note. The 34-test CPU
pass, full typecheck, focused lint and source build apply to the merged code.
The 23-test native result must not be attributed to that later merge.

## Remaining native and release gates

`tests/browser/hair.test.ts` adds an always-running comparison of automatic
hard cut-outs on a zero-sample target against an explicitly hard-cut reference.
Its existing multisample hardware test also exercises 4-to-0-to-4 target changes
and checks the warmed program count. The existing software capability skip
remains unchanged; it must not qualify native MSAA behavior.

Run the existing browser file in the governed silent native hardware lane:

```bash
pnpm exec vitest run --project browser tests/browser/hair.test.ts
```

Use `scripts/lib/browserRun.ts` and the owning operator's heavy-slot wrapper;
do not start another browser or a competing hardware job. On the merged revision, full
`pnpm verify`, canonical-hardware browser results and a real composited-figure
comparison remain release gates. Compare the same dark hair, pose, distance,
lighting and camera in a zero-sample composer and the multisampled path.
Inspect both the hairline and interior cards, skin/outfit occlusion and shadow
contact. Confirm the expected target branch and no increasing program count
before attributing a visible improvement to this fix.

Consumers adopt a subsequently qualified, published core version through the
normal package boundary. They need no copied model, private material mutation,
recipe change or per-frame React work. This candidate is neither published nor
accepted as a shipped visual fix.
