import { HttpCatalogSource, parseCatalog } from '../../src/features/remote-catalog/data/HttpCatalogSource';
const row={id:'111111111111111111111111',name:'Toán',code:'MATH',color:'#abcdef',description:'Sample',slideCount:999};
const raw={success:true,data:[row]};
const reply=(body:unknown,status=200)=>({ok:status===200,status,text:async()=>JSON.stringify(body)}) as Response;
const fetcher=(fn:()=>Promise<Response>)=>jest.fn<ReturnType<typeof fetch>,Parameters<typeof fetch>>(fn);

test('maps reviewed array DTO without carrying server counts or IDs into local fields',()=>{
  expect(parseCatalog(raw)).toEqual([{externalId:row.id,name:'Toán',code:'MATH',color:'#abcdef',description:'Sample'}]);
  expect(parseCatalog({success:true,data:[]})).toEqual([]);
});
test.each([null,{}, {success:false,data:[]},{success:true,data:{}},{success:true,data:Array(101).fill(row)},
  {success:true,data:[row,row]},...['id','name','code','color','description'].map(key=>({success:true,data:[{...row,[key]:null}]})),
  {success:true,data:[{...row,name:' '}]}])('rejects invalid or ambiguous DTO %p',body=>expect(parseCatalog(body)).toBeNull());
test('GET is credential-free and does not send names, selections or local data',async()=>{
  const request=fetcher(async()=>reply(raw));
  expect(await new HttpCatalogSource('https://example.invalid/',request).load(new AbortController().signal)).toMatchObject({ok:true,value:[{name:'Toán'}]});
  expect(request).toHaveBeenCalledWith('https://example.invalid/api/subjects',expect.objectContaining({method:'GET',redirect:'error'}));
});
test.each([[503,'Server'],[401,'Server']] as const)('HTTP %i is a safe server error',async(status,error)=>{
  expect(await new HttpCatalogSource('https://example.invalid',fetcher(async()=>reply(raw,status))).load(new AbortController().signal)).toEqual({ok:false,error});
});
test('invalid JSON and oversized response fail closed; offline exceptions expose no cause',async()=>{
  for(const response of [{ok:true,text:async()=>'{bad'},{ok:true,text:async()=>'x'.repeat(256001)}]){
    expect(await new HttpCatalogSource('https://example.invalid',fetcher(async()=>response as Response)).load(new AbortController().signal)).toEqual({ok:false,error:'InvalidResponse'});
  }
  expect(await new HttpCatalogSource('https://example.invalid',fetcher(async()=>{throw new Error('private-url');})).load(new AbortController().signal)).toEqual({ok:false,error:'Offline'});
});
test('timeout and explicit cancellation are distinct and release the request',async()=>{
  jest.useFakeTimers();
  try{
    const request=jest.fn((_url,options)=>new Promise<Response>((_resolve,reject)=>options?.signal?.addEventListener('abort',()=>reject(new Error('aborted'))))) as jest.MockedFunction<typeof fetch>;
    const source=new HttpCatalogSource('https://example.invalid',request,100);
    const timed=source.load(new AbortController().signal);await jest.advanceTimersByTimeAsync(100);
    expect(await timed).toEqual({ok:false,error:'Timeout'});
    const controller=new AbortController(),cancelled=source.load(controller.signal);controller.abort();
    expect(await cancelled).toEqual({ok:false,error:'Cancelled'});expect(jest.getTimerCount()).toBe(0);
    const before=request.mock.calls.length;expect(await source.load(controller.signal)).toEqual({ok:false,error:'Cancelled'});expect(request).toHaveBeenCalledTimes(before);
  }finally{jest.useRealTimers();}
});
test.each(['','http://example.invalid','https://user:password@example.invalid','https://example.invalid/?secret=1'])('rejects unsafe/unconfigured URL %s without a request',async url=>{
  const request=fetcher(async()=>reply(raw));expect(await new HttpCatalogSource(url,request).load(new AbortController().signal)).toEqual({ok:false,error:'Unavailable'});expect(request).not.toHaveBeenCalled();
});


test('deadline bounds transports that ignore AbortSignal, including a stalled body',async()=>{
  jest.useFakeTimers();try{
    for(const response of [null,{ok:true,text:()=>new Promise<string>(()=>undefined)}]){
      const request=fetcher(()=>response?Promise.resolve(response as Response):new Promise<Response>(()=>undefined));
      const result=new HttpCatalogSource('https://example.invalid',request,100).load(new AbortController().signal);
      await jest.advanceTimersByTimeAsync(100);expect(await result).toEqual({ok:false,error:'Timeout'});
    }
    expect(jest.getTimerCount()).toBe(0);
  }finally{jest.useRealTimers();}
});
