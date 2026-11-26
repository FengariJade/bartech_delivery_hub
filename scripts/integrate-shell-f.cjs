const fs=require('fs');const p='src/app/layout/shell.ts';let s=fs.readFileSync(p,'utf8');
s=s.replace('Component,inject,signal','Component,inject,signal,computed');
s=`import {AuthService} from '../core/auth.service';
import {PermissionService} from '../core/permission.service';
import {ConfirmService} from '../shared/ui/confirm-dialog/confirm.service';
import {AnimationService} from '../core/animation.service';
import {Modal} from '../shared/overlays';
import {GuardedModal} from '../shared/ui/guarded-modal';
`+s;
s=s.replace("selector:'app-root'","selector:'app-shell'").replace('EnterDirective,StatusBadge],template','EnterDirective,StatusBadge,Modal,GuardedModal],template');
s=s.replace('@for(item of rail;', '@for(item of rail();').replace('routerLink="/"','routerLink="/home"');
s=s.replaceAll('<span class="avatar user">AC</span>','<button class="avatar user" aria-label="Menú de usuario" [attr.aria-expanded]="avatarOpen()" (click)="avatarOpen.set(!avatarOpen())">{{initials()}}</button>');
s=s.replace('Alex Carter<small>Administrador</small>','{{auth.user()?.name}}<small>{{permissions.globalRole()?.name}}</small>');
s=s.replace("nav.url()===item[2]","nav.url().startsWith(item[2])");
s=s.replace('</main>`','</main>@if(avatarOpen()){<div class="f-avatar-menu" appFloat (keydown.escape)="avatarOpen.set(false)"><strong>{{auth.user()?.name}}</strong><small>{{auth.user()?.email}}</small><span class="f-pill">{{permissions.globalRole()?.name}}</span><a routerLink="/profile" (click)="avatarOpen.set(false)">Mi perfil</a><button (click)="theme.set(theme.theme()===\'dark\'?\'light\':\'dark\')">Preferencias (tema)</button><hr/><button class="f-danger" (click)="logout()">Cerrar sesión</button></div>}@if(auth.warning()){<app-modal appGuardedModal><h2>Tu sesión está por terminar</h2><p>Se cerrará por inactividad en {{auth.remaining()}} segundos.</p><button class="primary-button" (click)="auth.keepAlive()">Seguir conectado</button></app-modal>}`');
const start=s.indexOf('export class Shell');
s=s.slice(0,start)+`export class Shell {
 nav=inject(NavigationService);auth=inject(AuthService);permissions=inject(PermissionService);theme=inject(ThemeService);confirm=inject(ConfirmService);motion=inject(AnimationService);
 searchOpen=signal(false);notice=signal(false);query=signal('');avatarOpen=signal(false);initials=computed(()=>this.auth.user()?.name.split(' ').map(n=>n[0]).slice(0,2).join('')??'');
 rail=computed(()=>[['house','Home','/home'],...(this.permissions.can('projects','view',undefined,'')?[['stack','Proyectos y Clientes','/projects']]:[]),...(!this.permissions.isClient()&&this.permissions.can('users','view',undefined,'')?[['users','Usuarios','/users']]:[]),...(!this.permissions.isClient()&&(this.permissions.can('roles','view',undefined,'')||this.permissions.can('accounts','view',undefined,''))?[['gear','Configuración',this.permissions.can('roles','view',undefined,'')?'/settings/roles':'/settings/accounts']]:[])]);
 async logout(){if(document.querySelector('.modal-backdrop')&&!await this.confirm.confirm({title:'Cerrar sesión',summary:'Puede haber formularios abiertos. Los cambios sin guardar se perderán.',confirmLabel:'Cerrar sesión'}))return;const el=document.querySelector('app-shell');if(el)await this.motion.routeExit(el);await this.auth.logout();}
}
`;
fs.writeFileSync(p,s);
