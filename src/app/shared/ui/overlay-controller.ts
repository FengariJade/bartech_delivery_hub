import {DOCUMENT} from '@angular/common';
import {Directive,ElementRef,inject,OnDestroy} from '@angular/core';
import {FocusTrap,FocusTrapFactory} from '@angular/cdk/a11y';
import {gsap} from 'gsap';
import {AnimationService,MOTION} from '../../core/animation.service';
/** Shared lifecycle: focus is restored only after the exit animation completes. */
@Directive()
export abstract class OverlayController implements OnDestroy {
 private static locks=0;private static previousOverflow='';private locked=false;
 protected document=inject(DOCUMENT);protected motion=inject(AnimationService);private traps=inject(FocusTrapFactory);private trap?:FocusTrap;private origin?:HTMLElement;private tweens:gsap.core.Tween[]=[];protected closing=false;
 protected enter(panel:HTMLElement,backdrop:HTMLElement,drawer=false){
  if(OverlayController.locks++===0){OverlayController.previousOverflow=this.document.body.style.overflow;this.document.body.style.overflow='hidden';}this.locked=true;
  this.origin=this.document.activeElement as HTMLElement;this.trap=this.traps.create(panel);void this.trap.focusInitialElementWhenReady();
  const reduced=this.motion.reduced();this.tweens.push(gsap.fromTo(backdrop,{opacity:0},{opacity:1,duration:reduced?0:MOTION.base,ease:MOTION.enter}));
  this.tweens.push(gsap.fromTo(panel,{opacity:0,x:drawer&&!reduced?MOTION.distance*2:0,y:!drawer&&!reduced?MOTION.distance:0,scale:drawer||reduced?1:.98},{opacity:1,x:0,y:0,scale:1,duration:reduced?0:MOTION.base,delay:drawer||reduced?0:MOTION.stagger,ease:MOTION.enter}));
 }
 protected leave(panel:HTMLElement,backdrop:HTMLElement,drawer=false):Promise<void>{
  this.closing=true;this.tweens.forEach(t=>t.kill());const reduced=this.motion.reduced();
  return new Promise(done=>{this.tweens.push(gsap.to(backdrop,{opacity:0,duration:reduced?0:MOTION.base*.7,ease:MOTION.exit}));this.tweens.push(gsap.to(panel,{opacity:0,x:drawer&&!reduced?MOTION.distance*2:0,y:!drawer&&!reduced?MOTION.distance:0,scale:drawer||reduced?1:.98,duration:reduced?0:MOTION.base*.7,ease:MOTION.exit,onComplete:()=>{this.release();this.closing=false;done();}}));});
 }
 private release(){this.trap?.destroy();this.trap=undefined;if(this.locked){this.locked=false;if(--OverlayController.locks===0)this.document.body.style.overflow=OverlayController.previousOverflow;}if(this.origin?.isConnected)this.origin.focus();}
 ngOnDestroy(){this.tweens.forEach(t=>t.kill());this.release();}
}
