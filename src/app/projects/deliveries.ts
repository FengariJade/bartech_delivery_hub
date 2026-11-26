import {Component,input} from '@angular/core';
import {Operations} from './operations';
@Component({selector:'app-project-deliveries',standalone:true,imports:[Operations],template:`<app-operations kind="deliveries" [reqId]="reqId()"/>`})
export class Screen {reqId=input<string>();}
