import {AfterViewInit,Directive,ElementRef,OnDestroy,inject,input} from '@angular/core';
import {gsap} from 'gsap';
import {MOTION} from '../../core/animation.service';
@Directive({selector:'[appChartMotion]',standalone:true})
export class ChartMotion implements AfterViewInit,OnDestroy {private el:ElementRef<HTMLElement>=inject(ElementRef);private mm=gsap.matchMedia();private observer?:IntersectionObserver;ngAfterViewInit(){this.observer=new IntersectionObserver(entries=>{if(!entries.some(e=>e.isIntersecting))return;this.observer?.disconnect();this.mm.add('(prefers-reduced-motion: no-preference)',()=>{const root=this.el.nativeElement;gsap.from(root.querySelectorAll('[data-bar]'),{scaleX:0,transformOrigin:'left center',duration:MOTION.slow,stagger:MOTION.stagger,ease:MOTION.enter});gsap.fromTo(root.querySelectorAll('[data-line]'),{strokeDasharray:100,strokeDashoffset:100},{strokeDashoffset:0,duration:MOTION.slow,ease:MOTION.enter});});});this.observer.observe(this.el.nativeElement)}ngOnDestroy(){this.observer?.disconnect();this.mm.revert();}}
@Directive({selector:'[appCount]',standalone:true})
export class CountMotion implements AfterViewInit,OnDestroy {value=input(0,{alias:'appCount'});private el:ElementRef<HTMLElement>=inject(ElementRef);private mm=gsap.matchMedia();ngAfterViewInit(){this.mm.add('(prefers-reduced-motion: no-preference)',()=>{const node=this.el.nativeElement.querySelector('.kpi');if(!node)return;const text=Array.from(node.childNodes).find(n=>n.nodeType===Node.TEXT_NODE);if(!text)return;const count={v:0};gsap.to(count,{v:this.value(),duration:MOTION.slow,ease:MOTION.enter,onUpdate:()=>text.textContent=String(Math.round(count.v*10)/10)});});}ngOnDestroy(){this.mm.revert();}}


