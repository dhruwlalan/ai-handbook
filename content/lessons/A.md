# Which files should I commit?

<!-- sources discovery agskills settings ccskills -->

Treat instructions and agent configuration as part of the project’s development environment. Review their diffs with the same care you give a package script.

|Path or pattern|My default|Reason|
| --- | --- | --- |
|`AGENTS.md` and `CLAUDE.md`|Commit|Shared project facts and a small bridge when needed. Avoid duplicating the same prose.|
|`.agents/skills/` and `.claude/skills/`|Commit selected skills|Share useful procedures with their references. Check licenses and review helper scripts.|
|Both hosts’ rules and agents|Commit after review|Keep conventions and specialist roles consistent. Check triggers and capabilities on each host.|
|`.claude/settings.json`, `.agents/hooks.json`|Review first|Shared settings and event handlers can change permissions or execute code on teammates’ machines.|
|`.mcp.json` and `.agents/mcp_config.json`|Review first|Share safe server definitions only when the team needs them. Keep authentication personal.|
|`CLAUDE.local.md` and `.claude/settings.local.json`|Ignore|Local preferences, personal overrides and remembered approvals can differ across machines.|
|`graphify-out/`, local handoffs and transcripts|Usually ignore|Generated data can become stale or expose paths, prompts and private information.|

## Where personal skills live

For Antigravity use `~/.gemini/config/skills/<name>/SKILL.md`. The App and CLI also support `~/.agents/skills/`. For Claude Code use `~/.claude/skills/<name>/SKILL.md`. Here `~` means your home folder. Claude’s older `.claude/commands/<name>.md` still works for slash commands. A skill directory is useful when you also want references or helpers.

> [!TIP] Before staging
> Review git status and the staged diff. Never ignore the entire .agents or .claude directory just to hide one file. Adding a pattern to .gitignore will not remove files already tracked.
