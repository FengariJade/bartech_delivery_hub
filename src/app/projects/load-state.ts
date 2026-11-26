import {Component,input,output} from '@angular/core';
import {Skeleton,ErrorState,EmptyState} from '../shared/ui';
@Component({selector:'app-load-state',standalone:true,imports:[Skeleton,ErrorState,EmptyState],template:`@if(loading()){<app-skeleton variant="card"/><app-skeleton variant="row"/>}@else if(error()){<app-error-state [message]="error()!" (retry)="retry.emit()"/>}@else if(empty()){<app-empty-state title="Sin resultados" description="No hay datos para mostrar. Revisa los filtros o crea un registro."/>}@else{<ng-content/>}`})
export class LoadState {loading=input(false);error=input<string|null>(null);empty=input(false);retry=output<void>();}
