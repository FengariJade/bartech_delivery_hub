import {Component,input,output} from '@angular/core';
import {AppIcon} from '../../components';
@Component({selector:'app-error-state',standalone:true,imports:[AppIcon],template:`<div class="ui-state" role="alert"><span class="ui-state-icon" data-tone="danger"><app-icon name="warning-octagon"/></span><h3>{{message()}}</h3><p>{{guidance()}}</p><button class="ui-button" (click)="retry.emit()"><app-icon name="arrow-clockwise"/>Reintentar</button></div>`})
export class ErrorState {message=input('No pudimos cargar los datos');guidance=input('Comprueba tu conexión y vuelve a intentarlo.');retry=output<void>();}
