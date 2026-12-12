# Step 00: Readiness Check Notes

**Recorded:** 2026-12-12  
**Repository:** `F:\FDE-Hackathon\learn-mcp`  
**Branch:** `main`

## Tool versions

| Tool | Verified version |
| --- | --- |
| Node.js | `v24.24.0` |
| npm | `10.9.2` |
| Git | `2.46.0.windows.1` |
| Codex CLI | `0.177.1` |
| Cloudflare CLI (`npx cf`) | `1.1.0` |

`npm.cmd` reports `10.9.2`. The Node installation also contains npm `11.21.3`, but no compatibility problem was demonstrated and npm was not upgraded or uninstalled.

## Repository and Codex setup

- `origin`: `https://github.com/92Bilal26/learn-mcp.git` (learner confirmed this is their personal GitHub account and a genuine fork).
- `upstream`: `https://github.com/panaversity/learn-mcp.git`.
- The learner manually reviewed GitHub Desktop History and found no unauthorized agent-created commits.
- Codex recognized `AGENTS.md`. The learner reports that Codex showed a plan and waited for approval before proceeding.
- Codex CLI `/status`, as reported by the learner: directory `F:\FDE-Hackathon\learn-mcp`; **Workspace (Ask for approval)**; **Full Access disabled**; project **Trusted**.
- Cloudflare, Neon, and Stripe account access has not been verified. No provider authentication was attempted for this readiness check.
- `.codex/rules/default.rules` was reviewed and approved by the learner. `codex execpolicy check` validated the covered command patterns. Automatic loading in the active Codex session was not independently verified.

## The seven checks

| Check | Passed? | What I read |
| --- | --- | --- |
| 1. Git and GitHub | Partial - local fork and manual history review are confirmed; final commit, tag, and push remain for the learner. | No additional book reading reported. |
| 2. The terminal | Yes | No additional reading reported. |
| 3. Reading TypeScript | Yes | No additional reading reported. |
| 4. HTTP, JSON and APIs | Yes | No additional reading reported. |
| 5. SQL basics | Yes | No additional reading reported. |
| 6. Keeping secrets safe | Yes | Inspected `.gitignore`; no additional reading reported. |
| 7. Working with an AI coding agent (Codex adaptation) | Yes — using the bundled server skill as a reference; it was not activated as a native Codex skill. | `AGENTS.md`, this Step 00 README, `docs/quratulain-zero-cost-ai-workflow.md`, and `.claude/skills/build-mcp-server/SKILL.md` as a reference. |

## Exercise results and answers

### 1. Git and GitHub

The learner confirmed the local repository is their personal fork, reviewed GitHub Desktop History, and found no unauthorized agent-created commits. The final `NOTES.md` commit, `step-00-done` tag, and push to `origin` have not been performed; the learner will do them manually in GitHub Desktop.

### 2. The terminal

The learner ran the environment-variable exercise in two independent PowerShell windows, both opened in the repository folder:

- First window: `dev`
- Second window: blank

The learner explained that the variable was set for the first PowerShell process only; the independent process had its own environment and did not inherit that value.

### 3. Reading TypeScript

For `checkStock({ sku: "A-1", quantity: 2.5 }, url)`, the learner answered that validation fails because `.int()` requires a whole number, so the function returns `ok: false` with `sku and a positive whole quantity are required` before making an API request. They explained that `await` waits for the asynchronous fetch response before the code reads its status. For HTTP 404, they correctly identified the result as `ok: false` with `Stock service answered 404`.

### 4. HTTP, JSON and APIs

The learner reported the GitHub API exercise results as `200 OK`, `content-type: application/json; charset=utf-8`, and `default_branch: main`. They identified `404 Not Found` as the expected status for a nonexistent repository.

### 5. SQL basics

The learner predicted one result row: `Karachi Foods | 500`. They explained that the join matches `orders.customer_id` to `customers.id`, the `WHERE` clause excludes the order of 50, and `GROUP BY` with `SUM` combines the 300 and 200 orders. They identified `customers.id` as the primary key and `orders.customer_id` as the foreign key.

### 6. Keeping secrets safe

The learner found `.dev.vars` and `.dev.vars.*` ignored, with `.dev.vars.example` allowed for placeholders. They answered that local `NEON_URL` belongs in `.dev.vars`; the deployed secret command is `cf workers secrets update NEON_URL`, which the learner runs personally so the value stays out of the AI conversation. For a leaked public key, they said to revoke/rotate it first, then remove it from history and verify the old key no longer works. No secret value was entered in these notes.

### 7. Working with an AI coding agent

The learner reports that Codex read the project instructions, planned before acting, and waited for approval. Codex read `build-mcp-server` as a reference, not as a native Codex skill, and identified a remote Streamable HTTP server as suitable because Claude and ChatGPT need to reach a hosted endpoint over the internet. No additional file was modified during that exercise.

The learner reports the active Codex settings as Workspace (Ask for approval), Full Access disabled, and project Trusted. They restarted Codex CLI and checked `/status`. Automatic loading of `.codex/rules/default.rules` remains unverified. Provider account access remains unverified. Check 7 is recorded as passed for the documented Codex workflow adaptation; these limitations remain explicit.

## Remaining manual work

- Check 1 is partial until the learner reviews this diff, commits manually in GitHub Desktop, creates the `step-00-done` tag, and pushes to their fork.
- Personal reflections are based on my own experience and learning, with AI assistance in organizing the wording.
- Automatic project-rule loading and Cloudflare, Neon, and Stripe account access remain unverified.

## Reflection

- **What I learned:**
    step 00 mein diye gaye aksar concepts se main pehle hi familiar tha. Lekin TypeScript mein maine zyada manually kaam nahi kiya tha. Is step mein maine TypeScript ke code ko analyse karna, uski conditions ko samajhna aur function ke output ko predict karna seekha. Iske ilawa Codex ki permissions aur safety rules ko manage karne ke bare mein bhi meri understanding behtar hui.
- **What was hard and how I got past it:**
    Mujhe is step mein koi khaas difficulty nahi hui, kyunke mujhe software development mein taqreeban teen saal ka experience hai aur main pehle bhi kaafi applications bana chuka hun. Is wajah se Git, APIs, databases aur environment variables jaise concepts mere liye naye nahi the. Environment setup mein kuch version aur configuration ke issues aaye, jinhein maine Codex ki madad se resolve kiya.
- **What I will learn next on my own:**
    Main pehle bhi MCP servers bana chuka hun aur meri khwahish thi ke apne MCP servers ko live deploy karun aur commercial level par sell kar sakun. Is bootcamp ke zariye main MCP servers ko professionally develop, secure, deploy aur sell karne ka mukammal process seekhna chahta hun. Cloudflare bhi pehle se mere istemal mein hai, lekin mujhe lagta hai ke is project ke zariye main Cloudflare ki advanced capabilities aur production-level deployment ko mazeed behtar tareeqe se samajh sakunga.
