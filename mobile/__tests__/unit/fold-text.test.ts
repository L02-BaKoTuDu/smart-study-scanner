import {foldWithMap,foldText,originalRange} from '../../src/core/text/foldText';
function reference(value:string){const folded:string[]=[],origin:number[]=[];let index=0;for(const c of value){const chunk=c.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/đ/g,'d');for(const part of chunk){for(let i=0;i<part.length;i++){folded.push(part[i]);origin.push(index);}}index+=c.length;}origin.push(value.length);return {folded:folded.join(''),origin};}
test.each([Array.from({length:128},(_,i)=>String.fromCharCode(i)).join(''),'Điện TỬ đ Đ a\u0301 Σς İ 😀','M6BENCHMARK data 123! '.repeat(600)])('ASCII fast path preserves canonical folding and every UTF16 origin',value=>{
 expect(foldWithMap(value)).toEqual(reference(value));
});
test('ASCII mixed with combining marks retains Vietnamese mapping boundaries',()=>{
 const text='ASCII Đie\u0323n 😀';const result=foldWithMap(text.normalize('NFC'));
 expect(foldText('ĐIỆN')).toBe('dien');expect(originalRange(result.origin,0,5)).toEqual({start:0,end:5});
});
