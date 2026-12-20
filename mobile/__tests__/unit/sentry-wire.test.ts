import { serializeEnvelope, type Envelope } from '@sentry/core';
import { makePrivateLogTransport,sanitizeLogEnvelope,uncorrelatedLogTrace } from '../../src/core/infrastructure/monitoring/privateLogTransport';
const context={environment:'monitoring-verification',release:'controlled@1+1',sdkName:'sentry.javascript.react-native',sdkVersion:'8.28.1'};
const row={timestamp:1800000000,body:'search.performed',level:'info',trace_id:'private-trace',attributes:{
  duration_ms:{type:'double',value:1.5},result_count:{type:'integer',value:0},scope:{type:'string',value:'global'},
  'user.id':{type:'string',value:'private-user'},'device.id':{type:'string',value:'private-device'},'sentry.origin':{type:'string',value:'private-origin'},
}};
const input=():Envelope=>[{trace:{trace_id:'private-trace'},sdk:{name:'private-sdk',version:'private-version'},dsn:'private-dsn'},[
  [{type:'log'},{version:2,items:[row]}], [{type:'attachment'},{bytes:'private-image'}], [{type:'event'},{message:'private-exception'}],
]] as unknown as Envelope;
test('final serialized SDK envelope removes enriched identifiers and every non-log channel',()=>{
  const safe=sanitizeLogEnvelope(input(),context);expect(safe).not.toBeNull();
  const text=serializeEnvelope(safe!);expect(typeof text).toBe('string');expect(text).not.toContain('private-');expect(text).toContain('"trace_id":"'+uncorrelatedLogTrace+'"');expect(text).not.toContain('attachment');
  expect(text).toContain('"infer_ip":"never"');expect(text).toContain('"infer_user_agent":"never"');expect(text).toContain('"duration_ms":{"type":"double","value":1.5}');
  expect(text).toContain('"sentry.environment":{"type":"string","value":"monitoring-verification"}');
});
test.each([
  {...row,body:'private-title'}, {...row,level:'error'}, {...row,timestamp:NaN},
  {...row,attributes:{...row.attributes,scope:{type:'string',value:'private-scope'}}},
  {...row,attributes:{...row.attributes,'sentry.environment':{type:'string',value:'evaluation'}}},
  {...row,body:'ocr.started',attributes:{engine:{type:'string',value:'fake'}}},
])('unapproved final log is dropped (%p)',sample=>{
  const envelope:Envelope=[{},[[{type:'log'},{items:[sample]}]]] as unknown as Envelope;
  expect(sanitizeLogEnvelope(envelope,context)).toBeNull();
});
test('guard uses real SDK serialization but an explicit local request double; no live client is initialized',async()=>{
  const request=jest.fn<ReturnType<typeof fetch>,Parameters<typeof fetch>>(async()=>({status:200,headers:{get:()=>null}} as unknown as Response));
  const dropped=jest.fn(),transport=makePrivateLogTransport({url:'https://public@example.invalid/api/1/envelope/',recordDroppedEvent:dropped},()=>context,request);
  await transport.send(input());expect(await transport.flush(100)).toBe(true);expect(request).toHaveBeenCalledTimes(1);
  const body=request.mock.calls[0]?.[1];expect(body).toBeDefined();
});
test('missing context and context throw do not send; transport rejection is isolated from business code',async()=>{
  const request=jest.fn<ReturnType<typeof fetch>,Parameters<typeof fetch>>().mockRejectedValue(new Error('private-network'));
  for(const context of [()=>null,()=>{throw new Error('context unavailable');}]){
    const transport=makePrivateLogTransport({url:'https://example.invalid',recordDroppedEvent:jest.fn()},context,request);
    await transport.send(input());expect(request).not.toHaveBeenCalled();
  }
  const transport=makePrivateLogTransport({url:'https://example.invalid',recordDroppedEvent:jest.fn()},()=>context,request);
  await expect(Promise.resolve(transport.send(input()))).rejects.toThrow('private-network');
  expect(await transport.flush(100)).toBe(true);
});
