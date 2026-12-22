<p align="center">
  <a href="https://dvorir.github.io/luzli-showcase/"><img src="assets/banner.svg" alt="Luzli — a planner that learns the student" width="100%"></a>
</p>

<p align="center">
  <a href="https://dvorir.github.io/luzli-showcase/"><b>🌐 Interactive case study</b></a> ·
  <a href="https://dvorir.github.io/luzli-showcase/he.html"><b>🇮🇱 גרסה בעברית</b></a> ·
  <a href="https://dvorir.github.io/luzli-showcase/#playground"><b>🎛️ Prediction playground</b></a> ·
  <a href="https://www.linkedin.com/in/dvori-rosenzweig-235045320"><b>💼 LinkedIn</b></a>
</p>

<p align="center">
  <img alt="TypeScript strict" src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white">
  <img alt="Zod" src="https://img.shields.io/badge/Zod-contracts-3E67B1?logo=zod&logoColor=white">
  <a href="https://github.com/dvorir/luzli-showcase/actions/workflows/test.yml"><img alt="Tests" src="https://github.com/dvorir/luzli-showcase/actions/workflows/test.yml/badge.svg"></a>
  <img alt="Vitest" src="https://img.shields.io/badge/Vitest-tests%20first-6E9F18?logo=vitest&logoColor=white">
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-Postgres%20%2B%20Edge-3FCF8E?logo=supabase&logoColor=white">
  <img alt="Architecture" src="https://img.shields.io/badge/architecture-hexagonal-82A06E">
  <img alt="Status" src="https://img.shields.io/badge/status-design%20phase-D48B74">
</p>

# Luzli: a schedule that adapts to you

> Case study of a student planning app I'm building with a team of four.
> The product code is in a private repository; this page shows the problem, the thinking and my part in it.

**My role:** co-founder & tech lead: architecture, domain logic, LLM integration and server.

## At a glance

| | |
|---|---|
| 🎯 **Core** | Focus is the product, planning is the engine |
| 🧭 **Design journey** | 3 designs explored, 2 rejected with documented reasons, 1 chosen |
| 🧠 **What it learns** | *Time* and *effort* per student, separately. Difficulty isn't time. |
| 💸 **LLM cost** | About 15 calls a semester instead of hundreds: rules first, LLM last |
| 🎯 **Deadline buffer** | From the student's own uncertainty, never a fixed "+30%" |
| 🔒 **Privacy** | The model has no memory; redact before, validate after; RLS everywhere |
| 🧪 **Process** | Decision records before code, tests before implementation |

<p align="center">
  <a href="https://dvorir.github.io/luzli-showcase/"><img src="assets/hero.jpg" alt="The interactive case-study site" width="720"></a>
  <br><sub>The interactive case study: design journey, decision records and a playground you can try.</sub>
</p>

## The problem

Students juggle deadlines across several courses, often alongside a job, and rest and personal life are the first things to go. Most planning tools are lists. They record tasks but don't help decide what to do *now*. They don't protect time for life outside study, and they don't adapt to the person using them.

## What Luzli does

- **Balances study and life.** Time for friends and rest is protected in the schedule, not squeezed in at the end.
- **Effortless capture.** One free-text sentence ("statistics assignment by Thursday") becomes a structured task through an LLM. If parsing fails, the text is saved as written.
- **Moodle sync.** Assignments and deadlines are imported automatically from the university LMS.
- **Schedules into real free time.** Tasks are placed around lectures and protected time, aiming to finish well before the deadline.
- **A calm "Now" view.** At most five tasks at a time.
- **Learns the user.** Peak hours, personal pace and how far ahead they like to finish are learned from behavior and one-tap feedback. Feedback comes in a supportive, advisor-like tone.
- **Built around difficulties, not diagnoses.** The app asks what's hard (starting, estimating time, remembering, focusing), never about ADHD.

## Finding the core: why a student would use Luzli

Before designing more features, I stepped back and asked a *Jobs To Be Done* question: what job does a student hire Luzli to do, and what does it replace?

