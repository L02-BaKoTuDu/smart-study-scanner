# External OCR handoff — PR-16 / E-OCR

## Responsibilities and current state

External team member: real engine/native adapters/dependencies/models, compatibility
and recognition accuracy benchmarking. App agent/team: existing contracts, manual
DI, Placeholder normal binding, Fake tests, durable claims/lifecycle/retry/recovery,
FTS/Search/UI, safe telemetry and functional integration verification. Independent
app development never waits for engine delivery. This agent must not install ML Kit,
implement native OCR adapters, select models or benchmark recognition accuracy.

PR-03 OcrEngine/Fake/ProcessOcr already exist. PR-04 native spike/module/factory/
evidence is preserved historical work, not activated by normal bootstrap. Do not
activate, extend, remove or re-benchmark it as independent app work. The external
owner may review it; this handoff chooses no model or implementation vehicle.
M1 supplies PlaceholderOcrEngine without rewriting existing contracts. Normal
createOcrModule in src/features/ocr/module.ts binds it explicitly; the frozen
legacy createNativeOcrModule is isolated in src/features/ocr/native-module.ts
for existing verification probes. No normal bootstrap imports that factory.

## Existing interface — preserve compatibility

Source in implementation checkout: src/features/ocr/domain/OcrEngine.ts,
src/core/contracts/images.ts, Library public OcrWorkPort.

~~~ts
type OcrEngineError = {
  readonly code: 'Unavailable' | 'UnsupportedInput' | 'RecognitionFailed';
};
type OcrControl = { isCancelled(): boolean };
interface OcrEngine {
  readonly descriptor: { readonly id: string; readonly version?: string };
  recognize(
    input: { readonly image: StoredImageRef; readonly script: 'latin' },
    control: OcrControl,
  ): Promise<Result<{ readonly text: string }, OcrEngineError>>;
}
~~~

StoredImageRef is an app-owned immutable kind/key/dimensions/MIME reference, not
an arbitrary public URI. JPEG/PNG/orientation/resource bounds follow existing image/
storage contracts. Required script/format/budget/interface changes must be explicit
and reviewed; do not bend Domain to wrapper-specific APIs.

External factory runs only at composition and returns engine plus explicit,
idempotent disposal where needed. Inject private image reader/lease and necessary
ports; no global singleton, deep Library Data import or React/Expo/Sentry in Domain.
Resolve only approved private images, release leases/resources on every success/
error/cancel/dispose path, honor cancellation and avoid blocking the UI thread.

Only real recognized text is success; real empty text means no_text. Return safe
codes without paths/OCR/native causes. ProcessOcr interprets outcomes and guarded
work persistence. Engine never writes DB/FTS, schedules/retries jobs, navigates,
emits telemetry or chooses document/attempt identity. Late results cannot bypass
attempt/image revision/deletion guards. No cloud upload/fallback or model-download
dependency is introduced here; first-offline real operation remains mandatory.

## Placeholder / Fake app contract

- Placeholder always returns err({code:'Unavailable'}), never ok({text:''}),
  sample text, completed/no_text or a fake-success fallback. No native factory/model,
  Google/network/account prerequisite. Preserve saved images and metadata retrieval.
- Normal composition binds Placeholder explicitly until accepted external delivery.
  Worker persists failed/Unavailable honestly; no automatic busy retry loop.
- Fake is controlled per call for text/empty/failure/throw/delay/cancel/retry/restart,
  only in test-support and labelled isolated .test composition. No normal transitive
  import, public engine toggle or real telemetry client in that graph.
- Current application telemetry Engine enum is mlkit_latin | fake. M2 adds strict
  bounded placeholder classification to schema/validator/tests and documents it
  alongside monitoring. Never misclassify it as native or Fake. Retain all nine
  event names, safe Unavailable mapping, durations/dedup and fail-closed gates;
  exclude placeholder/Fake/pre-integration data from production recognition metrics.

## External delivery / joint acceptance packet

External owner supplies reviewable LOCAL commit/factory, exact dependencies/licenses/
build/ABI/API manifest, contract tests and real text/empty/safe-error/cancel/dispose/
repeat-call evidence. No remote Git operation is needed by this workflow. Supply
first-offline real recognition/resource limits and declared >=30-image ordinary-text
evaluation: English/Vietnamese and complex-category limits separately, corpus,
methodology, metrics/results and target disposition. App agent does not run that
accuracy benchmark or select a model.

Joint/app acceptance reuses the same lifecycle/Save/Search tests: real first-offline
capture/import → Save → guarded current text/FTS → Search → same image, retry/
recovery/deletion races and privacy. Changed source/native/engine/signing invalidates
affected evidence. M7 consumes the accepted external factory through DI and verifies
native functional paths and exact production APK on API34/API33. Late/incompatible
delivery never transfers native implementation ownership silently to this agent.

The legacy telemetry label mlkit_latin does not select the external implementation.
Agree a fixed descriptor/version and bounded application classification at handoff;
if the supplied engine differs, amend the strict schema/tests explicitly rather
than mislabel it or transmit arbitrary descriptor text. Native/model choice and
its benchmark remain the external owner's responsibility.

## Original PR-16 criteria — external/joint, pending

Original wording is retained below, not an instruction to implement a bundled model
here. External owner supplies engine/quality evidence; M7 owns DI/full-flow/telemetry/
final acceptance. PR-04 component evidence does not close these criteria. Ownership
changed by user instruction; original production acceptance has not been waived.

### PR-16 acceptance criteria

- [ ] AC-16.1: Normal app binds only the production bundled engine and same business workflow/tests remain valid.
- [ ] AC-16.2: Fresh offline API34 recognition persists real text and retrieves the matching image through local Search.
- [ ] AC-16.3: Accuracy/resource evaluation is measured with declared fixtures/metrics and limitations; no perfect-recognition claim.
- [ ] AC-16.4: Production telemetry classifies the real engine correctly, Fake traffic cannot transmit, and OCR completion/no-text rates remain separate from recognition accuracy.


## Release boundary

A Placeholder APK is PRE-INTEGRATION even if signed, offline and otherwise feature
complete. It cannot satisfy AC-16, real-OCR portions of AC-18/19/20/21 or Gate E/F/G.
Keep them Pending/Blocked with owners. M1–M6 may integrate their own passed scopes;
M7/final distribution waits for real engine and all final mandatory evidence.
