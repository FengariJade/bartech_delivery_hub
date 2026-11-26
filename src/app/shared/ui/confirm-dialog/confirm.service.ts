import {ApplicationRef,createComponent,EnvironmentInjector,inject,Injectable,signal} from '@angular/core';
import {DOCUMENT} from '@angular/common';
import {ConfirmDialog,ConfirmOptions} from './confirm-dialog';
@Injectable({providedIn:'root'})
export class ConfirmService {
 private app=inject(ApplicationRef);private environmentInjector=inject(EnvironmentInjector);private document=inject(DOCUMENT);private queue=Promise.resolve();readonly active=signal(false);
 confirm(options:ConfirmOptions):Promise<boolean>{
  let resolve!:(value:boolean)=>void;const result=new Promise<boolean>(done=>resolve=done);
  this.queue=this.queue.then(()=>new Promise<void>(finished=>{this.active.set(true);const ref=createComponent(ConfirmDialog,{environmentInjector:this.environmentInjector});ref.setInput('options',options);this.app.attachView(ref.hostView);this.document.body.appendChild(ref.location.nativeElement);ref.instance.result.subscribe(ok=>{this.app.detachView(ref.hostView);ref.destroy();this.active.set(false);resolve(ok);finished();});ref.changeDetectorRef.detectChanges();}));return result;
 }
}
