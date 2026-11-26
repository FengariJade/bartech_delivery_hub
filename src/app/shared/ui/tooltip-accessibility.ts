import {AfterViewInit,Directive,ElementRef,HostListener,inject,OnDestroy} from '@angular/core';
import {Tooltip} from '../overlays';
let tooltipId=0;
/** Adds a description relationship and Escape handling to the existing Tooltip. */
@Directive({selector:'app-tooltip[uiTooltip]',standalone:true})
export class TooltipAccessibility implements AfterViewInit,OnDestroy {
 private el=inject<ElementRef<HTMLElement>>(ElementRef);private tooltip=inject(Tooltip);private observer?:MutationObserver;private id='ui-tooltip-'+ ++tooltipId;
 ngAfterViewInit(){const trigger=this.el.nativeElement.firstElementChild;const sync=()=>{const popup=this.el.nativeElement.querySelector('[role=tooltip]');if(popup){popup.id=this.id;trigger?.setAttribute('aria-describedby',this.id);}else trigger?.removeAttribute('aria-describedby');};this.observer=new MutationObserver(sync);this.observer.observe(this.el.nativeElement,{childList:true,subtree:true});sync();}
 @HostListener('keydown.escape',['$event']) escape(event:KeyboardEvent){event.stopPropagation();void this.tooltip.close();}
 ngOnDestroy(){this.observer?.disconnect();}
}
