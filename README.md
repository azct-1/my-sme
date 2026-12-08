# My SME: a proposed Teams agent that answers process questions and keeps the docs current

**My SME** is a proposed AI agent, designed for **Microsoft Copilot Studio** to run inside **Microsoft Teams**. Teammates would ask it how to do something, and it would answer from the team's official work instructions (WIs) and FAQ. When an instruction is wrong or out of date, it would turn feedback into a reviewed document update, so the source docs stay accurate instead of drifting.

> **About this repo.** My SME is a proposal I designed for an internal team, and sharing this write-up is approved. **It hasn't been built yet.** This repo documents the planned design, the workflow and the decisions behind it. **Every document in `samples/` is made up**, including the company and the team. No real work instructions, company content or customer data are included.

**Status:** proposal, not built yet. The plan is to start with one team's work instructions and add more teams later.

## Click through the design

**[Open the clickable prototype](https://azct-1.github.io/my-sme/prototype/)** (design prototype, not a working agent)

**How to use it:** This is a clickable design prototype, not a working agent. Ask one of the sample questions, then click Submit feedback to follow a fix from draft to tracked-changes review.

Every answer is scripted from the made-up documents in `samples/`. The prototype shows the planned rules in action: answers cite their source, feedback is a button and never a prompt, a reviewer approves every change, readers keep seeing the old version until approval, and the FAQ auto-adds a question only after 10 *different* people ask it.

---

## The problem it solves
Process questions land on the same few experts over and over, and the written instructions slowly go stale because nobody owns the fix. My SME would give everyone one place to ask, and give reviewers a controlled path to correct the source document.

## What it would do

### Ask side (anyone on the team)
- Ask a question in plain language in Teams. The agent answers from the team's WIs and FAQ.
- An optional **Submit feedback** button. People are never prompted for feedback, and they can send it without asking a question first.
- When the same question gets the same answer from **10 different people**, it's added to the FAQ automatically.

### Review side (document owners)
- Feedback becomes a **drafted update** to the source WI for a reviewer to approve. The agent doesn't publish anything on its own.
- Edits to the source Word file are made with **Track Changes on**, so reviewers see exactly what changed.
- Each approved update **bumps the WI version number**.
- After final approval, the agent **emails the updated file with its tracked changes** to the person who publishes it, and saves a clean copy with all changes accepted.
- Reviewers can start an update **without any feedback**, and can **replace a file by hand in SharePoint**. The agent always works from the newest version, including one a person replaced manually.
- The FAQ lives only in SharePoint, so FAQ edits are made and accepted directly (no Track Changes or email step).

## How it would work

```mermaid
flowchart LR
    U[Teammate in Teams] -->|asks a question| A[My SME agent<br/>Copilot Studio]
    A -->|searches| K[(SharePoint<br/>WIs + FAQ)]
    K --> A -->|answer| U
    U -.->|optional feedback| A
    A -->|drafts tracked-change edit| R[Reviewer]
    R -->|approves| A
    A -->|version + 1, saves clean copy| K
    A -->|emails file with tracked changes| P[Publisher]
    A -->|same question x10| F[FAQ auto-add]
    F --> K
```

## Design highlights
- **Agentic, not a plain chatbot.** It would answer questions *and* run a multi-step update workflow: draft, review, version, save, notify.
- **A human approves every document change.** The agent drafts; people decide.
- **The source of truth stays in SharePoint.** If someone replaces a file by hand, the agent picks it up instead of overwriting it.
- **Feedback is optional.** Askers are never nagged, which keeps people using it.
- **Built to grow.** One team first, with optional team filters on both sides so more teams can be added without rebuilding.

More detail and the reasoning behind each choice: [`docs/design-notes.md`](docs/design-notes.md). Problems caught while planning, and the issues I expect once it's built: [`docs/debugging-log.md`](docs/debugging-log.md).

## Security and safeguards
- **No change goes out without a person.** The agent only drafts updates; a reviewer approves each one, and a person publishes the final file.
- **Answers come only from the team's documents.** The plan is to require a citation and reply "I couldn't find that in our WIs" when there's no match, instead of guessing (see A2 in the debugging log).
- **It never overwrites people's work.** It always starts from the newest file in SharePoint, including one a person replaced by hand.
- **Readers never see drafts.** The ask side learns a change only after final review.
- **People are counted by account, not name**, so the FAQ auto-add can't be skewed (see A6 in the debugging log).

## Running it
There's no agent to run yet: My SME is a design proposal. The [clickable prototype](https://azct-1.github.io/my-sme/prototype/) shows the planned experience. Once built, the agent would be used from inside Microsoft Teams.

## Planned tech
Microsoft Copilot Studio · Microsoft Teams · SharePoint · Word (Track Changes) · Outlook

## Repo layout
| Path | What's in it |
|---|---|
| `prototype/` | The clickable design prototype (plain HTML, CSS and JavaScript, no data sent anywhere) |
| `docs/design-notes.md` | Each design decision and why it was made |
| `docs/debugging-log.md` | Problems caught while planning, plus anticipated issues with planned fixes and tests |
| `samples/work-instructions/` | Made-up work instructions in the same shape as real ones |
| `samples/faq/` | A made-up FAQ |

## What I'd add next
- Team filters so other teams can use the same agent with their own WIs and FAQ.
- A simple report of the most-asked questions, to show which instructions need the most attention.
