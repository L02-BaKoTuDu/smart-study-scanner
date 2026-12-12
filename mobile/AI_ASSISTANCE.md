# AI Assistance — Android CI

This statement covers `mobile/setup-android-ci` only. Tool: **OpenAI Codex**.
Actual involvement: **L3 — Predominantly AI-Generated Work** for this initial CI
implementation. No independent student implementation, review, or verification
has been observed or is claimed; responsible student reviewers are not yet known.

| File | AI contribution | Student contribution / review |
| --- | --- | --- |
| `.github/workflows/android-ci.yml` | Generated triggers, environment/tool setup, dependency checks/caches, quality gates, native release build, APK inspection, cleanup, and outcome-based summary. | Pending independent review and a real hosted run after prerequisites are available. |
| `mobile/README.md` | Added the CI section, local reproduction instructions, security/cost behavior, verified limitations, and prerequisite explanation. | Pending independent review of commands and actual build evidence. |
| `mobile/AI_ASSISTANCE.md` | Created this accurate CI-specific disclosure because no such file exists on the default branch. | Maintainers must retain/combine it with the initialization disclosure when that prerequisite is merged. |

The user supplied the requirements and confirmed the remote repository. These
inputs do not establish student authorship or independent review of generated CI.

## Actual verification

- Inspected repository README/instructions, existing backend workflow, Git refs,
  and the Expo/Sentry initialization on its separate branch before changing files.
- Confirmed via public GitHub API that default branch `main` still matches
  `714f3385cbd50303ff1d7e0430a8a0bab66e5c51`. Created the CI branch from that base;
  did not merge or copy application initialization into this PR.
- Inspected the cached Expo SDK 58.0.26 native template: Gradle Wrapper 9.4.1,
  release JS bundling, and existing debug signing for release verification.
- Consulted official GitHub Actions, runner-image, Gradle, Expo/Sentry documentation
  and npm metadata for action/tool versions. Action references use release commit
  SHAs; no CI execution success is inferred from documentation.
- Passed YAML parsing, workflow structure/security assertions, Bash syntax checks
  for all 14 run blocks, and embedded Python/JavaScript syntax checks.
- Executed the actual cleanup script against isolated local fixtures: missing
  output handled, temporary outputs removed, source/cache files preserved, tracked
  files protected. No project source was used as a deletion fixture.
- Executed the actual summary script against three outcome fixtures, verifying
  Passed/Failed/Skipped/Not configured labels and separate cleanup/build failures.
- Exercised the actual APK Bash verifier with mocked SDK tools and a fixture ZIP:
  accepted minimum API 24 and the API 33 boundary; rejected API 34, invalid signing,
  and empty output. Also checked the lockfile-diff guard after native preparation.
  This does not verify a real Android APK, SDK tools, installation, or runtime.
- Ran the real prerequisite check against this branch. It fails because the
  base lacks `mobile/package.json`; no lockfile or installed Expo application is
  available. No native build was possible.
- `actionlint` and `shellcheck` are not installed; no full actionlint validation
  or successful GitHub Actions run is claimed. Git fetch failed due to blocked
  terminal access to GitHub.

## Pending student and maintainer work

Complete the Expo/Sentry prerequisite and real npm lockfile on the base branch;
then refresh this branch, resolve any README/disclosure conflicts, review the
workflow, and run it on GitHub. Investigate actual dependency/Doctor/native build
failures, confirm signing and metadata from a real APK, and inspect cleanup and
summary logs. API 33 device runtime testing remains separate and is not introduced
by this task.

Students must explain the technical choices and record only work they actually
perform, with responsible members and real evidence. Do not relabel this initial
L3 change as student-authored or substantially student-modified without such work.
Keep initialization and CI disclosures in the final report as applicable. No
student contributions, successful builds, CI runs, or runtime results are invented.
