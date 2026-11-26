import {Component,input} from '@angular/core';
import {Operations} from './operations';
@Component({selector:'app-project-hours',standalone:true,imports:[Operations],template:`<app-operations kind="hours" [reqId]="reqId()"/>`})
export class Screen {reqId=input<string>();}
