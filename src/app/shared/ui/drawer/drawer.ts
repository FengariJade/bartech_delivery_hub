import {AfterViewInit,Component,ElementRef,HostListener,inject,input,output,viewChild} from '@angular/core';
import {AppIcon} from '../../components';
import {OverlayController} from '../overlay-controller';
import {ConfirmService} from '../confirm-dialog/confirm.service';
let drawerId=0;
@Component({selector:'app-drawer',standalone:true,imports:[AppIcon],template:`<div #backdrop class="ui-backdrop ui-drawer-backdrop" (click)="close()"><section #panel class="ui-drawer" [class.ui-drawer-wide]="size()==='wide'" role="dialog" aria-modal="true" [attr.aria-labelledby]="titleId" tabindex="-1" (click)="$event.stopPropagation()"><div class="ui-overlay-header"><h2 [id]="titleId">{{title()}}</h2><button class="ui-icon-button" aria-label="Cerrar panel" (click)="close()"><app-icon name="x"/></button></div><div class="ui-overlay-body ui-grow"><ng-content/></div>@if(hasFooter()){<div class="ui-overlay-footer"><ng-content select="[drawerFooter]"/></div>}</section></div>`})
export class Drawer extends OverlayController implements AfterViewInit {
 title=input.required<string>();size=input<'normal'|'wide'>('normal');dirty=input(false);hasFooter=input(false);closed=output<void>();readonly titleId='ui-drawer-title-'+ ++drawerId;private confirm=inject(ConfirmService);private asking=false;
 panel=viewChild.required<ElementRef<HTMLElement>>('panel');backdrop=viewChild.required<ElementRef<HTMLElement>>('backdrop');
 ngAfterViewInit(){this.enter(this.panel().nativeElement,this.backdrop().nativeElement,true);}
 async close(){if(this.closing||this.asking)return;if(this.dirty()){this.asking=true;const ok=await this.confirm.confirm({title:'Descartar cambios',summary:'Tienes cambios sin guardar. Si cierras el panel, se perderán.',confirmLabel:'Descartar cambios'});this.asking=false;if(!ok)return;}await this.leave(this.panel().nativeElement,this.backdrop().nativeElement,true);this.closed.emit();}
 @HostListener('document:keydown.escape',['$event']) escape(event:KeyboardEvent){if(this.confirm.active()||document.querySelector('.modal-backdrop'))return;event.stopImmediatePropagation();void this.close();}
}
