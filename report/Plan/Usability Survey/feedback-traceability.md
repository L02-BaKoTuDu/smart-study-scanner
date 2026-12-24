# Feedback synthesis and improvement traceability

Raw source: survey.md, preserved byte-for-byte. Four records UF-01–04 are qualitative feedback, not four known participants. No consent, recruitment record, timestamped task logs, questionnaire responses or satisfaction scores accompany them. Positive themes PF-01 local usefulness, PF-02 compact Capture/Save and PF-03 offline Search are reported perceptions, not measured outcomes. The separate participant protocol is a blank preparation document.

| Feedback → backlog | Proposed priority | Current source/evidence | Status and verification |
|---|---|---|---|
| UF-01 → IMP-01 continuous camera | High | CaptureScreen ends each single-image save; Gallery batch exists separately | Not implemented; no repeat-camera retest. |
| UF-02 → IMP-02 real-time/explicit Search; IMP-03 clear while typing | High | SearchScreen onSubmitEditing=model.apply; clear condition applied.query | Still present; not fixed by v10 Settings tests. Need decision/implementation/retest. |
| UF-03 → IMP-07 cloud sync; IMP-08 Notion/Docs export | Low/future | No auth/sync/export product protocol; Settings switches are fixed false | Deferred; placeholder switches do not count as export. |
| UF-04 → IMP-04 logo | Medium | Brand PNG/Expo adaptive icon; v10 validation | Implemented. Source+automated checks+recorded emulator and owner-reported Redmi; no external-user outcome study. |
| UF-04 → IMP-05 Settings | Medium | SettingsScreen/fourth Router tab; Privacy moved | Implemented; v10 record and tests. |
| UF-04 → IMP-06 user guide | Medium | InstructionsScreen covers capture/batch/OCR/search/local limitations | Implemented; v10 record and tests. |

Additional engineering improvement (not linked to invented survey feedback): audit7 camera >16M unsupported_image → bounded supported picture size → v8 actual physical retest. See SRC-MON-02 and SRC-MOB-03. Keep it separate from usability changes.

Priorities above are proposals from the feedback, not team-approved rankings or statistically derived impact. Recommended next work: resolve high-friction UF01/02; conduct the >=5 external-user study with artifact/device/consent and task outcomes; evaluate implemented branding/help before claiming satisfaction gains. Existing changes do not establish a before/after quantitative improvement.

Evaluation limits: unknown participants, selection bias unknown, no control/baseline/tasks, no numeric denominators, qualitative summaries may not preserve verbatim statements. Do not backfill user identities, completion rates, SUS or causal claims. Privacy-reviewed anonymized raw records should be supplied by the team, with contact/consent details retained privately.
