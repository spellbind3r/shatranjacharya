# Chess Learning App Plan

## Product Goal

Build a tablet-first chess learning app for a 4 year old that makes first contact with chess feel magical, calm, and playful.

The app should:

- feel safe, bright, and premium
- teach one tiny idea at a time
- rely on touch-first interaction
- use very short sentences
- support spoken narration
- celebrate progress without pressure

## Core Product Idea

The child chooses a teacher character such as:

- unicorn
- mermaid
- dinosaur
- fairy tale hero

That teacher becomes the guide for the lessons. Each chapter teaches one simple concept, then follows with a tiny hands-on exercise.

Example:

1. The unicorn says, "This is a pawn. Pawns go forward."
2. The board highlights the pawn.
3. The child taps the square the pawn can move to.
4. The app responds with praise, sparkle, and the next step.

## Audience Rules

This app is for pre-readers or early readers. In the current context, the first child may be able to read simple sentences, but voice and visuals should still carry the experience. The UX must follow these rules:

- one main action per screen
- no dense text
- large touch targets
- strong visual contrast
- repeatable instructions
- forgiving input with positive correction
- no failure language like "wrong" or "bad"

Preferred phrasing:

- "Try this square."
- "Let's look again."
- "Nice job."
- "You found it."

## Recommended Platform

Start with a tablet-first web app that is PWA-friendly and easy to wrap later if device testing demands it.

Recommended stack:

- React
- TypeScript
- Vite
- Tailwind or CSS modules with a custom design system
- Framer Motion for subtle sparkle and reveal effects
- Zustand for simple app state
- Dexie or localForage for persistent progress storage
- Howler for audio playback
- a tiny custom move utility for MVP board and pawn lessons

Why this stack:

- fast to prototype
- touch-friendly
- easy to ship as web first
- easy to keep dependency-light for the first playable build
- easy to wrap later if iPad or mobile browser behavior needs it

## Visual Direction

The app should feel closer to a premium bedtime storybook than a generic educational game.

### Art style

- soft gradients and glowing skies
- polished character portraits with light edge glow
- cozy fantasy environments behind lessons
- subtle sparkles, floating dust, and gentle board glow

### UI direction

- large rounded cards
- oversized chapter buttons
- expressive type for headings and highly legible text for body copy
- chessboard centered as the hero element
- consistent reward feedback: glow, stars, soft chime

### Character presentation

Characters do not need full animation. Use:

- idle shimmer
- eye-catching outline glow
- sparkle particles
- small entrance transitions

## App Structure

### 1. Welcome

- app logo
- large "choose your teacher" call to action
- optional parent entry point

### 2. Character Select

- grid or carousel of teachers
- tap to preview character voice and greeting
- save selected teacher to profile
- lock a canonical portrait per teacher once chosen for consistency

### 3. Home / Map

- chapter path or storybook trail
- current progress
- earned sparkles or story progress
- resume button

### 4. Lesson Screen

- teacher portrait
- one short spoken line at a time
- visual cue on the board
- next button or auto-advance after narration

### 5. Exercise Screen

- simple prompt
- touch interaction on the board
- immediate positive feedback
- retry flow with stuck-child recovery

### 6. Progress / Rewards

- chapter completion badges
- streak or stars
- "things I know" summary

### 7. Parent Area

- progress overview
- audio on/off
- reset or change teacher
- optional chapter unlock controls

## Lesson Design Pattern

Every lesson should follow the same short loop:

1. Introduce one idea.
2. Show the idea on the board.
3. Ask for one touch response.
4. Give immediate feedback.
5. Repeat once with a tiny variation.
6. End with a reward moment.

This keeps cognitive load low and makes the product predictable for a young child.

If the child gets stuck:

1. First missed tap: gentle retry line.
2. Second missed tap: soft pulse on the answer.
3. Third missed tap: reveal and continue with positive framing.

## MVP Chapter Outline

### Chapter 1: Meet the Board

- light and dark squares
- finding a square
- top and bottom of the board

Exercise examples:

- tap the glowing square
- tap a dark square

### Chapter 2: Meet the Pawn

- pawn goes forward
- first move can go one or two squares
- pawn takes diagonally

Exercise examples:

- tap where the pawn can move
- tap which square the pawn can capture

### Chapter 3: Meet the King

- king moves one square
- the king is special and needs care

### Chapter 4: Meet the Rook

- rook goes straight

Exercise examples:

- tap all squares the rook can reach

### Chapter 4: Meet the Bishop

- bishop goes diagonally

### Chapter 5: Meet the Knight

- knight jumps in an L shape

### Chapter 6: Meet the Queen

- queen moves straight and diagonal

### Chapter 8: Tiny Challenges

- choose the right piece
- choose a safe move
- simple mate-in-one style visual puzzles later

## Exercise Types

Keep exercise formats small and reusable:

- tap one legal square
- tap all legal squares later
- tap the piece that can move there later
- tap the piece that is attacking later
- yes/no style choices for very simple checks later

For MVP, use tap-only interactions. Do not add drag until the child is clearly comfortable with the lesson loop.

## Voice Strategy

Voice support is essential because reading ability may be limited.

### MVP approach

- every lesson sentence has text plus audio
- tap teacher to replay narration
- optional slow repeat button

