# Menu builder server

For development only. It is the half of the menu builder page that writes into this project: the page sends it a plan, and it runs that plan with the phase-runner
(`.phase-runner/run.mjs`), like any other unit of work. Nothing here is built into the app.

```powershell
npm run builder
```

It listens on `http://127.0.0.1:8004`. Start the web build too (`npm run web`, which is `http://localhost:8081`). The page asks this server for a token, and every
request after that carries it.

## What a request does

| Request                   | What it does                                                                                                            |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `GET /__builder/token`    | Gives the token of this run of the server. Only to a page that it was told about.                                       |
| `GET /__builder/state`    | The branch, the files that are changed and not committed (not the files of `.phase-runner`), and whether a plan runs.   |
| `POST /__builder/apply-plan` | Checks the plan, writes it in `.phase-runner/plans`, and starts it as a job. Answers `202` with a job id.            |
| `GET /__builder/job/<id>` | The state of a job: running, done or failed, the lines of the runner (colours taken out), the files and the commits.   |

A plan is a dry run first: it writes nothing, and a plan that stops there is never run for real. Then it runs for real, as `node .phase-runner/run.mjs <plan>` does by
hand. The runner writes the tests first and sees them fail, writes the files, runs the four checks of the project, and makes the commits. If a step stops, the runner
puts back the files that it changed. Commits that it made before it stopped are kept.

## What protects it

It writes files and makes commits, so it only does that for the page that it was told about.

- It listens on `127.0.0.1`, so only this computer reaches it.
- A request must carry a `Host` that is this server (`127.0.0.1:<port>` or `localhost:<port>`) and an `Origin` that is on the list. The list is
  `http://localhost:8081` and `http://127.0.0.1:8081`. Add a page with `--origin`, for example `npm run builder -- --origin http://localhost:19006`.
- The token is new every time the server starts. A request without it is refused with `401`.
- The server does not run what it is sent. It checks every step against lists (`validatePlan.mjs`), and builds the step again from the parts that it knows:
  - the files are the screens, the PRD entries and the test of a category, and the generated menu. Pulp and the generated folder are never a category;
  - the commands are the branch check, `npx jest` on `src/modules`, `src/spec`, `src/devtools` or a test of a category, and the check of the progress file;
  - a commit comes after the four checks of the project, and its message starts with `feat`, `fix`, `refactor` or `test`.
- One plan runs at a time. A plan that runs for more than 20 minutes is stopped (`--timeout-seconds`).
- It refuses to run on `main`, and refuses a plan file that is already there with other content.

Anyone who can run a page on an allowed origin, and read the token, can make this server write the files above. Keep it stopped when you do not use it.

## Settings

| Flag                | Default                  | What                                                    |
| ------------------- | ------------------------ | ------------------------------------------------------- |
| `--port`            | `8004`                   | The port. `0` picks a free one.                         |
| `--root`            | the current folder       | The project that it writes into.                        |
| `--runner`          | `.phase-runner/run.mjs`  | The runner that it starts.                              |
| `--origin`          | the two pages of `8081`  | One more page that may use it. It can be given again.   |
| `--timeout-seconds` | `1200`                   | The time after which a runner is stopped.               |

## Limits

- The runner needs a clean working tree, as it does by hand. The state tells the page which files are changed.
- It does not undo a plan that was applied. Revert the commits with git.
- The tests (`builderServer.test.ts`) start this server over a folder of their own in the temporary folder of the computer, and never write into this project.