- **The struggling moment.** Nobody looks for a planner on a calm day. The moment comes mid-semester, when a student has fallen far behind and doesn't know what to do first or how to close the gap.
- **What they hire today.** Often it's a friend who says firmly: "Start with *this* one, now." That friend decides, picks one thing, gives permission to ignore the rest for a moment, and says *now*.
- **What Luzli replaces.** To-do lists, and productivity apps that don't see the student's constraints. A list knows *what* to do. Luzli also knows *when*, *how much*, and whether it fits at all.
- **The job, in one sentence.** "When everything piles up and I don't know where to start, I want to know what to do right now, and that it's enough, so I can feel calm and in control of the semester."

**What this changed**

- **Focus is the product, planning is the engine.** The student sees one task and *why* it was chosen. Behind it, a scheduler that learns their time, effort and constraints makes that choice right. Every new feature is tested against one question: does it help them know where to start, now?
- **Time optimization, not time management.** The student gets a plan; they don't have to build one. Rest is part of the optimization, not what's left over.
- **The first experience is a rescue plan, not a setup form.** Import from Moodle, show what is truly urgent, what can be done in a minimal version and what can wait, then a first 15-minute step.
- **The real retention risk is success.** A student who hired Luzli to catch up may leave once they have. So the product has to move deliberately from "rescue" to "this won't happen again".

### How the thinking changed: defining "balance"

Balance is easy to promise and hard to define. It took four rounds:

1. *Balance in hours* ("at least 10 hours of rest a week"). Rejected: a fixed number creates guilt when you miss it.
2. *Compare each week to the student's "normal" week.* Rejected: exam weeks, double shifts and holidays look nothing alike. There is no norm.
3. *Compare what happened to that week's plan.* Rejected: it grades the person, which breaks a core product rule: *we promise a realistic plan, not that you'll keep it.*
4. **Final: balance is a property of the plan, not a score of the person.** It is checked before the week starts: protected time stays out, effort is spread, daily capacity follows the optional morning energy check-in. If no balanced week is possible, Luzli warns early and offers options. Feedback is positive and specific about what worked, even partly. When something didn't work, there is no score, only an offer to adjust the plan. What actually happened feeds the learning, never a judgment.

### How the thinking changed: learning without surveillance

Students do their work on a tablet or laptop, outside the app. How can Luzli learn their pace without watching them?

1. *Ask after every task* ("how long did it take?"). Rejected: nobody answers after day two, and day 30 is the number that matters.
2. *Track activity on the device.* Rejected outright: it's surveillance.
3. **Final: learn from actions the student takes for themselves**, such as "done", "move to tomorrow" and opening a reminder, plus **a question only when it's worth it**: early in a new task family, when uncertainty is high, at most once a day, always skippable. As the ranges narrow, the questions fade away. When data is missing, Luzli widens its uncertainty range instead of guessing.

### Exceptional time

Students get sick, pick up extra shifts, or just have a hard afternoon. One mechanism covers both the planned and the unexpected: the student marks a time range (a few hours, a day or longer), in advance or in the moment, with no reason asked. "A bit hard" makes the plan lighter and still counts toward learning. "Exceptional" clears the range and is left out of learning, so one bad week doesn't teach Luzli that the student got slower. Tasks inside the range move only after the student approves a single prepared suggestion.

### Deciding what goes in the "Now" view

The "Now" view shows at most five things, so the ordering rule is the product. My starting point: it's easier to continue something already started, unless something else is pressing. The work was defining "pressing" without a magic number.

- **Pressing = slack, not days.** Slack is the free time left before the deadline minus the time the task still needs, taken from the upper end of the learned range. "Three days left" means nothing; "two free hours for four hours of work" does.
- **Slack is checked jointly.** Three tasks due tonight can each fit alone and still not fit together, so everything due by the same time is checked as a group.
- **Two questions, in order.** First, anything whose slack is running out gets in without debate. Then the rest are weighed by continuity (already started), closure (a step that can be finished today) and energy fit. The weights start as defaults and are learned from what the student picks and swaps.
- **Negative slack is not an ordering problem.** No red pile. Luzli says it looks tight and offers two or three real moves: ask for an extension, submit partially, free a desired (not protected) block.
- **Margins that match the student.** I rejected a shared daily buffer. Each task gets a margin sized by how predictable that task family has been *for this student*; a new family gets a wide one. Overruns never interrupt work: the plan is quietly redone at the next natural stop.