### Technical approach

Preferred:

- pre-rendered audio files for consistent warmth and predictable playback

Fallback:

- browser TTS during development or for missing lines only

Voice content rules:

- one sentence at a time
- 3 to 8 words where possible
- simple vocabulary

## Content Model

Suggested content structure:

```ts
type Teacher = {
  id: "unicorn" | "mermaid" | "dinosaur" | "fairy";
  name: string;
  theme: string;
  voiceKey: string;
  portrait: string;
};

type LessonStep = {
  id: string;
  text: string;
  audioSrc?: string;
  boardState: string; // FEN or simplified board description
  highlights?: string[];
  prompt?: string;
  exercise?: Exercise;
  rescue?: {
    firstRetry: string;
    secondRetry: string;
    revealLine: string;
  };
};

type Exercise = {
  id: string;
  type: "tap-one";
  correctSquares?: string[];
  successLine: string;
  hintLine: string;
};

type Chapter = {
  id: string;
  title: string;
  teacherIntro: string;
  steps: LessonStep[];
};
```

Chapters should live as content data, not hardcoded UI logic, so lesson iteration stays fast after real child observation.

## Progress Model

Progress should be stored per child profile and teacher choice.

Suggested saved data:

- selected teacher
- unlocked chapter
- completed lesson ids
- stars earned per lesson
- last played timestamp
- audio preference

MVP persistence:

- local device storage using IndexedDB

Later:

- optional cloud sync and parent account after the solo-play loop proves itself

## Accessibility and Child-Safe Design

- full narration for every screen
- text never required to progress
- no ads
- no external links on child-facing screens
- hidden parent gate for settings
- large hit areas with generous spacing
- low-friction retry loops

## Technical Architecture

### Frontend modules

- `app-shell`: routing, layout, theme, audio settings
- `teacher-system`: character selection, portrait theming, voice mapping
- `lesson-engine`: step flow, narration, success states
- `board-engine`: render board, highlights, and simple move checking
- `exercise-engine`: answer validation, hints, reward feedback
- `progress-store`: local persistence and chapter unlocks
- `parent-area`: settings and reporting

### Board behavior

Use a simplified board component instead of a full competitive chess UI.

Needs:

- large squares
- colorful highlights
- one-piece focus mode
- tap targets for legal squares
- no drag in MVP

## Reward System

Rewards should feel encouraging, not addictive.

MVP rewards:

- sparkles in the sky
- teacher world progress
- chapter completion badge
- teacher praise lines

Avoid:

- countdown timers
- negative scoring
- loud overstimulation

## Asset Plan

### Character assets

For each teacher:

- full portrait
- small avatar
- background motif
- accent color palette
- sparkle overlay

Asset rule:

- generate candidate teacher art, then lock a canonical portrait and reuse it

### Audio assets

- greeting lines
- lesson narration
- success lines
- hint lines
- subtle SFX

For the first working build, favor a small fixed set of reusable lines over a large custom voice library.

### Chess assets

- friendly open-source chess piece set
- board themes with strong readability

## Suggested MVP Scope

Keep the first release intentionally small:

- 2 polished teachers
- 2 complete chapters: board and pawn
- voice narration for all steps
- touch-based tap-one-square exercises
- local progress saving
- polished onboarding and home screen
- content-driven lesson data for fast weekly iteration

This is enough to validate whether children enjoy the loop before building the full curriculum.

## Build Roadmap

### Phase 1: Foundation

- set up React + TypeScript + Vite project
- create design tokens and layout system
- build routing and base app shell
- add local persistence layer

### Phase 2: Core Experience

- character selection flow
- lesson player
- board renderer with highlights
- tap exercise validation
- audio playback support
- stuck-child recovery logic

### Phase 3: MVP Content

- author first 2 chapters
- add a small reusable voice line set
- add reward and progress screens

### Phase 4: Polish

- premium visual effects
- accessibility tuning
- tablet responsiveness
- parent gate and settings

### Phase 5: Expansion

- more chapters and pieces
- more teachers
- cloud sync
- optional mini-games

## Risks and Mitigations

### Risk: Voice quality feels robotic

Mitigation:

- structure the app so pre-rendered audio replaces fallback TTS without rewrites

### Risk: Teacher art becomes inconsistent across generations

Mitigation:

- lock a canonical portrait per teacher early and stop regenerating it

### Risk: Exercises become too abstract for age 4

Mitigation:

- test every lesson with one-tap prompts before adding harder interactions

### Risk: UI becomes cluttered

Mitigation:

- keep one primary action on each screen and hide adult controls

### Risk: Chess rules get too complex too quickly

Mitigation:

- unlock concepts slowly and do not introduce full games early

## Build Recommendation

The best first implementation is:

1. Build a tablet-first web app with a wrap-friendly architecture.
2. Create a premium storybook UI with two polished selectable teachers.
3. Implement one robust lesson engine and one board exercise engine.
4. Ship only the first two chapters in the MVP.
5. Use local progress storage and audio support from day one.

## Next Build Step

If we move into implementation next, the first coding milestone should be:

- scaffold the app
- build the visual system
- create character select
- build the reusable lesson and board components
- keep lesson content separate from the rendering code

That will give us the reusable foundation for every later chapter.
