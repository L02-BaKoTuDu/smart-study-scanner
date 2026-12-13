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

Search semantics,
batch scope, Catalog UX and final signing/API33 decisions belong to later owning
PRs; this record does not silently resolve them.

## H-NATIVE — implementation route approved; API34 component verified

The task owner explicitly approved the local Expo Module proposal for PR-04 on
2026-12-13. Exact published wrapper5.0.1 was inspected: its Gradle script refers
to an absent legacy Expo core script, and its Kotlin code creates recognizers
without closing them. These are source findings, not a claimed wrapper benchmark
or successful compilation. The wrapper was not installed or patched.

The approved fallback uses the existing Expo Modules toolchain, a small Kotlin
bridge and pinned bundled Latin `com.google.mlkit:text-recognition:16.0.1`.
It accepts app-private file inputs, processes off the UI thread, returns text and
safe error codes, and closes each recognizer. No cloud/model download, SDK downgrade
or New Architecture disablement. PR-04 must still prove actual builds and API34
offline/native behavior; production activation remains PR-16. This approval does
not substitute for technical verification or independent human code review.

PR-04 subsequently built debug and normal release APKs, passed8/8 real API34
offline component probes and verified normal release startup. Details and limits
are in [native OCR verification](native-ocr-verification.md). Production activation,
real-image quality/API33 checks and independent human review remain separate.
