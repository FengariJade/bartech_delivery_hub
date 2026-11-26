import {Directive,ElementRef,inject,input,OnChanges,OnDestroy} from '@angular/core';
import {gsap} from 'gsap';
import {AnimationService} from '../../core/animation.service';
/** Opt-in reduced-motion adapter; leaves the original appCollapse untouched. */
@Directive({selector:'[appCollapse][uiReducedCollapse]',standalone:true})
export class ReducedCollapse implements OnChanges,OnDestroy {
 appCollapse=input(false);private el=inject<ElementRef<HTMLElement>>(ElementRef);private motion=inject(AnimationService);private destroyed=false;
 ngOnChanges(){if(this.motion.reduced())queueMicrotask(()=>{if(this.destroyed)return;gsap.killTweensOf(this.el.nativeElement);gsap.set(this.el.nativeElement,{height:this.appCollapse()?'auto':0,opacity:this.appCollapse()?1:0,overflow:'hidden'});});}
 ngOnDestroy(){this.destroyed=true;gsap.killTweensOf(this.el.nativeElement);}
}
