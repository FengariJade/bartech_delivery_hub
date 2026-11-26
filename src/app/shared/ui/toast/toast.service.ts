import {ApplicationRef,ComponentRef,createComponent,EnvironmentInjector,inject,Injectable} from '@angular/core';
import {DOCUMENT} from '@angular/common';
import {Toast} from '../../overlays';
export type ToastVariant='success'|'info'|'warning'|'error';
/** Reuses the existing Toast unchanged; the host supplies stacking and semantic labels. */
@Injectable({providedIn:'root'})
export class ToastService {
 private app=inject(ApplicationRef);private environmentInjector=inject(EnvironmentInjector);private document=inject(DOCUMENT);private entries:ComponentRef<Toast>[]=[];
 private labels:Record<ToastVariant,string>={success:'Correcto',info:'Información',warning:'Atención',error:'Error'};
 show(message:string,variant:ToastVariant='info'):()=>void {
  const ref=createComponent(Toast,{environmentInjector:this.environmentInjector});const host=ref.location.nativeElement as HTMLElement;host.classList.add('ui-toast-host');host.dataset['tone']=variant==='error'?'danger':variant;
  this.app.attachView(ref.hostView);this.document.body.appendChild(host);this.entries.push(ref);ref.instance.message.set(this.labels[variant]+': '+message);ref.changeDetectorRef.detectChanges();this.restack();
  let closed=false;const original=ref.instance.close.bind(ref.instance);let timer:ReturnType<typeof setTimeout>;
  const close=async()=>{if(closed)return;closed=true;clearTimeout(timer);await original();this.entries=this.entries.filter(entry=>entry!==ref);this.app.detachView(ref.hostView);ref.destroy();this.restack();};
  ref.instance.close=close;timer=setTimeout(()=>void close(),4000);return ()=>void close();
 }
 private restack(){let offset=0;for(const ref of [...this.entries].reverse()){const host=ref.location.nativeElement as HTMLElement;host.style.setProperty('--toast-offset',offset+'px');offset+=(host.querySelector('.toast')?.getBoundingClientRect().height??0)+parseFloat(getComputedStyle(this.document.documentElement).getPropertyValue('--space-4'));}}
 success(message:string){return this.show(message,'success');}info(message:string){return this.show(message,'info');}warning(message:string){return this.show(message,'warning');}error(message:string){return this.show(message,'error');}
}

