import {Injectable,Directive,ElementRef,inject,AfterViewInit,OnDestroy,Input,OnChanges} from '@angular/core';
import {gsap} from 'gsap';
// Shared motion vocabulary. Exit always reverses entry at 70% duration.
export const MOTION={fast:.15,base:.3,slow:.5,enter:'power3.out',exit:'power2.in',move:'power2.inOut',stagger:.05,distance:12};
@Injectable({providedIn:'root'}) export class AnimationService {
 // Route/cross-fade timing derives from the shared vocabulary: 150ms out, 200ms in.
 routeEnter(el:gsap.TweenTarget){return this.routeTween(el,false)}
 routeExit(el:gsap.TweenTarget){return this.routeTween(el,true)}
 private routeTween(el:gsap.TweenTarget,exit:boolean){return new Promise<void>(resolve=>{
  const mm=gsap.matchMedia();
  mm.add({reduce:'(prefers-reduced-motion: reduce)',full:'(prefers-reduced-motion: no-preference)'},ctx=>{
   const reduced=!!ctx.conditions?.['reduce'];
   const to={opacity:exit?0:1,y:reduced?0:exit?MOTION.distance:0,duration:exit||reduced?MOTION.fast:MOTION.base-MOTION.stagger*2,ease:exit?MOTION.exit:MOTION.enter,onComplete:()=>{mm.revert();resolve()}};
   if(exit)gsap.to(el,to);else gsap.fromTo(el,{opacity:0,y:reduced?0:MOTION.distance},to);
  });
 })}
 reduced(){return matchMedia('(prefers-reduced-motion: reduce)').matches}
 enter(el:any,stagger=0){return gsap.fromTo(el,{opacity:0,y:this.reduced()?0:MOTION.distance,scale:this.reduced()?1:.98},{opacity:1,y:0,scale:1,duration:this.reduced()?MOTION.fast:MOTION.base,stagger,ease:MOTION.enter})}
 exit(el:any){return new Promise<void>(resolve=>{gsap.to(el,{opacity:0,y:this.reduced()?0:MOTION.distance,scale:this.reduced()?1:.98,duration:MOTION.base*.7,ease:MOTION.exit,onComplete:resolve})})}
}
@Directive({selector:'[appEnter],[appStagger],[appFloat]',standalone:true}) export class EnterDirective implements AfterViewInit,OnDestroy {el=inject(ElementRef);motion=inject(AnimationService);ctx?:gsap.Context;mm=gsap.matchMedia();ngAfterViewInit(){this.ctx=gsap.context(()=>{this.mm.add('(min-width: 0px)',()=>{this.motion.enter(this.el.nativeElement.hasAttribute('appStagger')?Array.from(this.el.nativeElement.children).slice(0,Number(this.el.nativeElement.dataset.staggerLimit)||Infinity):this.el.nativeElement,this.el.nativeElement.hasAttribute('appStagger')?MOTION.stagger:0)})},this.el.nativeElement)}ngOnDestroy(){this.mm.revert();this.ctx?.revert()}}
@Directive({selector:'[appCollapse]',standalone:true}) export class CollapseDirective implements OnChanges,OnDestroy {@Input()appCollapse=false;el=inject(ElementRef);ctx=gsap.context(()=>{});ngOnChanges(){this.ctx.add(()=>gsap.to(this.el.nativeElement,{height:this.appCollapse?'auto':0,opacity:this.appCollapse?1:0,overflow:'hidden',duration:MOTION.base,ease:MOTION.move}))}ngOnDestroy(){this.ctx.revert()}}
