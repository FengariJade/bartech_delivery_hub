import {AfterViewInit,Component,computed,DestroyRef,effect,ElementRef,inject,input,output,signal,viewChild} from '@angular/core';
import {NgTemplateOutlet} from '@angular/common';
import {CdkTableModule} from '@angular/cdk/table';
import {ScrollingModule} from '@angular/cdk/scrolling';
import {gsap} from 'gsap';
import {AppIcon} from '../../components';
import {AnimationService,MOTION,EnterDirective} from '../../../core/animation.service';
import {DateField} from '../date-field/date-field';
import {StatusBadge,StatusBadgeAppearance} from '../status-badge/status-badge';
import {UserChip} from '../user-chip/user-chip';
import {EmptyState,EmptyStateAction} from '../empty-state/empty-state';
import {ErrorState} from '../error-state/error-state';
import {Skeleton} from '../skeleton/skeleton';
import {DateValue,EntityStatus,UiUser} from '../ui.models';
export type CellValue=string|number|Date|UiUser|null|undefined;
export interface TableColumn<T> {id:string;header:string;accessor:(row:T)=>CellValue;type:'text'|'number'|'date'|'badge'|'user'|'actions';align?:'left'|'right';sortable?:boolean}
export interface TableAction<T> {action:'open'|'delete';row:T}
@Component({selector:'app-data-table',standalone:true,imports:[NgTemplateOutlet,CdkTableModule,ScrollingModule,AppIcon,DateField,StatusBadge,StatusBadgeAppearance,UserChip,EmptyState,EmptyStateAction,ErrorState,Skeleton,EnterDirective],template:`
<div class="ui-table-shell" #root [class.ui-table-compact]="density()==='compact'">
 <div class="ui-between ui-table-toolbar"><span class="ui-muted">{{rendered().length}} registros</span><details><summary>Columnas</summary><div class="ui-column-picker">@for(column of columns();track column.id){<label class="ui-inline"><input type="checkbox" [checked]="!hidden().has(column.id)" (change)="toggleColumn(column.id)"/>{{column.header}}</label>}</div></details></div>
 @if(loading()){<div class="ui-stack">@for(n of skeletonRows;track n){<app-skeleton variant="row"/>}</div>}
 @else if(error()){<app-error-state [message]="error()!" (retry)="retry.emit()"/>}
 @else if(!rendered().length){<app-empty-state uiEmpty title="Todavía no hay registros" description="Crea el primer registro para comenzar." (create)="create.emit()"/>}
 @else{
 <div class="ui-table-scroll" appEnter>
 @if(virtual()){
 <div role="table" [style.min-width]="tableWidth()" [attr.aria-label]="label()" [attr.aria-rowcount]="sorted().length+1"><div role="row" class="ui-table-row ui-table-heading"><div role="columnheader" class="ui-select-cell"><ng-container [ngTemplateOutlet]="selectAll"/></div>@for(column of visibleColumns();track column.id){<div role="columnheader" class="ui-table-cell" [class.ui-align-right]="column.align==='right'||column.type==='number'" [attr.aria-sort]="ariaSort(column)"><ng-container [ngTemplateOutlet]="heading" [ngTemplateOutletContext]="{$implicit:column}"/></div>}</div>
 <cdk-virtual-scroll-viewport class="ui-table-viewport" [itemSize]="rowHeight()"><div *cdkVirtualFor="let row of sorted(); let i=index; trackBy:trackRow" role="row" class="ui-table-row" [attr.aria-rowindex]="i+2" [attr.data-row-id]="rowKey()(row)" tabindex="0" (keydown)="rowKeydown($event,row)" (click)="rowClick.emit(row)"><div role="cell" class="ui-select-cell"><ng-container [ngTemplateOutlet]="selectRow" [ngTemplateOutletContext]="{$implicit:row}"/></div>@for(column of visibleColumns();track column.id){<div role="cell" class="ui-table-cell" [class.ui-align-right]="column.align==='right'||column.type==='number'"><ng-container [ngTemplateOutlet]="cell" [ngTemplateOutletContext]="{$implicit:row,column:column}"/></div>}</div></cdk-virtual-scroll-viewport></div>
 }@else{
 <cdk-table [style.min-width]="tableWidth()" [dataSource]="pageRows()" [trackBy]="trackRow" [attr.aria-label]="label()">
 <ng-container cdkColumnDef="_select"><cdk-header-cell *cdkHeaderCellDef class="ui-select-cell"><ng-container [ngTemplateOutlet]="selectAll"/></cdk-header-cell><cdk-cell *cdkCellDef="let row" class="ui-select-cell"><ng-container [ngTemplateOutlet]="selectRow" [ngTemplateOutletContext]="{$implicit:row}"/></cdk-cell></ng-container>
 @for(column of visibleColumns();track column.id){<ng-container [cdkColumnDef]="column.id"><cdk-header-cell *cdkHeaderCellDef [attr.aria-sort]="ariaSort(column)" class="ui-table-cell" [class.ui-align-right]="column.align==='right'||column.type==='number'"><ng-container [ngTemplateOutlet]="heading" [ngTemplateOutletContext]="{$implicit:column}"/></cdk-header-cell><cdk-cell *cdkCellDef="let row" class="ui-table-cell" [class.ui-align-right]="column.align==='right'||column.type==='number'"><ng-container [ngTemplateOutlet]="cell" [ngTemplateOutletContext]="{$implicit:row,column:column}"/></cdk-cell></ng-container>}
 <cdk-header-row *cdkHeaderRowDef="columnIds();sticky:true" class="ui-table-row ui-table-heading"/>
 <cdk-row *cdkRowDef="let row;columns:columnIds()" class="ui-table-row" [attr.data-row-id]="rowKey()(row)" tabindex="0" (keydown)="rowKeydown($event,row)" (click)="rowClick.emit(row)"/>
 </cdk-table>}
 </div>
 @if(!virtual()){<nav class="ui-pagination" aria-label="Paginación"><label>Tamaño <select [value]="pageSize()" (change)="setPageSize($any($event.target).value)">@for(size of pageSizes;track size){<option [value]="size">{{size}}</option>}</select></label><button class="ui-button" [disabled]="currentPage()===0" (click)="page.set(currentPage()-1)">Anterior</button><span class="ui-numeric">{{currentPage()+1}} / {{pageCount()}}</span><button class="ui-button" [disabled]="currentPage()+1>=pageCount()" (click)="page.set(currentPage()+1)">Siguiente</button></nav>}
 }
 @if(selected().size){<div class="ui-batch" role="region" aria-label="Acciones en lote" appEnter><strong>{{selected().size}} seleccionados</strong><button class="ui-button" (click)="batchAction.emit(selectedRows())">Aplicar acción</button><button class="ui-button" (click)="clearSelection()">Limpiar selección</button></div>}
</div>
<ng-template #heading let-column><button class="ui-table-sort" [disabled]="column.sortable===false||column.type==='actions'" (click)="sort(column)">{{column.header}}@if(sortId()===column.id){<app-icon [name]="descending()?'sort-descending':'sort-ascending'"/>}</button></ng-template>
<ng-template #selectAll><input type="checkbox" aria-label="Seleccionar filas visibles" [checked]="allSelected()" [indeterminate]="someSelected()&&!allSelected()" (change)="toggleAll()"/></ng-template>
<ng-template #selectRow let-row><input type="checkbox" [attr.aria-label]="'Seleccionar '+rowKey()(row)" [checked]="selected().has(rowKey()(row))" (click)="$event.stopPropagation()" (change)="toggleRow(row)"/></ng-template>
<ng-template #cell let-row let-column="column">@switch(column.type){
 @case('date'){@if(value(row,column)!=null){<app-date-field [value]="dateValue(row,column)"/>}@else{—}}
 @case('badge'){@if(statusValue(row,column);as status){<app-status-badge uiStatus [status]="status" size="sm"/>}@else{—}}
 @case('user'){@if(userValue(row,column);as user){<app-user-chip [user]="user" size="sm"/>}@else{—}}
 @case('number'){<span class="ui-numeric">{{value(row,column)??'—'}}</span>}
 @case('actions'){<div class="ui-row-actions" (click)="$event.stopPropagation()" (keydown.escape)="closeMenu()"><button class="ui-icon-button" [attr.aria-label]="'Acciones de '+rowKey()(row)" [attr.aria-expanded]="menu()===rowKey()(row)" (click)="menu.set(menu()===rowKey()(row)?null:rowKey()(row))"><app-icon name="dots-three"/></button>@if(menu()===rowKey()(row)){<div class="ui-row-menu"><button class="ui-button" (click)="act('open',row)">Abrir</button><button class="ui-button" data-tone="danger" (click)="act('delete',row)">Eliminar</button></div>}</div>}
 @default{<button class="ui-row-link" (click)="$event.stopPropagation();rowClick.emit(row)">{{value(row,column)??'—'}}</button>}
}</ng-template>`})
export class DataTable<T> {
 rows=input.required<readonly T[]>();columns=input.required<readonly TableColumn<T>[]>();rowKey=input.required<(row:T)=>string>();label=input('Registros');density=input<'comfortable'|'compact'>('comfortable');virtual=input(false);loading=input(false);error=input<string|null>(null);
 rowClick=output<T>();rowAction=output<TableAction<T>>();batchAction=output<readonly T[]>();selectionChange=output<readonly T[]>();retry=output<void>();create=output<void>();
 rendered=signal<readonly T[]>([]);hidden=signal(new Set<string>());selected=signal(new Set<string>());sortId=signal('');descending=signal(false);page=signal(0);pageSize=signal(10);menu=signal<string|null>(null);root=viewChild<ElementRef<HTMLElement>>('root');private motion=inject(AnimationService);private generation=0;private didAnimate=false;private tweens:gsap.core.Tween[]=[];
 readonly skeletonRows=[0,1,2,3];readonly pageSizes=[10,25,50];rowHeight=computed(()=>this.density()==='compact'?40:52);
 visibleColumns=computed(()=>this.columns().filter(c=>!this.hidden().has(c.id)));columnIds=computed(()=>['_select',...this.visibleColumns().map(c=>c.id)]);tableWidth=computed(()=>'calc(var(--ui-cell-width) * '+this.visibleColumns().length+' + var(--space-10))');
 sorted=computed(()=>{const column=this.columns().find(c=>c.id===this.sortId());const rows=[...this.rendered()];if(!column)return rows;return rows.sort((a,b)=>{const av=this.comparable(column.accessor(a),column.type),bv=this.comparable(column.accessor(b),column.type);return (typeof av==='number'&&typeof bv==='number'?av-bv:String(av).localeCompare(String(bv),'es',{numeric:true}))*(this.descending()?-1:1);});});
 pageCount=computed(()=>Math.max(1,Math.ceil(this.sorted().length/this.pageSize())));currentPage=computed(()=>Math.min(this.page(),this.pageCount()-1));pageRows=computed(()=>this.sorted().slice(this.currentPage()*this.pageSize(),(this.currentPage()+1)*this.pageSize()));visibleRows=computed(()=>this.virtual()?this.sorted():this.pageRows());allSelected=computed(()=>this.visibleRows().length>0&&this.visibleRows().every(row=>this.selected().has(this.rowKey()(row))));someSelected=computed(()=>this.visibleRows().some(row=>this.selected().has(this.rowKey()(row))));selectedRows=computed(()=>this.rendered().filter(row=>this.selected().has(this.rowKey()(row))));
 rowKeydown(event:KeyboardEvent,row:T){if(event.target===event.currentTarget&&(event.key==='Enter'||event.key===' ')){event.preventDefault();this.rowClick.emit(row);}}
 trackRow=(_index:number,row:T)=>this.rowKey()(row);
 constructor(){
  effect(()=>{const rows=this.rows();const key=this.rowKey();const version=++this.generation;const ids=new Set(rows.map(key));const nodes=Array.from(this.root()?.nativeElement.querySelectorAll<HTMLElement>('[data-row-id]')??[]).filter(node=>!ids.has(node.dataset['rowId']!));
   const apply=()=>{if(version!==this.generation)return;this.rendered.set(rows);this.selected.update(set=>new Set([...set].filter(id=>ids.has(id))));};
   if(nodes.length){this.tweens.push(gsap.to(nodes,{height:0,minHeight:0,opacity:0,overflow:'hidden',duration:this.motion.reduced()?0:MOTION.base*.7,ease:MOTION.exit,onComplete:apply}));}else apply();
  });
  effect(()=>{this.rendered();const root=this.root();if(root&&!this.didAnimate&&!this.loading()){requestAnimationFrame(()=>{const rows=root.nativeElement.querySelectorAll('[data-row-id]');if(rows.length&&!this.didAnimate){this.didAnimate=true;this.tweens.push(this.motion.enter(Array.from(rows).slice(0,12),this.motion.reduced()?0:MOTION.stagger));}});}});
  inject(DestroyRef).onDestroy(()=>{this.generation++;this.tweens.forEach(t=>t.kill());});
 }
 private comparable(value:CellValue,type:string):string|number {if(value==null)return '';if(type==='date')return new Date(value as DateValue).getTime()||0;if(typeof value==='object')return value instanceof Date?value.getTime():value.name;return value;}
 value(row:T,column:TableColumn<T>){return column.accessor(row);}
 dateValue(row:T,column:TableColumn<T>):DateValue{return column.accessor(row) as DateValue;}
 statusValue(row:T,column:TableColumn<T>):EntityStatus|null{const value=column.accessor(row);return Object.values(EntityStatus).includes(value as EntityStatus)?value as EntityStatus:null;}
 userValue(row:T,column:TableColumn<T>):UiUser|null{const value=column.accessor(row);return typeof value==='object'&&value!==null&&'name' in value?value:null;}
 toggleColumn(id:string){this.hidden.update(set=>{const next=new Set(set);next.has(id)?next.delete(id):next.add(id);return next;});}
 sort(column:TableColumn<T>){if(column.sortable===false||column.type==='actions')return;this.descending.set(this.sortId()===column.id?!this.descending():false);this.sortId.set(column.id);this.page.set(0);}
 ariaSort(column:TableColumn<T>){return this.sortId()===column.id?this.descending()?'descending':'ascending':'none';}
 setPageSize(value:string){this.pageSize.set(Number(value));this.page.set(0);}
 toggleRow(row:T){const id=this.rowKey()(row);this.selected.update(set=>{const next=new Set(set);next.has(id)?next.delete(id):next.add(id);return next;});this.selectionChange.emit(this.selectedRows());}
 toggleAll(){const all=this.allSelected();this.selected.update(set=>{const next=new Set(set);for(const row of this.visibleRows()){const id=this.rowKey()(row);all?next.delete(id):next.add(id);}return next;});this.selectionChange.emit(this.selectedRows());}
 clearSelection(){this.selected.set(new Set());this.selectionChange.emit([]);}
 closeMenu(){const id=this.menu();const row=Array.from(this.root()?.nativeElement.querySelectorAll<HTMLElement>('[data-row-id]')??[]).find(node=>node.dataset['rowId']===id);row?.querySelector<HTMLButtonElement>('.ui-row-actions>button')?.focus();this.menu.set(null);}
 act(action:'open'|'delete',row:T){this.closeMenu();this.rowAction.emit({action,row});}
}




