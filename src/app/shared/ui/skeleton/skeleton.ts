import {Component,input} from '@angular/core';
@Component({selector:'app-skeleton',standalone:true,template:`<div class="ui-skeleton" [class]="'ui-skeleton ui-skeleton-'+variant()" role="status" aria-label="Cargando datos" aria-busy="true"><span class="ui-sr">Cargando…</span>@if(variant()==='card'||variant()==='kpi'||variant()==='row'){<i></i><i></i><i></i>}</div>`})
export class Skeleton {variant=input<'line'|'avatar'|'card'|'row'|'kpi'>('line');}
