# Implementation decisions

Recorded 2026-12-13 during the authorized PR-02–10 implementation. These are
explicit task-owner decisions, not claims of student authorship or completed
technical verification. Human PR review and native evidence remain separate.

## H-TEST — approved

The task owner approved the planned debug verification composition:

- Separate `com.smartstudyscanner.mobile.test` package, visible Verification/Fake
  label and separate entry in an isolated build workspace.
- Fake OCR and Noop/Fake telemetry only in test compositions; no real native OCR
  initialization or telemetry traffic in automated/Fake tests.
- Production entry has no transitive test-support/Fake import and no public
  runtime engine toggle. Verification builds cannot be release/submission builds.
- The actual SDK-supported entry/build mechanism and device behavior must still
  be proven in PR-03; approval alone does not pass EMU-002 or Gate D.

## H-DATA — approved

The task owner approved these policies for PR-06–10:

- Documents may have no subject; Uncategorized is a virtual collection.
- Deleting a subject atomically unassigns documents and preserves them.
- A trimmed title contains 1–200 Unicode code points.
- A subject name contains 1–120 Unicode code points after NFC and whitespace
  normalization. Duplicate comparison ignores case and retains accents.
- Browse date uses capturedAt when present, otherwise saved/created time. The
  saved time is retained separately; calendar presentation uses device-local time.

H-NATIVE remains an evidence-based decision at the OCR spike. Search semantics,
batch scope, Catalog UX and final signing/API33 decisions belong to later owning
PRs; this record does not silently resolve them.