### Exam period: planning for work with no finish line

An assignment is done when it's submitted. Studying for an exam never is: material is forgotten, topics need revisiting, and several exams compete for the same days. So exam planning is its own mode.

- **Each period has its own constraint profile.** In exams the whole week changes: no lectures, fewer shifts, less social time. Luzli prepares one proposal with every change, approved in one tap or edited item by item. Sleep and meals stay protected in every period.
- **Rules decide *when*, the LLM decides *what*.** Rules reserve study blocks from hours learned per course, spread backward from the exam, with heavy topics in peak hours and several exams interleaved. The LLM splits the syllabus into topics once per course, and the result is cached.
- **One topic per block.** The real struggle (my own, too) is not finding time but scattering inside it. Each block names one topic and a length.
- **Spaced review** revisits each topic two or three times with growing gaps. No readiness percentage and no "you're not ready": only what was done and what's next.

### How I work through a design

- **Ask before proposing.** Start from the team's own idea, then compare options with a critique of each, then decide.
- **A pre-mortem for every proposal.** I assume every prompt will tire students, so each idea has to answer three questions: what does it cost them (taps, attention), what happens if they ignore it (it must keep working, just less precisely), and how will we test it with real students.
- **Assumptions are not facts.** Insights like the struggling moment start from our own experience as students. They are being checked in student interviews and a survey before they harden into code.

## Architecture

A layered (hexagonal) TypeScript monorepo. Dependencies point inward only.

```mermaid
flowchart LR
  web[apps/web<br/>UI] --> app[application<br/>use cases]
  web -. composition root .-> infra[infra-client<br/>adapters]
  app --> core[core<br/>pure logic]
  app --> contracts[contracts<br/>schemas + ports]
  core --> contracts
  infra --> contracts
  server[Supabase<br/>Edge Functions] -. bundles .-> core
```

| Layer | Responsibility |
|---|---|
| `contracts` | Zod schemas, entities, policies and ports. The single source of truth shared by design and logic. |
| `core` | Pure functions: onboarding, scheduling, learning, Moodle import. No I/O and no clock. Each function ships with its tests (in progress). |
| `application` | Use cases that connect core logic to ports. |
| `infra-client` | Adapters: offline storage, sync, HTTP. |
| `apps/web` | User interface. |
| Supabase | Postgres, Auth, Edge Functions (LLM gateway, Moodle sync), scheduled jobs. |

### Key design decisions

- **Contracts first.** One set of Zod schemas generates the TypeScript types, validates data at runtime, and produces the JSON Schema sent to the LLM. The same schema then validates the model's answer. Designer and developer agree on the contract, then work in parallel against shared mock data.
- **A pure, deterministic core.** No `Date.now()`, network or storage. Time is injected, so every rule is testable. Time zones and DST use the built-in `Intl` API. The core can be bundled into a Deno Edge Function unchanged.
- **Product rules enforced in code.** Limits such as "at most 3 reminders a day" and "never overwrite a value the user set" are encoded in schemas and tests, not left to convention.
- **Learning that respects the user.** Every profile value remembers its source (`onboarding`, `learned` or `user`). Learning may adjust its own guesses, but never overrides a user's choice without asking. Every change can be seen and undone.
- **Offline-first, never lose data.** Writes go to IndexedDB together with an outbox entry, then sync with idempotent operations. A failed sync is shown clearly and existing data is kept.
- **Explicit conflict rules for Moodle.** A deadline moved earlier wins, with an alert and a re-planned schedule. One moved later keeps the user's date and shows a badge. A removed assignment is marked, never deleted.
- **Secrets stay server-side.** The LLM key lives only in an Edge Function gateway. The Moodle calendar token is encrypted at rest and protected against SSRF.
- **Guest first.** Users start with an anonymous session and attach an email later, on the same identity.

## Designing how Luzli learns

The hardest question was how to predict how long a task will take, and how hard it will be, *for this student*. I iterated through several designs before settling on a simple one.

**Where it started and why it changed**

1. *Fixed task categories* (reading, writing, coding…). These were too rigid. Real assignments mix several kinds of work.
2. *Several dimensions per task.* This was flexible, but had too many definitions and needed an LLM call for every task.
3. **Final: learn from the student's own history.** Most assignments recur ("Exercise 4" looks like "Exercise 3"). So each task belongs to a *family* inside a course, and Luzli predicts from how that family went for this student before.

