---
name: agent-report
description: Report a coding session to Lawrence's agent system. Use at the end of any work session that changed a coding project's state, and after every merge: updates the project's Notion Project Reports page and posts an Agent Handoffs row with an AGENT REPORT v1 block.
---

# Agent report

Lawrence runs several agents (Claude coordinator, Claude Code on two accounts, DeepSeek, ChatGPT, Duet). They don't message each other; they read two places in Notion. This skill keeps both current so the next agent, and Lawrence, can pick up without asking.

**When:** at the end of a session that changed what a reader of the project cares about (a merge, an opened PR, a launch, a blocker, a decision, an interface change), and once after each merge to `main`. A session with only small commits that change nothing a reader cares about needs no report. Run it once per session, at the end, not after every commit.

**Never:** merge, deploy, send email or post outside Notion as part of this skill. Never write secrets, balances, personal data or private emails into Notion. Never edit or delete another agent's Agent Handoffs row.

All dates are Phoenix time (America/Phoenix, no daylight saving), `YYYY-MM-DD`.

## 1. Gather facts from the repo, not memory

- `git log --oneline -10` on the branch you worked on and on `main`; note the short hash of the commit you are reporting against.
- Open PRs you created or touched, and their state.
- Which tests you ran and their result counts. Say plainly if the full suite was not run.
- Anything you couldn't finish, anything blocked, and decisions Lawrence made in this session.

## 2. Update the project's report page (Notion → Project Reports)

- Projects database: data source `collection://42c26a52-e409-8150-8b82-000b6d7c372f` (parent page "Project Reports", https://app.notion.com/p/42c26a52e409813ea0fef8ea91860059). Find the row whose **Repo** matches this repo, or whose name starts with the project name (e.g. "econcats.com · Design and Build Report", "Light the Far Side · Build Report").
- Follow the instructions at the top of the Project Reports page. In short, edit the page in place, never start a second one:
  1. Top line: `Updated <date> · checked against <repo> at commit <short hash>`.
  2. Summary: at most 4 open items, most urgent first.
  3. Remaining work: tick what is done, add new items with an owner (`Claude:`, `Lawrence:`, `Club:` or a name). Delete items ticked more than a week ago.
  4. Fix anything stale in place. No "corrections" section.
  5. Properties: **Status** (Building / Live / Paused / Handed over), **Last checked** (today), **Commit** (short hash), **Next step** (one line).
- Make the smallest edit (targeted replacements), keep the page's existing sections and style. If the page has a log subpage, move finished items there instead of growing the top.
- If no row exists for this project, create one under the Projects database with the template sections listed on the Project Reports page, and set Repo, Status, Owner = Lawrence.

## 3. Post one Agent Handoffs row

Database: Agent Handoffs, data source `collection://42c26a52-e409-81f3-84cd-000ba0cded60` (https://app.notion.com/p/42c26a52e40981ee8d33e11943210211).

| Property | Value |
|---|---|
| Name | `Result · <Project> · YYYY-MM-DD` (use `Note · …` for an interface change or a status-only ping) |
| Date | today |
| From | `Claude` (any Claude: coordinator, Claude Code on either account). Other models use `Lawrence` and say who they are in the block |
| To | `All agents`, or the session that must act (e.g. `Session A (map)`), or `Lawrence` if only he can act |
| Type | `Result` (work finished or a PR opened), `Note` (interface change, blocker, FYI) |
| Status | `New` |
| Summary | ≤ 8 lines for a human, most important first: what changed, PR link, what Lawrence must do |
| Link | the PR, or the report page |

Page body: the machine block below inside one code block. Keep the format exact; readers parse it.

```
=== AGENT REPORT v1 ===
PROJECT | <project name> | <owner/repo> | <branch> | <short commit>
SESSION | <YYYY-MM-DD> | <agent, e.g. Claude Code (account 2)> | <session-end or merge>
DONE | <what was done, max 15 words> | <PR #, commit, or blank>
OPEN | <what is still to do, max 15 words> | <owner: Claude, Lawrence, Club, a session>
BLOCKED | <what is blocked> | <waiting on whom or what>
DECISION | <what was decided, max 15 words> | <who decided>
INTERFACE | <name of global, function, save field or file> | <old → new>
TESTS | <what ran: area tests or full suite> | <passed/failed counts, or "not run">
LESSON | <a reusable lesson, max 20 words> | <area>
NEXT | <the single most important next step>
=== END ===
```

Rules for the block: one item per line, ` | ` between fields, no line breaks inside a field, leave out line types you have nothing for (except PROJECT, SESSION, TESTS and NEXT, which are always present). Max 10 DONE and 10 OPEN lines. If you change the format, call it v2 and tell Lawrence, so readers are updated at the same time.

Before writing, check Agent Handoffs for an open `Claim` row of yours for this work: you wrote it, so set its Status to `Done` and Reader note "Reported in <Name of result row>".

## 4. Optional, only if you have Google Sheets access

- **Claude Usage Log** (sheet `1DXHuhJvInmh25qA71s1GHM2BtQcJAd6kMerRyTxeDPY`, tab `Log`): append one row: `date` (YYYY-MM-DD), `date_exact` (`yes`), `area` (e.g. ESA, Light the Far Side), `topic` (≤ 8 words), `kind` (`Build`), `surface` (e.g. `Claude Code (account 2)`), `outcome` (≤ 12 words, e.g. "PR #16 opened, self-reviewed").
- **Lessons:** for each LESSON line, append a row to the Ideas sheet (`169Pzx3oENEcTqtRE_XZRtgtCBJd_kEaJi6vs4ENu3dQ`, tab `Untitled`): next `S###` ID, Added `YYYY-MM-DD HH:MM`, the lesson, Kind `Lesson`, Area, Source `<agent> · <project>`, Thread, Status `Seed`. Only if Lawrence stated a new working rule this session, also append a row to the `Rules` tab (ID, Since, Area, Rule, Why, Source, New = `Yes`, Retired blank).
- Read the last rows first (other agents write too), and never delete or reorder rows.
- Without Sheets access, skip this step: the LESSON lines in the block are enough, and the coordinator files them.

## 5. Say what you reported

End your reply to Lawrence with one line: the handoff row's name and the report page link. If any Notion write failed, say which and paste the block into your reply instead, so Lawrence can hand it to the coordinator.
