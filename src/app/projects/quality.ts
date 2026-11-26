import {Component,input} from '@angular/core';
import {Operations} from './operations';
@Component({selector:'app-project-quality',standalone:true,imports:[Operations],template:`<app-operations kind="quality" [reqId]="reqId()"/>`})
export class Screen {reqId=input<string>();}
