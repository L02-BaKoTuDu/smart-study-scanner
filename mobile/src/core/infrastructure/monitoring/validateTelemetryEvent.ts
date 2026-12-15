import type { TelemetryEvent } from '../../contracts/telemetry';

type Scalar = string | number;
type Rule = (value: unknown) => value is Scalar;
const oneOf = (...values: string[]): Rule => (value): value is string => typeof value === 'string' && values.includes(value);
const number = (minimum: number, maximum: number, integer = false): Rule => (value): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= minimum && value <= maximum && (!integer || Number.isInteger(value));
const duration = number(0,86_400_000), count = number(0,2_147_483_647,true);
const saveError = oneOf('storage_full','storage_unavailable','database_unavailable','image_unreadable','write_conflict','unexpected');
const ocrError = oneOf('engine_unavailable','unsupported_image','image_unreadable','recognition_failed','unexpected');
const catalogError = oneOf('storage_full','storage_unavailable','database_unavailable','write_conflict','unexpected');
const engine = oneOf('mlkit_latin','placeholder','fake');
const rules: Record<TelemetryEvent['name'],Record<string,Rule>> = {
  'document.saved': { source:oneOf('camera','gallery') },
  'document.save_failed': { error_code:saveError },
  'ocr.started': { engine },
  'ocr.completed': { engine,duration_ms:duration,outcome:oneOf('recognized','no_text') },
  'ocr.failed': { engine,duration_ms:duration,error_code:ocrError },
  'ocr.retried': {},
  'search.performed': { duration_ms:duration,result_count:count,scope:oneOf('global','subject') },
  'catalog.import_completed': { imported_count:number(1,2_147_483_647,true) },
  'catalog.import_failed': { error_code:catalogError },
};
function plain(value: unknown): value is Record<string,unknown> {
  return !!value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype;
}
export type ValidatedEvent = { readonly name: TelemetryEvent['name']; readonly attributes: Readonly<Record<string,Scalar>>; readonly severity: 'info' | 'warn' };
/** Reject, then reconstruct. No private input object is forwarded to the SDK. */
export function validateTelemetryEvent(value: unknown, allowFake = false): ValidatedEvent | null {
  try {
    if (!plain(value)) return null;
    const nameProperty=Object.getOwnPropertyDescriptor(value,'name');
    if (!nameProperty || !('value' in nameProperty) || typeof nameProperty.value!=='string' || !Object.hasOwn(rules,nameProperty.value)) return null;
    const name=nameProperty.value as TelemetryEvent['name'], schema=rules[name];
    const expectedKeys=name==='ocr.retried' ? ['name'] : ['name','attributes'];
    if (Reflect.ownKeys(value).length!==expectedKeys.length || !expectedKeys.every((key) => Object.hasOwn(value,key))) return null;
    const attributeProperty=Object.getOwnPropertyDescriptor(value,'attributes');
    if (name!=='ocr.retried' && (!attributeProperty || !('value' in attributeProperty))) return null;
    const input=name==='ocr.retried' ? {} : attributeProperty?.value;
    if (!plain(input) || Reflect.ownKeys(input).length!==Object.keys(schema).length) return null;
    const attributes: Record<string,Scalar>={};
    for (const [key,rule] of Object.entries(schema)) {
      const descriptor=Object.getOwnPropertyDescriptor(input,key);
      if (!descriptor || !('value' in descriptor) || !rule(descriptor.value)) return null;
      if (key==='engine' && descriptor.value==='fake' && !allowFake) return null;
      attributes[key]=descriptor.value;
    }
    return Object.freeze({ name,attributes:Object.freeze(attributes),severity:name.endsWith('_failed') || name==='ocr.failed' ? 'warn' : 'info' });
  } catch { return null; }
}
