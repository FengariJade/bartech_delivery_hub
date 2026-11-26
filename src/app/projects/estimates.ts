import {Component,input} from '@angular/core';
import {Operations} from './operations';
@Component({selector:'app-project-estimates',standalone:true,imports:[Operations],template:`<app-operations kind="estimates" [reqId]="reqId()"/>`})
export class Screen {reqId=input<string>();}
