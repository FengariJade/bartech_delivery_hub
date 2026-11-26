import {DestroyRef,Injectable,InjectionToken,computed,inject,isDevMode,signal} from '@angular/core';
import {CanActivateFn,Router} from '@angular/router';
import {HttpInterceptorFn} from '@angular/common/http';
import {catchError,throwError} from 'rxjs';
import {GlobalStore} from '../global/store';
import {ToastService} from '../shared/ui/toast/toast.service';
export interface Session {token:string;userId:string;expires:number}
export interface AuthProvider {login(email:string,password:string):Promise<Session>;restore(token:Session):Promise<Session|null>;logout():Promise<void>}
@Injectable({providedIn:'root'}) export class MockAuthProvider implements AuthProvider {
 store=inject(GlobalStore);
 async login(email:string,password:string){const user=this.store.users().find(u=>u.email.toLowerCase()===email.trim().toLowerCase());if(!isDevMode()||password!=='Demo2026!'||!user||user.status!=='Activo'||this.store.accounts()[user.id]?.blocked)throw Error('Correo o contraseña incorrectos.');return {token:crypto.randomUUID(),userId:user.id,expires:Date.now()+8*60*60*1000};}
 async restore(session:Session){return session&&typeof session.token==='string'&&session.token.length>=32&&session.expires>Date.now()&&this.store.users().some(u=>u.id===session.userId&&u.status==='Activo')&&!this.store.accounts()[session.userId]?.blocked?session:null}
 async logout(){}
}
export const AUTH_PROVIDER=new InjectionToken<AuthProvider>('AuthProvider',{providedIn:'root',factory:()=>inject(MockAuthProvider)});
@Injectable({providedIn:'root'}) export class AuthService {
 private provider=inject(AUTH_PROVIDER);private store=inject(GlobalStore);private router=inject(Router);private toast=inject(ToastService);
 readonly session=signal<Session|null>(null);readonly status=signal<'loading'|'authenticated'|'unauthenticated'>('loading');readonly user=computed(()=>this.store.users().find(u=>u.id===this.session()?.userId)??null);readonly isAuthenticated=computed(()=>this.status()==='authenticated'&&!!this.user());
 readonly forceExit=signal(false);readonly attempts=signal(0);readonly blockedUntil=signal(0);readonly lastActivity=signal(Date.now());readonly now=signal(Date.now());readonly idleMinutes=signal(30);readonly remaining=computed(()=>Math.max(0,Math.ceil((this.lastActivity()+this.idleMinutes()*60000-this.now())/1000)));readonly warning=computed(()=>this.isAuthenticated()&&this.remaining()<=120);private resets=new Set<()=>void>();private restore?:Promise<void>;
 registerReset(callback:()=>void){this.resets.add(callback);return ()=>this.resets.delete(callback)}
 constructor(){const activity=()=>{if(!this.warning())this.keepAlive()};for(const event of ['pointerdown','keydown'])document.addEventListener(event,activity,{passive:true});const timer=setInterval(()=>{this.now.set(Date.now());if(this.isAuthenticated()&&(!this.remaining()||this.session()!.expires<=Date.now()||this.user()?.status!=='Activo'||this.store.accounts()[this.user()!.id]?.blocked))void this.logout('Tu sesión expiró')},1000);inject(DestroyRef).onDestroy(()=>{clearInterval(timer);for(const event of ['pointerdown','keydown'])document.removeEventListener(event,activity)})}
 keepAlive(){this.lastActivity.set(Date.now());this.now.set(Date.now())}
 async login(email:string,password:string,remember:boolean){if(Date.now()<this.blockedUntil())throw Error('Demasiados intentos. Espera un minuto antes de volver a intentar.');this.status.set('loading');try{const session=await this.provider.login(email,password);this.session.set(session);sessionStorage.removeItem('bartech-session');localStorage.removeItem('bartech-session');(remember?localStorage:sessionStorage).setItem('bartech-session',JSON.stringify(session));this.attempts.set(0);this.keepAlive();this.status.set('authenticated')}catch(e){this.attempts.update(n=>n+1);if(this.attempts()>=5){this.blockedUntil.set(Date.now()+60000);this.attempts.set(0)}this.status.set('unauthenticated');throw e}}
 restoreSession(){return this.restore??=this.doRestore()}
 private async doRestore(){try{const raw=sessionStorage.getItem('bartech-session')??localStorage.getItem('bartech-session');this.session.set(raw?await this.provider.restore(JSON.parse(raw)):null)}catch{this.session.set(null)}finally{if(!this.session()){sessionStorage.removeItem('bartech-session');localStorage.removeItem('bartech-session')}this.status.set(this.session()?'authenticated':'unauthenticated')}}
 async logout(message='Sesión cerrada'){this.forceExit.set(true);try{await this.provider.logout();this.session.set(null);this.status.set('unauthenticated');sessionStorage.removeItem('bartech-session');localStorage.removeItem('bartech-session');for(const reset of this.resets)reset();this.idleMinutes.set(30);await this.router.navigate(['/login']);this.toast.info(message)}finally{this.forceExit.set(false)}}
}
export function safeReturnUrl(value:string|null){return value?.startsWith('/')&&!value.startsWith('//')&&!value.startsWith('/login')&&!value.includes('\\')?value:'/home'}
export const authGuard:CanActivateFn=async(_,state)=>{const auth=inject(AuthService),router=inject(Router);await auth.restoreSession();return auth.isAuthenticated()||router.createUrlTree(['/login'],{queryParams:{returnUrl:state.url}})};
export const guestGuard:CanActivateFn=async()=>{const auth=inject(AuthService),router=inject(Router);await auth.restoreSession();return !auth.isAuthenticated()||router.createUrlTree(['/home'])};
export const authInterceptor:HttpInterceptorFn=(request,next)=>{const auth=inject(AuthService);const url=new URL(request.url,location.origin);const token=auth.session()?.token;return next(token&&url.origin===location.origin?request.clone({setHeaders:{Authorization:'Bearer '+token}}):request).pipe(catchError(error=>{if(error.status===401&&auth.isAuthenticated())void auth.logout('Tu sesión expiró');return throwError(()=>error)}))};
