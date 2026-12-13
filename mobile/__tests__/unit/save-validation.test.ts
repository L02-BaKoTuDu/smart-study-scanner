import { validateSave, saveIdentity } from '../../src/features/library/domain/SaveDocument';
import type { SaveInput } from '../../src/features/library/domain/documents';

const valid: SaveInput = { id:'11111111-1111-4111-8111-111111111111', title:'Document', subjectId:null,source:'camera',
  image:{ kind:'draft',key:'22222222-2222-4222-8222-222222222222',width:10,height:10,mimeType:'image/png' } };
test('trimmed Unicode title uses code points and NFC; frozen input cannot drift while awaiting I/O', () => {
  const result=validateSave({ ...valid,title:'  '+ '😀'.repeat(200)+'  ' });
  expect(result.ok).toBe(true);
  const accented=validateSave({ ...valid,title:'  Ba\u0300i  ' });
  expect(accented).toMatchObject({ ok:true,value:{ title:'Bài' } });
  if (!accented.ok) throw new Error('Expected valid input');
  expect(Object.isFrozen(accented.value)).toBe(true); expect(Object.isFrozen(accented.value.image)).toBe(true);
  expect(validateSave({ ...valid,title:'😀'.repeat(201) })).toMatchObject({ ok:false,error:{ field:'title' } });
});
test.each([
  [{ id:'../wrong' },'id'],[{ title:' \n\t ' },'title'],[{ title:'embedded\0null' },'title'],
  [{ subjectId:'bad' },'subject'],[{ image:{ ...valid.image,key:'../outside' } },'image'],
  [{ source:'remote' },'source'],[{ capturedAt:-1 },'capturedAt'],[{ capturedAt:NaN },'capturedAt'],
])('invalid input %p fails before persistence', (change,field) => {
  expect(validateSave({ ...valid,...change } as SaveInput)).toEqual({ ok:false,error:{ code:'Validation',field } });
});
test('identity includes immutable image and every frozen save field, with optional date canonicalized', () => {
  const baseline=saveIdentity(valid);
  expect(saveIdentity({ ...valid,capturedAt:undefined })).toBe(baseline);
  for (const input of [{ ...valid,title:'Changed' },{ ...valid,source:'gallery' as const },{ ...valid,capturedAt:0 },
    { ...valid,image:{ ...valid.image,width:20 } },{ ...valid,subjectId:valid.id }]) expect(saveIdentity(input)).not.toBe(baseline);
});
