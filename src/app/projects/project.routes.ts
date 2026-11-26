import {phaseCExit} from './phase-c-exit';
import {Routes} from '@angular/router';
import {projectResolver,sectionExit} from './project-layout';
export const PROJECT_ROUTES:Routes=[{path:'projects',loadComponent:()=>import('./project-layout').then(m=>m.Projects)},{path:'projects/:id',loadComponent:()=>import('./project-layout').then(m=>m.ProjectLayout),resolve:{project:projectResolver},runGuardsAndResolvers:'pathParamsChange',canDeactivate:[sectionExit],children:[
 {path:'',pathMatch:'full',redirectTo:'summary'},
 {path:'summary',loadComponent:()=>import('./summary').then(m=>m.Screen),canDeactivate:[phaseCExit,sectionExit]},
 {path:'contract',loadComponent:()=>import('./contract').then(m=>m.Screen),canDeactivate:[phaseCExit,sectionExit]},
 {path:'requirements',loadComponent:()=>import('./requirements').then(m=>m.Screen),canDeactivate:[phaseCExit,sectionExit]},
 {path:'requirements/:reqId',loadComponent:()=>import('./requirement-detail').then(m=>m.Screen),canDeactivate:[phaseCExit,sectionExit]},
 {path:'estimates',loadComponent:()=>import('./estimates').then(m=>m.Screen),canDeactivate:[phaseCExit,sectionExit]},
 {path:'hours',loadComponent:()=>import('./hours').then(m=>m.Screen),canDeactivate:[phaseCExit,sectionExit]},
 {path:'development',loadComponent:()=>import('./development').then(m=>m.Screen),canDeactivate:[phaseCExit,sectionExit]},
 {path:'quality',loadComponent:()=>import('./quality').then(m=>m.Screen),canDeactivate:[phaseCExit,sectionExit]},
 {path:'deliveries',loadComponent:()=>import('./deliveries').then(m=>m.Screen),canDeactivate:[phaseCExit,sectionExit]},
 {path:'closing',loadComponent:()=>import('./closing').then(m=>m.Screen),canDeactivate:[phaseCExit,sectionExit]},
 {path:'files',loadComponent:()=>import('./files').then(m=>m.Screen),canDeactivate:[phaseCExit,sectionExit]},
 {path:'communications',loadComponent:()=>import('./communications').then(m=>m.Screen),canDeactivate:[phaseCExit,sectionExit]},
 {path:'members',loadComponent:()=>import('./members').then(m=>m.Screen),canDeactivate:[phaseCExit,sectionExit]},
 {path:'audit',loadComponent:()=>import('./audit').then(m=>m.Screen),canDeactivate:[phaseCExit,sectionExit]},
 {path:'settings',loadComponent:()=>import('./settings').then(m=>m.Screen),canDeactivate:[phaseCExit,sectionExit]},
 {path:'**',loadComponent:()=>import('./project-layout').then(m=>m.NotFound),canDeactivate:[phaseCExit,sectionExit]}]}];

