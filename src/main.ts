import {Component,inject,isDevMode,provideZonelessChangeDetection} from '@angular/core';
import {bootstrapApplication} from '@angular/platform-browser';
import {provideRouter,RouterOutlet,Routes} from '@angular/router';
import {provideHttpClient,withInterceptors} from '@angular/common/http';
import {AuthService,authGuard,guestGuard,authInterceptor} from './app/core/auth.service';
import {permissionGuard} from './app/core/permission.service';
import {Skeleton} from './app/shared/ui/skeleton/skeleton';
import {phaseCExit} from './app/projects/phase-c-exit';
import {Shell} from './app/layout/shell';
import {Dashboard} from './app/features/dashboard';
import {PROJECT_ROUTES} from './app/projects/project.routes';
const routes:Routes=[{path:'login',canActivate:[guestGuard],loadComponent:()=>import('./app/global/login').then(m=>m.Login)},{path:'',component:Shell,canActivate:[authGuard],canActivateChild:[authGuard],children:[
 {path:'',pathMatch:'full',redirectTo:'home'},
 {path:'home',loadComponent:()=>import('./app/global/home').then(m=>m.HomePage)},
 {path:'home/my-work',loadComponent:()=>import('./app/global/home').then(m=>m.MyWorkPage)},
 {path:'profile',canDeactivate:[phaseCExit],loadComponent:()=>import('./app/global/settings').then(m=>m.ProfilePage)},
 {path:'projects',canActivate:[permissionGuard],data:{resource:'projects'},loadComponent:()=>import('./app/global/projects').then(m=>m.ProjectsPage)},
 {...PROJECT_ROUTES[1],canActivate:[permissionGuard],data:{resource:'projects'},canActivateChild:[permissionGuard]},
 {path:'clients',canActivate:[permissionGuard],data:{resource:'clients'},loadComponent:()=>import('./app/global/people').then(m=>m.ClientsPage)},
 {path:'users',canActivate:[permissionGuard],data:{resource:'users'},loadComponent:()=>import('./app/global/people').then(m=>m.UsersPage)},
 {path:'users/:userId',canActivate:[permissionGuard],data:{resource:'users'},loadComponent:()=>import('./app/global/people').then(m=>m.UserDetail)},
 {path:'settings/roles',canActivate:[permissionGuard],canDeactivate:[phaseCExit],data:{resource:'roles'},loadComponent:()=>import('./app/global/settings').then(m=>m.RolesPage)},
 {path:'settings/accounts',canActivate:[permissionGuard],data:{resource:'accounts'},loadComponent:()=>import('./app/global/settings').then(m=>m.AccountsPage)},
 ...(isDevMode()?[{path:'dev/components',loadComponent:()=>import('./app/dev/components-gallery').then(m=>m.ComponentsGallery)}]:[]),
 {path:'**',loadComponent:()=>import('./app/projects/project-layout').then(m=>m.NotFound)}]}];
@Component({selector:'app-root',standalone:true,imports:[RouterOutlet,Skeleton],template:`@if(auth.status()==='loading'&&!auth.session()){<div class="f-shell-loading"><app-skeleton variant="row"/><app-skeleton variant="card"/><app-skeleton variant="card"/></div>}<router-outlet/>`}) class App {auth=inject(AuthService);constructor(){void this.auth.restoreSession()}}
bootstrapApplication(App,{providers:[provideZonelessChangeDetection(),provideHttpClient(withInterceptors([authInterceptor])),provideRouter(routes)]}).catch(console.error);
