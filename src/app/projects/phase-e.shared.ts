import {HoursDistribution} from '../shared/ui/hours-distribution';
import {TableTemplates} from '../shared/ui/table-templates';
import {OperationalMotion} from '../shared/ui/operational-motion';
import {PageHeader,Tabs} from '../shared/page-header';
import {Card,AppIcon,SegmentedProgress} from '../shared/components';
import {ListTemplate,WizardTemplate,SettingsTemplate} from '../shared/templates/screen-templates';
import {Modal} from '../shared/overlays';
import {GuardedModal} from '../shared/ui/guarded-modal';
import {EnterDirective} from '../core/animation.service';
import {StatusBadge,UserChip,UserStamp,DateField,HoursBar,VersionTag,BalanceMeter,ApprovalStamp,EvidenceList,ActivityTimeline,AlertBanner,AlertBadge,DataTable,Drawer,EmptyState} from '../shared/ui';
import {LoadState} from './load-state';
export const E_UI=[HoursDistribution,TableTemplates,OperationalMotion,PageHeader,Tabs,Card,AppIcon,SegmentedProgress,ListTemplate,WizardTemplate,SettingsTemplate,Modal,GuardedModal,EnterDirective,StatusBadge,UserChip,UserStamp,DateField,HoursBar,VersionTag,BalanceMeter,ApprovalStamp,EvidenceList,ActivityTimeline,AlertBanner,AlertBadge,DataTable,Drawer,EmptyState,LoadState];
export function downloadText(name:string,content:string,type='text/plain;charset=utf-8'){const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),0);}
/** Print uses native PDF output, preserving selectable text. Content is inserted as text, never HTML. */
export function printDocument(title:string,lines:string[]){const w=window.open('','_blank');if(!w)return;w.document.title=title;const h=w.document.createElement('h1');h.textContent=title;w.document.body.append(h);for(const line of lines){const p=w.document.createElement('p');p.textContent=line;w.document.body.append(p);}w.document.close();w.focus();w.print();}
