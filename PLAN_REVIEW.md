# Chess Learning App — Plan Review & Revisions

Companion document to `PLAN.md`. Captures shortcomings identified in the original plan and proposed revisions, tuned to the actual context.

## Context

- **Primary user:** one specific 4-year-old who can read simple sentences
- **Secondary use:** general utility for similar children
- **Use model:** mostly solo, occasional parent supervision
- **Asset budget:** DIY / AI-generated

This context simplifies several concerns from the original plan and sharpens others.

---

## What drops out of the original plan

- COPPA / GDPR-K / Apple Kids Category compliance — not relevant unless distributed
- Voice acting budgets and consistency across paid actors
- Localisation
- Polished launch and competitive differentiation
- Most speculation about "what 4-year-olds like" — you can simply observe

## What becomes more important

- **AI character consistency across regenerations** — the new central risk
- **TTS voice quality vetting** — varies a lot; test with the child early
- **Stuck-child auto-recovery** — no parent watching means the app must rescue itself
- **Iteration cadence** — chapters should be content (JSON/MDX), not code

---

## Revised MVP — much smaller than the original

Original MVP: 4 teachers, 3 chapters, full voice, polish.
Revised MVP:

- **1 teacher** (let the child pick from AI-generated options up front)
- **2 chapters: Board + Pawn** — defer Rook until first observation round
- **Local progress only**
- Ship in days, observe, iterate weekly

Rationale: every chapter built before observation is a chapter you may rebuild.

---

## AI asset strategy

| Asset type   | Approach                                                                 |
|--------------|--------------------------------------------------------------------------|
| Characters   | Generate many candidates, lock one canonical portrait, **never regenerate** |
| Reactions    | Use CSS / Framer Motion overlays (sparkle, glow, particles), not alt art |
| Chess pieces | **Do not AI-generate.** Use a free open-source set (e.g. Lichess sets — check licence) |
| Backgrounds  | AI-generate freely, consistency requirement is low                       |
| Voice        | Pre-render TTS to static audio files, never call TTS at runtime          |

TTS provider choice (ElevenLabs, OpenAI TTS, others) is uncertain — do a 30-minute side-by-side test with the child before committing. Total MVP voice cost likely a few pounds.

---

## Pedagogy revisions

### Chapter reorder

Reading ability does not fix spatial-cognition difficulty. Suggested order:

1. Board
2. Pawn
3. **King** *(promoted from chapter 7 — moves one square, easiest piece)*
4. Rook
5. Bishop
6. Queen
7. Knight
8. Tiny challenges

### Exercise design

- Start with **"tap one square"** exercises only
- Defer **"tap all reachable squares"** until at least the rook chapter, after observation
- Keep on-screen text short and matched to the spoken line — neither should be redundant given the child can read simple sentences

### Stuck-child auto-recovery

Solo play means failure spirals are real. Suggested pattern:

1. First wrong tap — gentle "let's look again"
2. Second wrong tap — soft pulse on the correct square
3. Third wrong tap — auto-advance with positive framing

---

## Concrete first steps before writing code

1. Sit with the child for 5 minutes, show 3–4 AI-generated teacher options, let them pick
2. Lock that portrait. Generate one background scene
3. Pre-render ~6 TTS lines: greeting, "tap a dark square," success, hint, "let's look again," chapter complete
4. Mock chapter 1 in Figma or on paper, watch the child react

The child's reaction to a static mockup will reveal more than another week of planning.

---

## Other smaller revisions to the original plan

- Drop `chess.js` for MVP — a 50-line utility covers single-piece movement on an otherwise empty board
- Resolve drag-vs-tap inconsistency — commit to tap-only for MVP
- Pick a primary tone register — "magical, calm, playful" pulls three directions
- Reconsider extrinsic rewards (stars, gems, streaks) — story-driven rewards (the unicorn flies higher, a new sparkle joins the sky) may suit a 4-year-old better
- Verify current iOS PWA audio and storage limitations before committing to PWA-only — wrapping with Capacitor may be wiser than the plan's "later" framing

---

## Uncertainties worth flagging

- Pedagogical fit for age 4 is contested in the literature; the chapter reorder is a starting hypothesis, not a finding
- The child reading simple sentences is on the more capable end of 4-year-olds — they may handle diagonals or the knight's L fine, or not
- iOS PWA limitations shift year to year; verify current state before committing
- TTS quality and child-friendliness varies across providers and across children — test, don't assume

**Trust observation over any of these guesses.**
