import type { Telemetry } from '../core/contracts/telemetry';
import { noopTelemetry } from '../core/infrastructure/monitoring/NoopTelemetry';

type Port={telemetry:Telemetry;close:()=>Promise<unknown>};
export type ConsentState={readonly consent:boolean;readonly enabled:boolean;readonly busy:boolean;readonly error:boolean;readonly ready:boolean};

/** Session consent: no SDK initialization before explicit opt-in, no persisted queue. */
export class ConsentMonitoring {
  private state:ConsentState;
  private port:Port|null=null;
  private revision=0;
  private readonly listeners=new Set<()=>void>();
  readonly telemetry:Telemetry={emit:event=>{if(this.state.enabled&&this.state.consent){try{this.port?.telemetry.emit(event);}catch{/* Never affect documents. */}}}};
  constructor(private readonly options:{ready:boolean;start:()=>Promise<Port>;stopRequests:()=>void;changed?:(state:ConsentState)=>void}){
    this.state=Object.freeze({consent:false,enabled:false,busy:false,error:false,ready:options.ready});
  }
  getSnapshot=()=>this.state;
  subscribe=(listener:()=>void)=>{this.listeners.add(listener);return()=>{this.listeners.delete(listener);};};
  private update(state:ConsentState){this.state=Object.freeze(state);try{this.options.changed?.(this.state);}catch{/* Audit is optional. */}for(const listener of this.listeners){try{listener();}catch{/* Isolated view. */}}}
  async setConsent(consent:boolean):Promise<void>{
    if(consent&&(!this.state.ready||this.state.busy||this.state.enabled))return;
    const revision=++this.revision,old=this.port;this.port=null;
    this.update({...this.state,consent,enabled:false,busy:consent,error:false});
    // Revoke before any await: outstanding requests abort, later flush cannot send.
    if(!consent)this.options.stopRequests();
    try{await old?.close();}catch{/* Closing failure cannot restore consent. */}
    if(!consent||revision!==this.revision)return;
    try{
      const port=await this.options.start();
      if(revision!==this.revision||!this.state.consent){try{await port.close();}catch{/* Revoked during startup. */}return;}
      this.port=port;this.update({...this.state,enabled:port.telemetry!==noopTelemetry,busy:false,error:port.telemetry===noopTelemetry});
    }catch{if(revision===this.revision)this.update({...this.state,enabled:false,busy:false,error:true});}
  }
}
