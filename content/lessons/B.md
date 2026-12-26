# Choose effort and automation

<!-- sources commands agplan cheat costs -->

Choose the level of reasoning and the number of agents according to ambiguity, cost of a mistake and how easily you can verify the result.

|Task|Starting approach|Escalate when…|
| --- | --- | --- |
|Locate a label or change text|Use direct search and one focused instruction. Try a faster model option if available.|Multiple packages own the string, or the change affects translated or accessible names.|
|Fix a reproducible UI bug|One agent, a failing case and a narrow patch.|The symptom depends on timing, focus or a shared component contract.|
|Redesign a data boundary|Use a planning turn and deeper reasoning. Require explicit invariants and counterexamples.|The plan involves existing users, destructive schema changes or multiple writers. Bring in a human reviewer.|
|Review many independent callers|Split a read-only review by domain, then consolidate only supported findings.|Outputs contradict each other or the same files are repeatedly investigated.|

## Controls to explore

Claude Code offers `/model` and `/effort` where supported. Antigravity exposes a model selector and planning workflows. Options and quota pools vary by account and release. Compare two settings on the same task before assuming the more expensive one saves time.

## Know which commands can make changes

In Claude Code, `/diff` is for inspection. `/simplify` can run parallel reviews and apply edits. `/verify` may build, run and exercise the app, and can record a verification recipe. In Antigravity, `/learn` proposes durable customizations, while a planning session produces an artifact to review.

> [!TIP] A final habit
> Before running an unfamiliar slash command, find out whether it reads files, writes them, runs a program or changes an external service. Pick a test whose outcome you can independently verify.
