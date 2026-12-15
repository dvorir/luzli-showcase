# Luzli — a schedule that adapts to you

> Case study of a student planning app I'm building with a team of four.
> The product code is in a private repository; this page shows the problem, the architecture and my part in it.

**My role:** logic, LLM integration and server (architecture, domain model, scheduling and learning logic).
**Status:** in development. Contracts and architecture are in place; core logic is next.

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
- One branch per step and a pull request for every change. Changes to the shared contracts need approval from both developers (CODEOWNERS).
- Tests are written first for core logic. Lint and tests run before every PR.

## Roadmap

- [x] Monorepo and layer boundaries
- [x] Domain contracts and mock data
- [ ] Core logic: onboarding profile, work methods, Moodle import, scheduler, learning
- [ ] Clickable prototype and user testing
- [ ] Server: LLM gateway, Moodle sync
- [ ] Exam-period planning and long-term goals

---

Full source available on request.
