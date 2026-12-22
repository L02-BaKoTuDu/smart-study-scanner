export type IntegratedMonitoringTarget={release:string;dist:string;environment:'evaluation';dsn:string;audit:boolean};
/** Build-owned approval/identity, never a public env bypass. Test/Fake targets fail closed. */
export function integratedMonitoringTarget(input:{config?:{version?:string;android?:{package?:string;versionCode?:number};extra?:Record<string,unknown>};dsn?:string;automated:boolean}):IntegratedMonitoringTarget|null{
  try{
    const c=input.config,code=c?.android?.versionCode;
    if(input.automated||c?.android?.package!=='com.smartstudyscanner.mobile'||c.extra?.monitoringReviewed!==true||c.extra?.automatedBuild!==false||code===undefined||!Number.isSafeInteger(code)||code<7||!c.version||!/^1\.0\.0(?:-m7\.\d+)?$/.test(c.version))return null;
    const dsn=new URL(input.dsn||'');
    if(dsn.protocol!=='https:'||!dsn.hostname.endsWith('.sentry.io')||!dsn.username||dsn.password||dsn.pathname!=='/4512627430522880')return null;
    return{release:c.android.package+'@'+c.version+'+'+code,dist:String(code),environment:'evaluation',dsn:input.dsn!,audit:c.extra.monitoringAudit===true};
  }catch{return null;}
}
