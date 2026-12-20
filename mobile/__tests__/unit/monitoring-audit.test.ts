import { serializeEnvelope,type Envelope } from '@sentry/core';
import { monitoringAuditTarget,type AuditTargetInput } from '../../monitoring-verification/auditTarget';
import { inspectWireBody } from '../../monitoring-verification/wireAudit';
import { sanitizeLogEnvelope } from '../../src/core/infrastructure/monitoring/privateLogTransport';
const context={environment:'monitoring-verification',release:'com.smartscannermonitoringaudit@1.0.0+1',sdkName:'sdk',sdkVersion:'version'};
const artifact={applicationId:'com.smartscannermonitoringaudit',version:'1.0.0',build:1,apkSha256:'a'.repeat(64),nativeFingerprint:'b'.repeat(64),projectId:'4512627430522880'};
function input():AuditTargetInput{return {development:true,nodeEnvironment:'development',environment:'monitoring-verification',consent:'true',
  dsn:'https://public@o1.ingest.us.sentry.io/4512627430522880',identity:JSON.stringify(artifact),
  config:{version:'1.0.0',android:{package:artifact.applicationId,versionCode:1},extra:{monitoringVerification:true,automatedBuild:false}}};}
test('dedicated SDK profile requires attested native identity and exact approved project',()=>expect(monitoringAuditTarget(input())).toEqual(artifact));
test.each([
  {development:false},{nodeEnvironment:'test'},{environment:'production'},{consent:'false'},{identity:'null'},
  {identity:JSON.stringify({...artifact,build:2})},{identity:JSON.stringify({...artifact,apkSha256:'unknown'})},
  {dsn:'https://public@o1.ingest.us.sentry.io/other-project'},{dsn:'https://public:private@o1.ingest.us.sentry.io/4512627430522880'},
  {dsn:'https://public@elsewhere.invalid/4512627430522880'},
])('fail-closed audit target rejects %p',change=>expect(monitoringAuditTarget({...input(),...change})).toBeNull());
test.each(['com.smartstudyscanner.mobile','com.smartstudyscanner.mobile.test'])('normal/Fake package %s cannot initialize the real-SDK audit',id=>{
  const base=input();base.config!.android!.package=id;expect(monitoringAuditTarget(base)).toBeNull();
});
test('automated flag cannot be overridden with a verification environment',()=>{
  const base=input();base.config!.extra!.automatedBuild=true;expect(monitoringAuditTarget(base)).toBeNull();
});
test('inspect exact post-SDK serialized body; reject unknown enrichment or channels',()=>{
  const safe=sanitizeLogEnvelope([{},[[{type:'log'},{items:[{timestamp:1,level:'info',body:'document.saved',attributes:{source:{type:'string',value:'gallery'}}}]}]]] as unknown as Envelope,context)!;
  const body=serializeEnvelope(safe);expect(typeof body).toBe('string');expect(inspectWireBody(body as string,context)).toEqual(safe);
  const linked=JSON.parse(JSON.stringify(safe));linked[1][0][1].items[0].trace_id='a'.repeat(32);
  expect(inspectWireBody(serializeEnvelope(linked) as string,context)).toBeNull();
  const enriched=JSON.parse(JSON.stringify(safe));enriched[0].trace={trace_id:'private-local-sentinel'};
  expect(inspectWireBody(serializeEnvelope(enriched) as string,context)).toBeNull();
  enriched[0]={};enriched[1].push([{type:'event'},{message:'private-local-sentinel'}]);
  expect(inspectWireBody(serializeEnvelope(enriched) as string,context)).toBeNull();
  expect(inspectWireBody('not an envelope',context)).toBeNull();
});
