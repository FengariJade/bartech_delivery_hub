import {Injectable,signal} from '@angular/core';
@Injectable({providedIn:'root'}) export class ThemeService { theme=signal(document.documentElement.dataset['theme']||'light'); set(value:string){this.theme.set(value);document.documentElement.dataset['theme']=value;try{localStorage.setItem('theme',value)}catch{}} }
