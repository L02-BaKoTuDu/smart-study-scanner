export type AuditArtifact={applicationId:string;version:string;build:number;apkSha256:string;nativeFingerprint:string;projectId:string};
export type AuditTargetInput={
  development:boolean;nodeEnvironment?:string;environment?:string;consent?:string;dsn?:string;identity?:string;
  config?:{version?:string;android?:{package?:string;versionCode?:number};extra?:Record<string,unknown>};
};
/** Dedicated real-SDK profile only; neither public env nor a .test identity can opt in. */
export function monitoringAuditTarget(input:AuditTargetInput):AuditArtifact|null{
  try{
    if(!input.development||input.nodeEnvironment==='test'||input.environment!=='monitoring-verification'||input.consent!=='true')return null;
    const config=input.config;
    if(config?.extra?.monitoringVerification!==true||config.extra.automatedBuild!==false||config.android?.package!=='com.smartscannermonitoringaudit')return null;
    const artifact:AuditArtifact=JSON.parse(input.identity||'null');
    if(!artifact||artifact.applicationId!==config.android.package||artifact.version!==config.version||
      !/^[a-zA-Z0-9._-]{1,64}$/.test(artifact.version)||!Number.isSafeInteger(artifact.build)||artifact.build<1||artifact.build!==config.android.versionCode||
      typeof artifact.apkSha256!=='string'||!/^[a-f0-9]{64}$/i.test(artifact.apkSha256)||
      typeof artifact.nativeFingerprint!=='string'||!/^[a-f0-9]{64}$/i.test(artifact.nativeFingerprint)||artifact.projectId!=='4512627430522880')return null;
    if(typeof input.dsn!=='string'||input.dsn.length>2048)return null;
    const dsn=new URL(input.dsn);
    if(dsn.protocol!=='https:'||!dsn.hostname.endsWith('.sentry.io')||dsn.password||!dsn.username||dsn.search||dsn.hash||dsn.pathname!=='/'+artifact.projectId)return null;
    return Object.freeze(artifact);
  }catch{return null;}
}
