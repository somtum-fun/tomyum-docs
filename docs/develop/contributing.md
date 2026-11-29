# Contributing and code style

TomYum-OSS is MIT licensed. Issues and pull requests are welcome on
[GitHub](https://github.com/somtum-fun/TomYum-OSS).

Everyone taking part (issues, pull requests, discussions) follows our
[Code of Conduct](https://github.com/somtum-fun/TomYum-OSS/blob/main/CODE_OF_CONDUCT.md), the
Contributor Covenant 2.1. Report problems to [mind@somtum.fun](mailto:mind@somtum.fun).

::: warning Security problems
Please don't report a security problem in a public issue. Email
[mind@somtum.fun](mailto:mind@somtum.fun) instead: what it is, how to reproduce it, and the version
you tested. We'll reply within a few days and credit you in the fix unless you'd rather not be named.
The full policy is in [SECURITY.md](https://github.com/somtum-fun/TomYum-OSS/blob/main/SECURITY.md).
:::

## Before you open a pull request

```bash
dotnet build TomYum.sln -c Release    # must finish with 0 warnings: warnings are errors
dotnet test TomYum.sln
```

CI runs the same build and the tests, with MySQL and Redis for the database tests. To run those
locally, see [Try it locally](/guide/local-testing#running-tomyum-s-tests). Never point the tests at a
real server's database.

- **One change per pull request**, with tests for what it changes. A bug fix comes with a test that
  failed before it.
- **Database changes** go in an EF Core migration (`src/TomYum.Persistence/Migrations`); TomYum applies
  them at start-up. Tables that belong to the website are changed in the osu-web fork, not here.
- **New settings** get a default that works, an entry in `config/tomyum.yaml.example` or the env
  examples in `deploy/production`, and a line in the [configuration reference](/reference/configuration).
- **No server's own names** (domains, emails, branding) in code or defaults: everything comes from
  configuration. Server-specific behaviour belongs in a [plugin](/operations/plugins).
- **Security problems:** don't open a public issue; contact the maintainers privately first.

## AI and LLM tools

AI tools are fine to use. **Low-effort, unchecked output is not.** You are the author of everything you submit, and
**you are responsible for it**, whoever or whatever typed it.

### 1. Code: allowed, with a human in charge

You may use AI or LLM tools to help write code, as long as **you** do the work that matters:

- **You read and understand every line** before you submit it, and you can explain any of it when asked. "The AI wrote
  it" is not an answer in a review.
- **You test it properly:** run it, cover the change with tests where the repository has them, and report what you tested
  and how.
- **You keep it reviewable.** No huge generated changes, no "while I was there" rewrites, no thousands of lines of
  boilerplate or generated tests nobody asked for. Big work goes on its own branch, in small steps.
- **Mind the timing.** Large changes don't go in right before a release. A fix is only a fix if it doesn't add new bugs.

A pull request that looks generated and unchecked (it doesn't build, it invents APIs, it doesn't match the codebase, or
the author can't explain it) will be closed without a detailed review.

### 2. Issues and pull requests: written and opened by a person

**Bots and AI agents may not open issues or pull requests on their own.** No automated bug reports, no agent that scans
the code and files issues, no "AI-found" pull requests sent without a person checking them.

A bug report should come from someone who actually hit the bug, with real steps, logs or screenshots. Reports that are
clearly generated (vague, invented details, no way to reproduce) will be closed.

### 3. Writing: fine for help, not as a replacement

Using AI to **fix your English**, or to **draft** something you then check and rewrite in your own words, is fine,
especially if English isn't your first language. Please do!

Long, padded, generic text that says little (in issues, pull request descriptions, comments or docs) will be closed or
asked to be rewritten. Short and specific beats long and polished.

### 4. You are responsible

Using a tool doesn't move the responsibility to the tool. When you submit something, you answer for it:

- **Bugs and breakage.** If your change breaks something, it's yours to help fix, AI-written or not. Stay around for
  review and follow-ups; don't drop a pull request and disappear.
- **Licences and copyright.** AI tools can reproduce code from elsewhere. Only submit code you have the right to submit
  under this repository's licence. If you're not sure where something came from, don't submit it.
- **Secrets and private data.** Never paste tokens, passwords, keys, private server details or other people's data into
  an AI tool, and never commit them.
- **Security.** Don't submit code you don't understand that touches logins, accounts, scores, anti-cheat, payments or
  anything players trust us with. Ask first.
- **Honesty.** Don't present untested work as tested, or someone else's work as your own.

### In short

| | Allowed | Not allowed |
|---|---|---|
| Code | AI-assisted, read, understood and tested by you | Unreviewed, untested, giant or generated-for-its-own-sake |
| Issues and pull requests | Opened by a person who checked them | Opened by a bot or agent on its own |
| Text | Grammar fixes, drafts you rewrite | Padded, generic text nobody edited |
| Responsibility | You answer for every line, its bugs and its licence | "The AI did it" |

Maintainers may close anything that doesn't follow this, and may stop accepting contributions from anyone who keeps
sending it.

## Code style

`.editorconfig` and `Directory.Build.props` hold the rules, and the build enforces them
(`TreatWarningsAsErrors`, .NET analyzers at `Recommended`, `EnforceCodeStyleInBuild`). In short:

- C# `latest`, nullable reference types on, file-scoped namespaces, 4 spaces, LF line endings.
- `var` where the type is obvious; braces on blocks.
- Public members get XML doc comments (`<summary>`, and `<param>` for every parameter).
- A `CancellationToken` parameter comes last.
- Async all the way: no `.Result` or `.Wait()`; `ConfigureAwait(false)` in libraries.
- Match the code around you: its naming, its comment density, how it logs.

### Writing for players

Messages players see (BanchoBot, notifications, errors) are plain and friendly: short sentences, no
jargon, say what to do next. "Your score wasn't submitted: the map changed. Download it again and
retry." rather than "Error 0x3: checksum mismatch".

## Commit messages

One line that says what changed and why, in plain words. Add a body when the why needs more room.
