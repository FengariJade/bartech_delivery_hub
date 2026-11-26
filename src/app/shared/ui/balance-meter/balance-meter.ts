import {Component,computed,input,ElementRef,viewChild,effect,inject,OnDestroy} from '@angular/core';
import {DecimalPipe} from '@angular/common';
import {gsap} from 'gsap';
import {AppIcon} from '../../components';
import {AnimationService,MOTION} from '../../../core/animation.service';
import {MeterMotion} from '../meter-motion';
@Component({selector:'app-balance-meter',standalone:true,imports:[DecimalPipe,AppIcon,MeterMotion],template:`<div class="ui-stack" [attr.data-tone]="tone()">@if(variant()==='radial'){<div class="ui-radial"><svg viewBox="0 0 120 120" role="img" [attr.aria-label]="'Disponible '+available()+' horas'"><circle class="ui-ring-track" cx="60" cy="60" r="50"/><circle #ring class="ui-ring-value" cx="60" cy="60" r="50" pathLength="100"/></svg><div><strong class="ui-numeric">{{available()|number:'1.0-1'}}</strong><span>h disponibles</span></div></div>}@else{<div class="ui-track ui-segmented" role="img" [attr.aria-label]="'Consumidas '+consumed()+', reservadas '+reserved()+', disponibles '+available()"><i data-tone="info" [uiMeter]="consumedPercent()"></i><i data-tone="pending" [uiMeter]="reservedPercent()"></i></div><strong class="ui-numeric">{{available()|number:'1.0-1'}} h disponibles</strong>}<div class="ui-inline"><app-icon [name]="tone()==='danger'?'warning-octagon':tone()==='warning'?'warning':'check-circle'"/>{{tone()==='danger'?'Saldo crítico':tone()==='warning'?'Saldo bajo':'Saldo saludable'}}</div><dl class="ui-balances"><div><dt>Contratadas</dt><dd>{{contracted()|number}} h</dd></div><div><dt>Reservadas</dt><dd>{{reserved()|number}} h</dd></div><div><dt>Consumidas</dt><dd>{{consumed()|number}} h</dd></div><div><dt>Disponible</dt><dd>{{available()|number}} h</dd></div></dl></div>`})
export class BalanceMeter implements OnDestroy {
 contracted=input.required<number>();reserved=input(0);consumed=input(0);variant=input<'radial'|'bar'>('bar');warningThreshold=input(25);criticalThreshold=input(10);
 available=computed(()=>this.contracted()-this.reserved()-this.consumed());percentage=computed(()=>this.contracted()>0?this.available()/this.contracted()*100:0);tone=computed(()=>this.percentage()<=this.criticalThreshold()?'danger':this.percentage()<=this.warningThreshold()?'warning':'success');
 consumedPercent=computed(()=>this.contracted()>0?Math.min(100,Math.max(0,this.consumed()/this.contracted()*100)):0);reservedPercent=computed(()=>this.contracted()>0?Math.min(100-this.consumedPercent(),Math.max(0,this.reserved()/this.contracted()*100)):0);
 ring=viewChild<ElementRef<SVGCircleElement>>('ring');motion=inject(AnimationService);tween?:gsap.core.Tween;
 constructor(){effect(()=>{const ring=this.ring();const p=Math.max(0,Math.min(100,this.percentage()));if(ring){this.tween?.kill();this.tween=gsap.to(ring.nativeElement,{strokeDashoffset:100-p,duration:this.motion.reduced()?0:MOTION.slow,ease:MOTION.enter});}});}
 ngOnDestroy(){this.tween?.kill();}
}
