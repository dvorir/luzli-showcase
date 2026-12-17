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
| `core` | Pure functions: onboarding, scheduling, learning, Moodle import. No I/O and no clock. Fully unit-tested. |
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
- [ ] Core logic: onboarding profile, work methods, Moodle import, scheduler, learning
- [ ] Clickable prototype and user testing
- [ ] Server: LLM gateway, Moodle sync
- [ ] Time-budget scheduling: fixed, protected and flexible time
- [ ] Exam-period planning and long-term goals

---

Full source available on request.