**Key ideas in the final design**

- **Time and effort are learned separately.** A long probability exercise can be light; a short data-structures proof can be exhausting. Time decides *how much* to reserve. Effort decides *when and how*: peak hours, shorter sessions, and never two heavy tasks on one day.
- **Fallback levels for cold start.** Family → work type → course → everything → neutral default, blended gradually as data grows.
- **Ranges, not single numbers.** The buffer before a deadline comes from the uncertainty in the student's own history, not from a fixed "+30%".
- **Trend only when it is real.** If assignments get harder through a course, the trend is used. If the pattern is noisy, Luzli falls back to the median and a wide range instead of overfitting a handful of points.
- **Rules first, LLM last.** Families come from title clean-up and simple rules. The LLM classifies only a family it has never seen, once per family. That is roughly 0–15 calls a semester instead of hundreds, so predictions are instant, cheap, work offline and are easy to explain ("4 hours, because Exercise 3 took you 4").

## Privacy by design for the LLM

- **The model has no memory of its own.** What Luzli remembers is a small set of structured items in our database, from an allowed list of categories. The student can see, edit and delete each one. Health, diagnosis and family details are never stored.
- **Use, don't keep.** A free-text brain dump can be used in full to help *right now*, but only structured results are saved.
- **Redact before, check after.** Personal details are replaced with placeholders before a call and restored after it. The model's reply is validated against a schema and checked for identifiers and shaming language before the student sees it.
- **Row-level security, server-only secrets, export and delete.** These are part of the architecture, not added later.

## A taste of the code

A profile value that remembers where it came from, so learning knows what it may change:

```ts
export const ValueSource = z.enum(['onboarding', 'learned', 'user']);

export const setting = <T extends z.ZodType>(value: T) =>
  z.object({
    value,
    source: ValueSource,
    updatedAt: IsoDateTime,
  });

// e.g. focusMinutes: setting(z.number().int().min(10).max(120))
```

A product rule ("the user sets 0–3 reminders a day, never more") enforced by the schema and pinned by tests:

```ts
export const MAX_REMINDERS_PER_DAY = 3;

export const ReminderSettings = z.object({
  maxPerDay: z.number().int().min(0).max(MAX_REMINDERS_PER_DAY),
  quietHoursStart: HourOfDay,
  quietHoursEnd: HourOfDay,
});

describe('reminders stay under user control', () => {
  it('lets the user turn reminders off', () => {
    expect(() => ReminderSettings.parse({ ...DEFAULT_REMINDER_SETTINGS, maxPerDay: 0 })).not.toThrow();
  });
  it('rejects more than 3 per day', () => {
    expect(() => ReminderSettings.parse({ ...DEFAULT_REMINDER_SETTINGS, maxPerDay: 4 })).toThrow();
  });
});
```

## Tech stack

TypeScript (strict) · pnpm workspaces · Zod · Vitest · Supabase (Postgres, Auth, Edge Functions on Deno, pg_cron) · LLM via a server-side gateway

## How the team works

- A team of four: two developers (logic and design) and two on business and research.
- One branch per step and a pull request for every change. I own the architecture and approve contract changes; the designer is notified of every change automatically (CODEOWNERS).
- Design decisions are written down before code: problem, options, critique, decision.
- Tests are written first for core logic. Lint and tests run before every PR.

## Roadmap

- [x] Monorepo and layer boundaries
- [x] Domain contracts and mock data
- [x] Privacy and LLM agent design
- [x] Learning model design (time, effort, accuracy)
- [x] Product core (Jobs To Be Done), balance and exceptional-time design
- [x] "Now" view ordering and exam-period design
- [ ] Core logic: onboarding profile, work methods, Moodle import, scheduler, learning
- [x] Clickable prototype
- [ ] Testing the prototype with 5 students
- [ ] Server: LLM gateway, Moodle sync
- [ ] Time-budget scheduling: fixed, protected and flexible time
- [ ] Exam-period planning (build)
- [ ] Long-term goals
- [x] End-to-end tests for this site (Playwright), run on every pull request

---

Full source available on request.
