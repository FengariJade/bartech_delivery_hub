import {AfterViewInit,Directive,ElementRef,inject,input,OnDestroy,output,Renderer2,effect} from '@angular/core';
export {EmptyState} from '../../page-header';
/** Adds a CTA to the original EmptyState without changing the Phase A component. */
@Directive({selector:'app-empty-state[uiEmpty]',standalone:true,host:{class:'ui-empty'}})
export class EmptyStateAction implements AfterViewInit,OnDestroy {
 actionLabel=input('Crear primer registro');create=output<void>();private el=inject<ElementRef<HTMLElement>>(ElementRef);private renderer=inject(Renderer2);private button?:HTMLButtonElement;private unlisten?:()=>void;
 constructor(){effect(()=>{const label=this.actionLabel();if(this.button){this.button.textContent=label;this.button.hidden=!label;}});}
 ngAfterViewInit(){this.button=this.renderer.createElement('button') as HTMLButtonElement;this.button.type='button';this.button.className='ui-button ui-primary';this.button.textContent=this.actionLabel();this.button.hidden=!this.actionLabel();this.renderer.appendChild(this.el.nativeElement.querySelector('.empty-state'),this.button);this.unlisten=this.renderer.listen(this.button,'click',()=>this.create.emit());}
 ngOnDestroy(){this.unlisten?.();}
}
