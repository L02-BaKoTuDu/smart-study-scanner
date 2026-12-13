import { subjectName } from '../../src/features/library/domain/subjects';
test('subject identity normalizes NFC, whitespace and case while retaining accents',() => {
  expect(subjectName('  Toa\u0301n\t \nHỌC  ')).toEqual({ ok:true,value:{ displayName:'Toán HỌC',normalizedName:'toán học' } });
  expect(subjectName('Toan')).not.toEqual(subjectName('Toán'));
});
test.each(['',' \n\t','a\0b','x'.repeat(121)])('rejects invalid subject names %p',name => expect(subjectName(name)).toMatchObject({ ok:false,error:{ code:'Validation',field:'subject' } }));
test('Unicode codepoint limit accepts 120 astral letters without splitting surrogate pairs',() => {
  expect(subjectName('𐐀'.repeat(120))).toMatchObject({ ok:true });
  expect(subjectName('𐐀'.repeat(121))).toMatchObject({ ok:false });
});
