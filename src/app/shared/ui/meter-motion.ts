import {Directive,ElementRef,effect,inject,input,OnDestroy} from '@angular/core';
import {gsap} from 'gsap';
import {AnimationService,MOTION} from '../../core/animation.service';
/** Every meter uses the existing motion vocabulary, including reduced motion. */
@Directive({selector:'[uiMeter]',standalone:true})
export class MeterMotion implements OnDestroy {
 value=input(0,{alias:'uiMeter'});private el=inject<ElementRef<HTMLElement>>(ElementRef);private motion=inject(AnimationService);private tween?:gsap.core.Tween;
 constructor(){effect(()=>{const width=Math.max(0,Math.min(100,this.value()));this.tween?.kill();this.tween=gsap.to(this.el.nativeElement,{width:width+'%',duration:this.motion.reduced()?0:MOTION.slow,ease:MOTION.enter});});}
 ngOnDestroy(){this.tween?.kill();}
}
