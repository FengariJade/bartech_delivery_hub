var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __decorateClass = (decorators, target, key, kind) => {
  var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc(target, key) : target;
  for (var i = decorators.length - 1, decorator; i >= 0; i--)
    if (decorator = decorators[i])
      result = (kind ? decorator(target, key, result) : decorator(result)) || result;
  if (kind && result) __defProp(target, key, result);
  return result;
};

// src/app/projects/phase-e.services.ts
import { Injectable as Injectable3, computed as computed3, inject as inject2, signal as signal3 } from "@angular/core";

// src/app/projects/project-context.service.ts
import { computed, Injectable, signal } from "@angular/core";
var MODALITY_LABELS = { bolsa_horas: "Bolsa de horas", software_factory: "Software factory", precio_fijo: "Precio fijo", soporte_mensual: "Soporte mensual", mantenimiento_evolutivo: "Mantenimiento evolutivo" };
var ACCESS = {
  Admin: ["summary", "contract", "requirements", "estimates", "hours", "development", "quality", "deliveries", "closing", "files", "communications", "members", "audit", "settings"],
  "Gerente de servicio": ["summary", "contract", "requirements", "estimates", "hours", "development", "quality", "deliveries", "closing", "files", "communications", "members", "audit", "settings"],
  "L\xEDder t\xE9cnico": ["closing", "summary", "requirements", "estimates", "hours", "development", "quality", "deliveries", "files", "communications", "members"],
  Desarrollador: ["summary", "requirements", "hours", "development", "files", "communications"],
  QA: ["summary", "requirements", "hours", "development", "quality", "deliveries", "files", "communications"],
  Comercial: ["closing", "summary", "contract", "requirements", "estimates", "files", "communications"],
  Finanzas: ["summary", "contract", "hours", "closing", "files", "audit"],
  "Cliente solicitante": ["summary", "requirements", "deliveries", "files", "communications"],
  "Cliente aprobador": ["summary", "contract", "requirements", "estimates", "deliveries", "closing", "files", "communications"]
};
var ProjectContextService = class {
  saved = signal({});
  rememberProject() {
    const project = this.project(), client = this.client();
    if (project && client) this.saved.update((s) => ({ ...s, [project.id]: { project: structuredClone(project), client: structuredClone(client) } }));
  }
  deleted = signal([]);
  deleteCurrent() {
    const id = this.project()?.id;
    if (id) this.deleted.update((ids) => [...ids, id]);
    this.project.set(null);
  }
  project = signal(null);
  client = signal(null);
  contract = signal(null);
  role = signal("Gerente de servicio");
  modality = computed(() => this.contract()?.modality ?? "bolsa_horas");
  modalityLabel = computed(() => MODALITY_LABELS[this.modality()]);
  isClientRole = computed(() => this.role().startsWith("Cliente"));
  canSee = computed(() => {
    const allowed = ACCESS[this.role()];
    return (section) => allowed.includes(section);
  });
  filters = signal({});
  load(id) {
    this.clear();
    if (this.deleted().includes(id) || !["erp-corporativo", "atlas", "1"].includes(id)) return false;
    this.project.set({ id, name: "ERP Corporativo", startDate: "2026-09-01", endDate: "2027-02-28", progress: 48, status: "En curso", phases: [{ name: "Descubrimiento", status: "completed" }, { name: "Dise\xF1o", status: "completed" }, { name: "Desarrollo", status: "active" }, { name: "Validaci\xF3n", status: "pending" }, { name: "Entrega", status: "pending" }] });
    this.client.set({ name: "Empresa ABC", type: "empresa", email: "proyectos@empresaabc.example", phone: "+51 900 000 000" });
    this.contract.set({ modality: "bolsa_horas", startDate: "2026-09-01", endDate: "2027-02-28", version: 1 });
    const saved = this.saved()[id];
    if (saved) {
      this.project.set(structuredClone(saved.project));
      this.client.set(structuredClone(saved.client));
    }
    return true;
  }
  setModality(modality) {
    this.contract.update((c) => c ? { ...c, modality } : null);
  }
  setFilter(key, value) {
    this.filters.update((filters) => ({ ...filters, [key]: value }));
  }
  clear() {
    this.project.set(null);
    this.client.set(null);
    this.contract.set(null);
    this.filters.set({});
    this.role.set("Gerente de servicio");
  }
};
ProjectContextService = __decorateClass([
  Injectable({ providedIn: "root" })
], ProjectContextService);

// src/app/projects/phase-c.services.ts
import { Injectable as Injectable2, computed as computed2, inject, signal as signal2 } from "@angular/core";
var WORKFLOW = ["Recibido", "En an\xE1lisis", "Estimado", "Aprobado", "En desarrollo", "En QA", "Entregado", "Conformidad"];
var TYPES = ["Incidencia", "Bug", "Soporte", "Mejora", "Nuevo desarrollo", "Cambio de alcance", "Consulta t\xE9cnica", "Mantenimiento"];
var TEAM = ["Ana Torres", "Luis Mendoza", "Carla Ruiz", "Diego Ramos", "Luc\xEDa P\xE9rez", "Mario Soto"].map((name, i) => ({ id: String(i), name, role: ["Gerente de servicio", "L\xEDder t\xE9cnico", "Desarrollador", "QA", "Comercial", "Finanzas"][i] }));
var MockResource = class {
  loading = signal2(false);
  error = signal2(null);
  async reload() {
    this.loading.set(true);
    this.error.set(null);
    try {
      await Promise.resolve();
    } catch {
      this.error.set("No pudimos cargar los datos.");
    } finally {
      this.loading.set(false);
    }
  }
};
var PhasePermissions = class {
  context = inject(ProjectContextService);
  create = computed2(() => this.context.canSee()("requirements") && !["QA"].includes(this.context.role()));
  manage = computed2(() => ["Admin", "Gerente de servicio", "L\xEDder t\xE9cnico"].includes(this.context.role()));
  amend = computed2(() => ["Admin", "Gerente de servicio", "Comercial"].includes(this.context.role()));
  internal = computed2(() => !this.context.isClientRole());
  canTransition(status) {
    const role = this.context.role();
    if (this.manage()) return true;
    if (status === "Aprobado") return role === "Cliente aprobador";
    if (status === "En QA") return role === "Desarrollador";
    if (status === "Entregado") return role === "QA";
    if (status === "Conformidad") return role === "Cliente aprobador";
    return false;
  }
};
PhasePermissions = __decorateClass([
  Injectable2({ providedIn: "root" })
], PhasePermissions);
function seeds() {
  return Array.from({ length: 12 }, (_, i) => {
    const n = i === 11 ? 152 : 140 + i;
    const id = `REQ-2026-${String(n).padStart(4, "0")}`;
    const owner = TEAM[i % 6];
    return { id, title: n === 148 ? "Correcci\xF3n de m\xF3dulo de facturaci\xF3n" : ["Acceso al portal", "Integraci\xF3n contable", "Reporte de ventas", "Actualizaci\xF3n de permisos", "Conciliaci\xF3n bancaria", "Optimizaci\xF3n de consultas", "Carga de cat\xE1logos", "Migraci\xF3n de reportes", "Facturaci\xF3n", "Notificaciones", "Cierre de periodo", "Documentaci\xF3n API"][i], description: "Revisar el comportamiento del sistema, aplicar la soluci\xF3n y validar los criterios de aceptaci\xF3n con el solicitante.", type: n === 148 ? "Bug" : TYPES[i % 8], priority: n === 148 ? "Alta" : ["Alta", "Media", "Baja"][i % 3], channel: ["Correo", "Portal", "Manual", "API"][i % 4], status: n === 148 ? "En desarrollo" : WORKFLOW[i % 8], estimated: 8, actual: n === 148 ? 6.5 : i / 2, approved: 4, billable: 3, owner, requester: "Mar\xEDa G\xF3mez", impact: "Alto", urgency: "Alta", system: "ERP", environment: "Producci\xF3n", criteria: ["El flujo afectado funciona sin errores.", "Las pruebas de regresi\xF3n est\xE1n aprobadas.", "El solicitante valida el resultado."], evidence: n === 148 ? [{ id: "branch", kind: "log", name: "Rama fix/REQ-2026-0148", author: owner, date: "2026-11-05" }, ...["a1b2c3", "d4e5f6", "a7b8c9"].map((hash) => ({ id: hash, kind: "commit", name: "Commit " + hash, author: owner, date: "2026-11-05" })), { id: "pr", kind: "pr", name: "PR #248", author: owner, date: "2026-11-05" }, { id: "test", kind: "test", name: "Pruebas unitarias aprobadas", author: TEAM[3], date: "2026-11-05" }] : [], created: "2026-11-01", modified: "2026-11-05", deadline: n === 148 ? new Date(Date.now() + 3 * 36e5).toISOString() : "2026-11-" + String(6 + i % 7).padStart(2, "0") + "T17:00:00-05:00", approvedAt: i >= 3 ? "2026-11-03" : void 0, version: 1, activities: [{ id: id + "-created", text: "Requerimiento recibido por " + ["Correo", "Portal", "Manual", "API"][i % 4], date: "2026-11-01", author: TEAM[0] }, { id: id + "-updated", text: "Clasificaci\xF3n y responsable actualizados", date: "2026-11-05", author: owner }], blocked: i === 2 };
  });
}
var RequirementsService = class extends MockResource {
  audit = inject(AuditService);
  settings = inject(ProjectSettingsService);
  permissions = inject(PhasePermissions);
  context = inject(ProjectContextService);
  repositories = signal2({});
  filterStore = signal2({});
  key = computed2(() => this.context.project()?.id ?? "erp-corporativo");
  items = computed2(() => this.repositories()[this.key()] ?? this.seed);
  seed = seeds();
  filters = computed2(() => this.filterStore()[this.key()] ?? { search: "", channel: "", type: "", priority: "", saved: "Todos" });
  view = signal2("table");
  newest = signal2("");
  filtered = computed2(() => {
    const f = this.filters();
    const now = /* @__PURE__ */ new Date();
    const end = new Date(now);
    end.setDate(now.getDate() + (7 - now.getDay()) % 7);
    end.setHours(23, 59, 59, 999);
    return this.items().filter((r) => (!f.channel || r.channel === f.channel) && (!f.type || r.type === f.type) && (!f.priority || r.priority === f.priority) && (r.id + " " + r.title).toLowerCase().includes(f.search.toLowerCase()) && (f.saved !== "Mis tickets" || r.owner.id === "0") && (f.saved !== "Pendientes de aprobaci\xF3n" || r.status === "Estimado") && (f.saved !== "Vencen esta semana" || new Date(r.deadline) >= now && new Date(r.deadline) <= end));
  });
  setFilter(key, value) {
    this.filterStore.update((s) => ({ ...s, [this.key()]: { ...this.filters(), [key]: value } }));
  }
  write(rows) {
    for (const old2 of this.items()) {
      const next = rows.find((r) => r.id === old2.id);
      if (!next || JSON.stringify(old2) !== JSON.stringify(next)) this.audit.append(next?.status === "Conformidad" ? "conformidad" : next?.status === "Aprobado" ? "aprobaci\xF3n" : "requerimiento", old2.id + " \xB7 " + (next ? "Requerimiento actualizado" : "Requerimiento eliminado"), JSON.stringify(old2), next ? JSON.stringify(next) : "Eliminado", old2.id);
    }
    this.repositories.update((s) => ({ ...s, [this.key()]: rows }));
  }
  requestApproval(id) {
    const r = this.items().find((x) => x.id === id);
    if (!r || r.status !== "Estimado" || !this.permissions.manage()) return false;
    this.write(this.items().map((x) => x.id === id ? { ...x, approvalRequested: true, modified: (/* @__PURE__ */ new Date()).toISOString(), activities: [...x.activities, { id: crypto.randomUUID(), date: (/* @__PURE__ */ new Date()).toISOString(), author: TEAM[0], text: "Aprobaci\xF3n solicitada para la estimaci\xF3n v" + x.version }] } : x));
    return true;
  }
  label(status) {
    return this.settings.current().workflowLabels[status] ?? status;
  }
  workflow = computed2(() => this.settings.current().workflow.map((label) => WORKFLOW.find((key) => this.label(key) === label)).filter((key) => key !== void 0));
  allowed(r) {
    const configured = this.settings.current().transitions[this.label(r.status)] ?? [];
    return WORKFLOW.filter((key) => configured.includes(this.label(key)));
  }
  next(r) {
    return this.allowed(r)[0];
  }
  transition(id, status) {
    const r = this.items().find((x) => x.id === id);
    if (!r) return "El requerimiento ya no existe.";
    if (!this.permissions.canTransition(status)) return "Tu rol no permite esta transici\xF3n.";
    if (!this.allowed(r).includes(status)) return "El flujo exige avanzar al siguiente estado: " + (this.next(r) ?? "flujo completado") + ".";
    if (r.blocked) return "Resuelve el bloqueo antes de avanzar.";
    if (status === "Aprobado" && r.estimated <= 0) return "Se necesita una estimaci\xF3n vigente.";
    this.write(this.items().map((x) => x.id === id ? { ...x, status, modified: (/* @__PURE__ */ new Date()).toISOString(), approvedAt: status === "Aprobado" ? (/* @__PURE__ */ new Date()).toISOString() : x.approvedAt, deliveredAt: status === "Entregado" ? (/* @__PURE__ */ new Date()).toISOString() : x.deliveredAt, acceptedAt: status === "Conformidad" ? (/* @__PURE__ */ new Date()).toISOString() : x.acceptedAt, activities: [...x.activities, { id: crypto.randomUUID(), date: (/* @__PURE__ */ new Date()).toISOString(), author: TEAM[0], text: "Cambio de estado", previous: x.status, next: status }] } : x));
    return null;
  }
  create(draft) {
    if (!this.permissions.create()) throw new Error("Tu rol no permite crear requerimientos.");
    if (!draft.title.trim() || !draft.description.trim() || !draft.requester.trim() || !draft.criteria.length) throw new Error("Completa los campos obligatorios.");
    const n = Math.max(152, ...this.items().map((r2) => Number(r2.id.split("-").at(-1)))) + 1;
    const id = "REQ-2026-" + String(n).padStart(4, "0");
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const r = { ...draft, id, status: "Recibido", estimated: 0, actual: 0, approved: 0, billable: 0, owner: TEAM[1], created: now, modified: now, deadline: new Date(Date.now() + 864e5).toISOString(), version: 1, activities: [{ id: crypto.randomUUID(), text: "Requerimiento creado", date: now, author: TEAM[0] }], blocked: false };
    this.write([r, ...this.items()]);
    this.newest.set(id);
    return r;
  }
  updateBatch(ids, changes) {
    if (!this.permissions.manage()) return false;
    this.write(this.items().map((r) => ids.includes(r.id) ? { ...r, ...changes, modified: (/* @__PURE__ */ new Date()).toISOString(), activities: [...r.activities, { id: crypto.randomUUID(), date: (/* @__PURE__ */ new Date()).toISOString(), author: TEAM[0], text: changes.owner ? "Responsable asignado a " + changes.owner.name : "Prioridad actualizada a " + changes.priority }] } : r));
    return true;
  }
  remove(id) {
    if (!this.permissions.manage()) return false;
    this.write(this.items().filter((r) => r.id !== id));
    return true;
  }
};
RequirementsService = __decorateClass([
  Injectable2({ providedIn: "root" })
], RequirementsService);
var CONTRACT_SEED = [{ version: 1, hours: 160, start: "2026-07-01", end: "2027-06-30", rate: 80, scope: "Soporte y evoluci\xF3n del ERP", reason: "Contrato inicial", date: "2026-07-01", author: TEAM[4] }, { version: 2, hours: 200, start: "2026-07-01", end: "2027-06-30", rate: 80, scope: "Soporte y evoluci\xF3n del ERP", reason: "Ampliaci\xF3n de bolsa", previous: "160 h", next: "200 h", date: "2026-09-01", author: TEAM[0] }];
var ContractService = class extends MockResource {
  audit = inject(AuditService);
  context = inject(ProjectContextService);
  permissions = inject(PhasePermissions);
  store = signal2({});
  versions = computed2(() => this.store()[this.context.project()?.id ?? ""] ?? CONTRACT_SEED);
  current = computed2(() => this.versions().at(-1));
  reserved = signal2(40);
  consumed = signal2(118);
  available = computed2(() => this.current().hours - this.reserved() - this.consumed());
  history = computed2(() => this.versions().map((v) => ({ id: String(v.version), date: v.date, text: "v" + v.version + " \xB7 " + v.reason, author: v.author, previous: v.previous, next: v.next })));
  monthly = signal2([12, 19, 25, 28, 34]);
  status = computed2(() => {
    const days = (new Date(this.current().end).getTime() - Date.now()) / 864e5;
    return days < 0 ? "Vencido" : days < 30 ? "Por vencer" : "Vigente";
  });
  syncContext() {
    const current = this.current();
    this.context.contract.update((c) => c ? { ...c, startDate: current.start, endDate: current.end, version: current.version } : c);
    this.context.project.update((p) => p ? { ...p, startDate: current.start, endDate: current.end, progress: 62 } : p);
  }
  append(change) {
    if (!this.permissions.amend()) throw new Error("Tu rol no permite registrar adendas.");
    if (change.hours < this.reserved() + this.consumed() || !change.reason.trim() || !change.scope.trim() || change.rate <= 0 || change.end < this.current().start) throw new Error("Revisa horas, vigencia, tarifa y justificaci\xF3n.");
    const old2 = this.current();
    const summary = (v) => `${v.hours} h \xB7 ${v.end} \xB7 tarifa ${v.rate} \xB7 ${v.scope}`;
    const next = { ...old2, ...change, version: old2.version + 1, date: (/* @__PURE__ */ new Date()).toISOString(), author: TEAM[0], previous: summary(old2), next: summary(change) };
    this.store.update((s) => ({ ...s, [this.context.project()?.id ?? ""]: [...this.versions(), next] }));
    this.audit.append("contrato", "Adenda contractual v" + next.version, summary(old2), summary(change), "", true);
    this.syncContext();
    return next;
  }
};
ContractService = __decorateClass([
  Injectable2({ providedIn: "root" })
], ContractService);
var ProjectSummaryService = class extends MockResource {
  requirements = inject(RequirementsService);
  context = inject(ProjectContextService);
  currentPhase = computed2(() => Math.max(0, this.context.project()?.phases.findIndex((p) => p.status === "active") ?? 0));
  progress = signal2(62);
  team = signal2(TEAM);
  alerts = signal2([{ id: "sla", title: "SLA en riesgo", level: "warning", requirement: "REQ-2026-0148" }, { id: "balance", title: "Bolsa pr\xF3xima al umbral del 80 %", level: "warning" }, { id: "approval", title: "Estimaci\xF3n pendiente de aprobaci\xF3n", level: "pending", requirement: "REQ-2026-0142" }]);
  phases = computed2(() => (this.context.project()?.phases.map((p) => p.name) ?? []).map((name, i) => ({ name, start: ["2026-07-01", "2026-08-01", "2026-09-01", "2027-03-01", "2027-06-01"][i] ?? this.context.project()?.startDate ?? "2026-09-01", end: ["2026-07-31", "2026-08-31", "2027-02-28", "2027-05-31", "2027-06-30"][i] ?? this.context.project()?.endDate ?? "2027-02-28", progress: i < 2 ? 100 : i === 2 ? 62 : 0, owner: TEAM[i % 6], requirements: i === 2 ? ["REQ-2026-0148", "REQ-2026-0149"] : ["REQ-2026-014" + i], payment: i === 1 ? "30 %" : i === 2 ? "40 %" : i === 4 ? "30 %" : void 0 })));
  activity = computed2(() => this.requirements.items().flatMap((r) => r.activities).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 6));
  dismiss(id) {
    this.alerts.update((a) => a.filter((x) => x.id !== id));
  }
};
ProjectSummaryService = __decorateClass([
  Injectable2({ providedIn: "root" })
], ProjectSummaryService);

// src/app/projects/phase-e.services.ts
var CLIENTS = ["Mar\xEDa G\xF3mez", "Jos\xE9 Castillo", "Elena Flores"].map((name, i) => ({ id: "client-" + i, name, role: i ? "Cliente solicitante" : "Cliente aprobador" }));
var req = (i) => "REQ-2026-" + String(140 + i % 11).padStart(4, "0");
var EPermissions = class {
  context = inject2(ProjectContextService);
  has(...roles) {
    return roles.includes(this.context.role());
  }
  manage = computed3(() => this.has("Admin", "Gerente de servicio"));
  closing = computed3(() => this.has("Admin", "Gerente de servicio", "L\xEDder t\xE9cnico", "Comercial"));
  billing = computed3(() => this.has("Admin", "Gerente de servicio", "Comercial", "Finanzas"));
  approve = computed3(() => this.has("Cliente aprobador"));
  actor = computed3(() => [...TEAM, ...CLIENTS].find((u) => u.role === this.context.role()) ?? { id: "admin", name: "Administrador", role: this.context.role() });
};
EPermissions = __decorateClass([
  Injectable3({ providedIn: "root" })
], EPermissions);
var EStore = class {
  context = inject2(ProjectContextService);
  permissions = inject2(EPermissions);
  data = signal3({});
  initial;
  key = computed3(() => this.context.project()?.id ?? "");
  items = computed3(() => this.data()[this.key()] ?? (this.initial ??= this.seed()));
  loading = signal3(false);
  error = signal3(null);
  async reload() {
    this.loading.set(true);
    this.error.set(null);
    try {
      await Promise.resolve();
    } catch {
      this.error.set("No se pudo cargar la informaci\xF3n");
    } finally {
      this.loading.set(false);
    }
  }
  write(rows) {
    this.data.update((s) => ({ ...s, [this.key()]: rows }));
  }
};
var AuditService = class extends EStore {
  seed() {
    return Array.from({ length: 60 }, (_, i) => ({ id: "audit-" + i, reqId: req(i), kind: ["horas", "estimaci\xF3n", "aprobaci\xF3n", "conformidad", "contrato", "permisos", "archivos"][i % 7], text: ["Horas validadas", "Estimaci\xF3n revisada", "Aprobaci\xF3n registrada", "Conformidad emitida", "Contrato actualizado", "Rol actualizado", "Archivo reemplazado"][i % 7], date: `2026-10-${String(1 + i % 30).padStart(2, "0")}T${String(9 + i % 9).padStart(2, "0")}:30:00-05:00`, author: TEAM[i % 6], previous: i % 7 === 0 ? "6 h" : "Versi\xF3n 1", next: i % 7 === 0 ? "8 h" : "Versi\xF3n 2", internal: i % 7 === 4 || i % 7 === 5, critical: i % 7 < 4 }));
  }
  visible = computed3(() => this.items().filter((e) => !this.context.isClientRole() || !e.internal));
  append(kind, text, previous, next, reqId = "", internal = false) {
    const event = { id: crypto.randomUUID(), date: (/* @__PURE__ */ new Date()).toISOString(), author: { ...this.permissions.actor() }, kind, text, previous, next, reqId, internal, critical: ["horas", "conformidad", "cierre", "aprobaci\xF3n"].includes(kind) };
    this.write([event, ...this.items()]);
  }
};
AuditService = __decorateClass([
  Injectable3({ providedIn: "root" })
], AuditService);
var ClosingService = class extends EStore {
  audit = inject2(AuditService);
  adjustments = signal3({});
  regularizations = computed3(() => this.adjustments()[this.key()] ?? []);
  seed() {
    return [{ id: "sep", period: "2026-09", label: "Septiembre 2026", version: 1, received: 28, completed: 28, hours: 112, approved: 108, status: "Cerrado", locked: true, sent: "2026-10-01", accepted: [req(0), req(1), req(2)], observations: {}, approver: CLIENTS[0], acceptedAt: "2026-10-03T10:00:00-05:00" }, { id: "oct", period: "2026-10", label: "Octubre 2026", version: 1, received: 32, completed: 27, hours: 118, approved: 104, status: "Enviado al cliente", locked: true, sent: "2026-11-01", accepted: [], observations: {} }, { id: "partial", period: "2026-08", label: "Agosto 2026", version: 2, received: 25, completed: 24, hours: 96, approved: 90, status: "Conformidad parcial", locked: true, sent: "2026-09-01", accepted: [req(0), req(1)], observations: { [req(2)]: "Adjuntar evidencia de pruebas" }, approver: CLIENTS[0], acceptedAt: "2026-09-04T11:00:00-05:00" }];
  }
  isLocked(date) {
    return this.items().some((r) => r.period === date.slice(0, 7) && r.locked);
  }
  send(period) {
    if (!this.permissions.closing()) throw Error("Acci\xF3n no permitida");
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(period) || this.items().some((r2) => r2.period === period)) throw Error("El periodo ya existe o no es v\xE1lido. Usa Regularizaci\xF3n para un periodo bloqueado.");
    const r = { id: crypto.randomUUID(), period, label: new Intl.DateTimeFormat("es-PE", { month: "long", year: "numeric", timeZone: "America/Lima" }).format(/* @__PURE__ */ new Date(period + "-02T12:00:00-05:00")), version: 1, received: 32, completed: 27, hours: 118, approved: 104, status: "Enviado al cliente", locked: true, sent: (/* @__PURE__ */ new Date()).toISOString(), accepted: [], observations: {} };
    this.write([...this.items(), r]);
    this.audit.append("cierre", "Periodo bloqueado e informe v1 enviado a Empresa ABC", "Abierto", period + " \xB7 Bloqueado");
  }
  regularize(id, delta, reason) {
    if (!this.permissions.closing() || !reason.trim() || !Number.isFinite(delta) || delta === 0) throw Error("Indica un ajuste y motivo obligatorio");
    const r = this.items().find((x) => x.id === id);
    if (!r || !r.locked || r.approved + this.regularizations().filter((a) => a.reportId === id).reduce((n, a) => n + a.delta, 0) + delta < 0) throw Error("Ajuste inv\xE1lido");
    this.adjustments.update((s) => ({ ...s, [this.key()]: [...this.regularizations(), { id: crypto.randomUUID(), reportId: id, delta, reason, date: (/* @__PURE__ */ new Date()).toISOString(), author: { ...this.permissions.actor() } }] }));
    this.audit.append("horas", "Regularizaci\xF3n " + r.period + ": " + reason, r.approved + " h", r.approved + delta + " h");
    this.audit.append("cierre", "Regularizaci\xF3n vinculada al informe v" + r.version, "Sin ajuste", delta + " h \xB7 " + reason);
  }
  accept(id, observations, observationEvidence = {}) {
    if (!this.permissions.approve()) throw Error("Solo el cliente aprobador puede emitir la conformidad");
    const r = this.items().find((x) => x.id === id);
    if (!r || r.approver) throw Error("La conformidad emitida es inalterable");
    if (Object.keys(observations).some((id2) => ![req(0), req(1), req(2)].includes(id2))) throw Error("Requerimiento ajeno al informe");
    if (Object.values(observations).some((v) => !v.trim())) throw Error("Cada observaci\xF3n necesita un comentario");
    const accepted = [req(0), req(1), req(2)].filter((id2) => !observations[id2]);
    if (!accepted.length) throw Error("Debe aceptarse al menos un requerimiento");
    const status = Object.keys(observations).length ? "Conformidad parcial" : "Conformado";
    this.write(this.items().map((x) => x.id === id ? { ...x, status, accepted, observations: { ...observations }, observationEvidence: structuredClone(observationEvidence), approver: { ...this.permissions.actor() }, acceptedAt: (/* @__PURE__ */ new Date()).toISOString() } : x));
    this.audit.append("conformidad", "Conformidad de " + r.label + " v" + r.version, r.status, status + " \xB7 aceptados: " + accepted.join(", "));
  }
};
ClosingService = __decorateClass([
  Injectable3({ providedIn: "root" })
], ClosingService);
var BillingService = class extends EStore {
  audit = inject2(AuditService);
  closing = inject2(ClosingService);
  seed() {
    return [{ id: "f1", number: "F001-104", reportId: "sep", amount: 8640, issued: "2026-10-03", due: "2026-10-15", status: "Pagada" }, { id: "f2", number: "F001-105", reportId: "partial", amount: 4800, issued: "2026-11-01", due: "2026-11-15", status: "Emitida" }, { id: "f3", number: "F001-103", reportId: "partial", amount: 2400, issued: "2026-09-05", due: "2026-10-05", status: "Vencida" }];
  }
  visible = computed3(() => this.permissions.billing() ? this.items() : []);
  create(r) {
    if (!this.permissions.billing()) throw Error("Acci\xF3n no permitida");
    if (!r.number.trim() || r.amount <= 0 || !Number.isFinite(r.amount) || !r.issued || r.due < r.issued || this.items().some((x) => x.number === r.number)) throw Error("Revisa n\xFAmero \xFAnico, monto y fechas");
    if (!this.closing.items().some((x) => x.id === r.reportId && x.accepted.length)) throw Error("Se requiere conformidad de los requerimientos facturados");
    this.write([...this.items(), { ...r, id: crypto.randomUUID(), status: "Emitida", reqIds: [...this.closing.items().find((x) => x.id === r.reportId).accepted] }]);
    this.audit.append("facturaci\xF3n", "Factura " + r.number, "Sin factura", r.amount + " \xB7 Emitida", "", true);
  }
  pay(id) {
    if (!this.permissions.billing()) return;
    const r = this.items().find((x) => x.id === id);
    if (!r || r.status === "Pagada") return;
    this.write(this.items().map((x) => x.id === id ? { ...x, status: "Pagada", paidAt: (/* @__PURE__ */ new Date()).toISOString() } : x));
    this.audit.append("facturaci\xF3n", "Pago de " + r.number, r.status, "Pagada", "", true);
  }
};
BillingService = __decorateClass([
  Injectable3({ providedIn: "root" })
], BillingService);
var CommunicationsService = class extends EStore {
  audit = inject2(AuditService);
  blobs = /* @__PURE__ */ new Map();
  attachment(file) {
    const id = crypto.randomUUID();
    this.blobs.set(id, URL.createObjectURL(file));
    return { id, name: file.name, kind: "file", date: (/* @__PURE__ */ new Date()).toISOString(), author: { ...this.permissions.actor() } };
  }
  attachmentUrl(id) {
    return this.visible().some((m) => m.evidence.some((e) => e.id === id)) ? this.blobs.get(id) : void 0;
  }
  seed() {
    return Array.from({ length: 25 }, (_, i) => ({ id: "msg-" + i, reqId: req(i), channel: ["Correo", "Manual", "API"][i % 3], author: i % 3 === 0 ? CLIENTS[0] : TEAM[i % 6], date: `2026-11-${String(1 + i % 5).padStart(2, "0")}T10:00:00-05:00`, content: ["Solicitamos validar el reporte de ventas del ERP.", "Se adjunta el resultado de la revisi\xF3n.", "El requerimiento cambi\xF3 de estado."][i % 3], internal: i % 5 === 0, subject: "Seguimiento " + req(i), sender: i % 3 === 0 ? "maria@empresaabc.example" : "delivery@bartech.example", evidence: i % 3 === 0 ? [{ id: "email-attachment-" + i, name: "Solicitud-original-" + i + ".pdf", kind: "file", author: CLIENTS[0], date: "2026-11-01" }] : [], unread: i > 20 }));
  }
  visible = computed3(() => this.items().filter((m) => !this.context.isClientRole() || !m.internal));
  send(reqId, content, internal, evidence) {
    if (!this.context.canSee()("communications") || !content.trim() || !reqId) throw Error("Completa el requerimiento y el mensaje");
    if (internal && this.context.isClientRole()) throw Error("Acci\xF3n no permitida");
    this.write([...this.items(), { id: crypto.randomUUID(), reqId, channel: "Manual", author: { ...this.permissions.actor() }, date: (/* @__PURE__ */ new Date()).toISOString(), content, internal, subject: "Comentario", sender: "", evidence, unread: false }]);
    this.audit.append("comunicaci\xF3n", "Comentario enviado", "", internal ? "Interno" : "Visible para el cliente", reqId, internal);
  }
  read(reqId) {
    this.write(this.items().map((m) => m.reqId === reqId ? { ...m, unread: false } : m));
  }
};
CommunicationsService = __decorateClass([
  Injectable3({ providedIn: "root" })
], CommunicationsService);
var FilesService = class extends EStore {
  audit = inject2(AuditService);
  seed() {
    return Array.from({ length: 18 }, (_, i) => ({ id: "file-" + i, name: ["Especificaci\xF3n.pdf", "Pantalla.png", "Ejecuci\xF3n.log", "Contrato.pdf", "Entrega.zip"][i % 5].replace(".", `-${i + 1}.`), type: ["documento", "imagen", "log", "contrato", "entregable"][i % 5], origin: ["adjunto", "evidencia", "entregable"][i % 3], size: 1024 * (24 + i * 12), author: TEAM[i % 6], date: "2026-11-04T10:00:00-05:00", reqId: req(i), versions: ["v1 \xB7 04 nov 2026"], internal: i % 5 === 2 }));
  }
  visible = computed3(() => this.items().filter((f) => !this.context.isClientRole() || !f.internal));
  upload(file, reqId, replaceId = "") {
    if (!this.context.canSee()("files")) throw Error("Acci\xF3n no permitida");
    if (file.size > 20 * 1024 * 1024 || !file.size || !/\.(pdf|png|jpg|jpeg|txt|log|zip|docx|xlsx)$/i.test(file.name)) throw Error("Archivo inv\xE1lido: m\xE1ximo 20 MB; PDF, imagen, texto, ZIP, Word o Excel");
    const old2 = this.visible().find((f2) => f2.id === replaceId);
    if (replaceId && !old2) throw Error("Archivo no disponible");
    const f = { id: old2?.id ?? crypto.randomUUID(), name: file.name, type: file.type.startsWith("image/") ? "imagen" : "documento", origin: "adjunto", size: file.size, author: { ...this.permissions.actor() }, date: (/* @__PURE__ */ new Date()).toISOString(), reqId, versions: [...old2?.versions ?? [], "v" + ((old2?.versions.length ?? 0) + 1) + " \xB7 " + file.name], url: URL.createObjectURL(file), internal: old2?.internal ?? false };
    this.write(old2 ? this.items().map((x) => x.id === old2.id ? f : x) : [f, ...this.items()]);
    this.audit.append("archivos", old2 ? "Archivo reemplazado" : "Archivo subido", old2?.name ?? "Sin archivo", file.name, reqId, f.internal);
  }
  remove(id) {
    if (!this.permissions.manage()) throw Error("Acci\xF3n no permitida");
    const f = this.items().find((x) => x.id === id);
    if (!f) return;
    this.write(this.items().filter((x) => x.id !== id));
    this.audit.append("archivos", "Archivo eliminado", f.name, "Eliminado", f.reqId, f.internal);
  }
};
FilesService = __decorateClass([
  Injectable3({ providedIn: "root" })
], FilesService);
var MembersService = class extends EStore {
  audit = inject2(AuditService);
  seed() {
    return [...TEAM, ...CLIENTS].map((user, i) => ({ user, role: user.role ?? "Desarrollador", hours: i < 6 ? 20 + i * 3 : 0, client: i >= 6 }));
  }
  save(user, role) {
    if (!this.permissions.manage()) throw Error("Acci\xF3n no permitida");
    const old2 = this.items().find((m) => m.user.id === user.id);
    this.write([...this.items().filter((m) => m.user.id !== user.id), { user, role, hours: old2?.hours ?? 0, client: role.startsWith("Cliente") }]);
    this.audit.append("permisos", "Rol de " + user.name, old2?.role ?? "Sin acceso", role, "", true);
  }
  remove(id) {
    if (!this.permissions.manage()) return;
    const m = this.items().find((x) => x.user.id === id);
    this.write(this.items().filter((x) => x.user.id !== id));
    this.audit.append("permisos", "Miembro retirado", m?.user.name ?? id, "Sin acceso", "", true);
  }
};
MembersService = __decorateClass([
  Injectable3({ providedIn: "root" })
], MembersService);
var ProjectSettingsService = class extends EStore {
  audit = inject2(AuditService);
  seed() {
    return [{ name: "ERP Corporativo", description: "Evoluci\xF3n y soporte del ERP", status: "En curso", start: "2026-09-01", end: "2027-02-28", client: "Empresa ABC", clientType: "empresa", email: "proyectos@empresaabc.example", phone: "+51 900 000 000", phases: ["Descubrimiento", "Dise\xF1o", "Desarrollo", "Validaci\xF3n", "Entrega"], mode: "H\xEDbrido", masters: { tickets: "Delivery Hub", tareas: "OpenProject", horas: "Kimai", c\u00F3digo: "GitLab", aprobaciones: "Delivery Hub", facturaci\u00F3n: "Delivery Hub" }, workflow: ["Recibido", "En an\xE1lisis", "Estimado", "Aprobado", "En desarrollo", "En QA", "Entregado", "Conformidad"], workflowLabels: Object.fromEntries(["Recibido", "En an\xE1lisis", "Estimado", "Aprobado", "En desarrollo", "En QA", "Entregado", "Conformidad"].map((s) => [s, s])), transitions: { Recibido: ["En an\xE1lisis"], "En an\xE1lisis": ["Estimado"], Estimado: ["Aprobado"], Aprobado: ["En desarrollo"], "En desarrollo": ["En QA"], "En QA": ["Entregado"], Entregado: ["Conformidad"], Conformidad: [] }, alerts: { "SLA en riesgo (horas)": 4, "Bolsa por agotarse (%)": 80, "Desviaci\xF3n de horas (%)": 20, "Ticket detenido (d\xEDas)": 3, "Conformidad pendiente (d\xEDas)": 5, "Reaperturas m\xE1ximas": 3 }, connectors: [{ name: "GitLab", status: "Conectado", sync: "2026-11-06T09:00:00-05:00" }, { name: "OpenProject", status: "Conectado", sync: "2026-11-06T09:00:00-05:00" }, { name: "Kimai", status: "Error de sincronizaci\xF3n", sync: "2026-11-05T17:00:00-05:00" }] }];
  }
  current = computed3(() => this.items()[0]);
  save(s) {
    if (!this.permissions.manage()) throw Error("Acci\xF3n no permitida");
    if (!s.name.trim() || !s.start || !s.end || !s.email.includes("@") || s.end < s.start || Object.entries(s.transitions).some(([key, targets]) => !s.workflow.includes(key) || targets.some((t) => t === key || !s.workflow.includes(t))) || !s.workflow.length || new Set(s.workflow).size !== s.workflow.length || s.workflow.some((x) => !x.trim()) || Object.values(s.masters).some((x) => !["Delivery Hub", "OpenProject", "GitLab", "GitHub", "Kimai", "Correo", "n8n"].includes(x)) || !s.phases.length || s.phases.some((x) => !x.trim()) || new Set(s.phases).size !== s.phases.length || Object.values(s.alerts).some((n) => !Number.isFinite(n) || n < 0)) throw Error("Revisa nombre, email, fechas, fases \xFAnicas y umbrales");
    const old2 = this.current();
    Object.keys(s).forEach((key) => {
      const k = key;
      if (JSON.stringify(old2[k]) !== JSON.stringify(s[k])) this.audit.append("configuraci\xF3n", "Configuraci\xF3n: " + key, JSON.stringify(old2[k]), JSON.stringify(s[k]), "", true);
    });
    this.write([structuredClone(s)]);
    this.context.project.update((p) => p ? { ...p, name: s.name, status: s.status, startDate: s.start, endDate: s.end, phases: s.phases.map((name, i) => ({ name, status: i < 2 ? "completed" : i === 2 ? "active" : "pending" })) } : p);
    this.context.client.set({ name: s.client, type: s.clientType, email: s.email, phone: s.phone });
    this.context.rememberProject();
  }
};
ProjectSettingsService = __decorateClass([
  Injectable3({ providedIn: "root" })
], ProjectSettingsService);

// tests/phase-d.test.ts
import "@angular/compiler";
import assert from "node:assert/strict";
import { createEnvironmentInjector } from "@angular/core";

// src/app/projects/phase-d.services.ts
import { Injectable as Injectable4, computed as computed4, inject as inject3, signal as signal4 } from "@angular/core";
var DEVELOPERS = [TEAM[1], TEAM[2], { id: "dev-3", name: "Pedro Salas", role: "Desarrollador" }, { id: "dev-4", name: "Elena Vega", role: "Desarrollador" }];
function record(reqId, index = 0) {
  return { id: crypto.randomUUID(), reqId, title: "", status: "Pendiente", author: DEVELOPERS[index % 4], date: "2026-11-" + String(1 + index % 6).padStart(2, "0"), hours: 0, version: 1, note: "", evidence: [], history: [], phases: [1, 4, 1, 1, 1], billable: "S\xED", category: "Desarrollo evolutivo", repository: "", branch: "", commits: 0, pr: "", pipeline: "", release: "", severity: "Media", reopens: 0, classification: "Pendiente de clasificar", justification: "", requirements: [reqId], environments: ["Desarrollo", "QA", "Producci\xF3n"].map((name) => ({ name, status: "Pendiente", date: "" })), checklist: [{ label: "Pruebas de regresi\xF3n", done: false }, { label: "Respaldo verificado", done: false }, { label: "Evidencias adjuntas", done: false }], rollback: "", parent: "", due: "2026-11-20", url: "" };
}
var OperationalPermissions = class {
  context = inject3(ProjectContextService);
  has(...roles) {
    return roles.includes(this.context.role());
  }
  estimate = computed4(() => this.has("Admin", "Gerente de servicio", "L\xEDder t\xE9cnico", "Desarrollador"));
  approve = computed4(() => this.has("Cliente aprobador", "Comercial"));
  validate = computed4(() => this.has("Admin", "Gerente de servicio", "L\xEDder t\xE9cnico"));
  connect = computed4(() => this.has("Admin", "L\xEDder t\xE9cnico"));
  classify = computed4(() => this.has("Admin", "L\xEDder t\xE9cnico", "Comercial"));
  work = computed4(() => this.has("Admin", "Gerente de servicio", "L\xEDder t\xE9cnico", "Desarrollador", "QA"));
  view(kind) {
    return kind === "activities" || kind === "quality" || kind === "estimates" && this.estimate() || this.context.canSee()(kind);
  }
  create(kind) {
    return kind === "estimates" ? this.estimate() : kind === "development" ? this.connect() : kind === "quality" ? true : this.work();
  }
};
OperationalPermissions = __decorateClass([
  Injectable4({ providedIn: "root" })
], OperationalPermissions);
var OperationalStore = class {
  audit = inject3(AuditService);
  closing = inject3(ClosingService);
  context = inject3(ProjectContextService);
  requirements = inject3(RequirementsService);
  permissions = inject3(OperationalPermissions);
  stores = signal4({});
  initial;
  key = computed4(() => this.context.project()?.id ?? "erp-corporativo");
  items = computed4(() => this.stores()[this.key()] ?? (this.initial ??= this.seed()));
  loading = signal4(false);
  error = signal4(null);
  async reload() {
    this.loading.set(true);
    this.error.set(null);
    try {
      await Promise.resolve();
    } catch {
      this.error.set("No se pudo cargar. Reintenta.");
    } finally {
      this.loading.set(false);
    }
  }
  write(rows) {
    const before = this.items();
    for (const r of rows) {
      const old2 = before.find((x) => x.id === r.id);
      if (old2 && JSON.stringify(old2) !== JSON.stringify(r)) {
        this.audit.append(this instanceof TimesheetService ? "horas" : this instanceof EstimatesService ? "estimaci\xF3n" : "aprobaci\xF3n", r.title || "Registro actualizado", JSON.stringify(old2), JSON.stringify(r), r.reqId, this instanceof DevelopmentService);
      }
    }
    this.stores.update((s) => ({ ...s, [this.key()]: rows }));
  }
  update(id, patch) {
    this.write(this.items().map((r) => r.id === id ? { ...r, ...patch } : r));
  }
  add(r) {
    this.write([r, ...this.items()]);
  }
  base(i) {
    return record(this.requirements.items()[i % 12].id, i);
  }
  log(r, text) {
    return [...r.history, { id: crypto.randomUUID(), text, date: (/* @__PURE__ */ new Date()).toISOString(), author: TEAM[0] }];
  }
};
var EstimatesService = class extends OperationalStore {
  contract = inject3(ContractService);
  seed() {
    return Array.from({ length: 10 }, (_, i) => {
      const r = this.base(i === 9 ? 8 : i);
      return { ...r, hours: i === 9 ? 12 : 8, phases: i === 9 ? [2, 6, 2, 1, 1] : r.phases, version: i === 9 ? 2 : 1, title: "Estimaci\xF3n de alcance", status: i === 8 ? "Aprobada" : ["Borrador", "Pendiente de aprobaci\xF3n", "Aprobada", "Rechazada"][i % 4], note: i === 9 ? "Cambio de alcance: validaci\xF3n adicional de comprobantes" : "Alcance inicial", approvedBy: i === 8 ? TEAM[4] : void 0, approvedAt: i === 8 ? "2026-11-04" : void 0 };
    });
  }
  reserved = computed4(() => this.items().filter((r) => r.status === "Aprobada" && !this.items().some((n) => n.reqId === r.reqId && n.status === "Aprobada" && n.version > r.version)).reduce((n, r) => n + r.hours, 0));
  available = computed4(() => this.contract.current().hours - this.contract.consumed() - this.reserved());
  create(r) {
    if (!this.permissions.estimate()) throw Error("Acci\xF3n no permitida");
    const version = Math.max(0, ...this.items().filter((x) => x.reqId === r.reqId).map((x) => x.version)) + 1;
    this.add({ ...r, version, status: "Borrador", hours: r.phases.reduce((a, b) => a + b, 0) });
  }
  edit(id, phases) {
    const r = this.items().find((x) => x.id === id);
    if (!r || r.status !== "Borrador" || !this.permissions.estimate()) return;
    this.update(id, { phases, hours: phases.reduce((a, b) => a + b, 0) });
  }
  decide(id, status, note = "") {
    const r = this.items().find((x) => x.id === id);
    if (!r) return;
    if (status === "Pendiente de aprobaci\xF3n") {
      if (!this.permissions.estimate() || r.status !== "Borrador") throw Error("Solo se env\xEDan borradores");
    } else {
      if (!this.permissions.approve() || r.status !== "Pendiente de aprobaci\xF3n") throw Error("Aprobaci\xF3n no permitida");
      if (status === "Rechazada" && !note.trim()) throw Error("Explica los cambios solicitados");
      if (status === "Aprobada" && this.delta(r) > this.available()) throw Error("Saldo insuficiente");
    }
    this.update(id, { status, justification: note, approvedBy: status === "Aprobada" ? TEAM[4] : void 0, approvedAt: (/* @__PURE__ */ new Date()).toISOString(), history: this.log(r, status + " " + note) });
  }
  delta(r) {
    const previous = this.items().filter((x) => x.reqId === r.reqId && x.status === "Aprobada" && x.version < r.version).sort((a, b) => b.version - a.version)[0];
    return r.hours - (previous?.hours ?? 0);
  }
};
EstimatesService = __decorateClass([
  Injectable4({ providedIn: "root" })
], EstimatesService);
var TimesheetService = class extends OperationalStore {
  seed() {
    return Array.from({ length: 40 }, (_, i) => ({ ...this.base(i), title: ["Implementaci\xF3n", "Regresi\xF3n", "Atenci\xF3n de incidente"][i % 3], hours: 1 + i % 4 * 0.5, status: ["Pendiente", "Validada", "Rechazada"][i % 3], billable: ["S\xED", "No", "Requiere autorizaci\xF3n"][i % 3], category: ["Desarrollo evolutivo", "Correcciones", "Soporte"][i % 3] }));
  }
  create(r) {
    if (this.closing.isLocked(r.date)) throw Error("Periodo bloqueado: registra una regularizaci\xF3n desde Conformidades e informes");
    if (!this.requirements.items().some((x) => x.id === r.reqId) || !r.date || !this.permissions.work() || !Number.isFinite(r.hours) || r.hours <= 0 || r.hours > 24 || !r.title.trim()) throw Error("Revisa actividad y horas (0\u201324).");
    this.add({ ...r, status: "Pendiente" });
  }
  validate(ids, status) {
    if (this.items().some((r) => ids.includes(r.id) && this.closing.isLocked(r.date))) throw Error("Periodo bloqueado: utiliza una regularizaci\xF3n");
    if (!this.permissions.validate()) throw Error("Acci\xF3n no permitida");
    this.write(this.items().map((r) => ids.includes(r.id) && r.status === "Pendiente" ? { ...r, status, history: this.log(r, status) } : r));
  }
  timer = signal4(null);
  start(reqId) {
    if (this.permissions.work() && !this.timer()) this.timer.set({ started: Date.now(), elapsed: 0, running: true, reqId });
  }
  pause() {
    this.timer.update((t) => t ? { ...t, elapsed: t.elapsed + (t.running ? Date.now() - t.started : 0), started: Date.now(), running: !t.running } : t);
  }
  stop() {
    const t = this.timer();
    if (!t) return null;
    this.timer.set(null);
    return { reqId: t.reqId, hours: Math.max(0.01, Math.round((t.elapsed + (t.running ? Date.now() - t.started : 0)) / 36e3) / 100) };
  }
};
TimesheetService = __decorateClass([
  Injectable4({ providedIn: "root" })
], TimesheetService);
var DevelopmentService = class extends OperationalStore {
  repositorySeed = [{ name: "GitLab \xB7 erp-api", url: "https://gitlab.com/bartech/erp-api", status: "Sincronizado", date: "2026-11-06T09:00:00-05:00" }, { name: "GitHub \xB7 erp-web", url: "https://github.com/bartech/erp-web", status: "Error de sincronizaci\xF3n", date: "2026-11-06T08:00:00-05:00" }];
  repositoryStore = signal4({});
  repositories = computed4(() => this.repositoryStore()[this.context.project()?.id ?? ""] ?? this.repositorySeed);
  writeRepositories(rows) {
    this.repositoryStore.update((s) => ({ ...s, [this.context.project()?.id ?? ""]: rows }));
  }
  syncing = signal4(false);
  seed() {
    return Array.from({ length: 4 }, (_, i) => {
      const r = this.base(i === 0 ? 8 : i);
      return { ...r, title: "Integraci\xF3n t\xE9cnica", repository: i % 2 ? "GitHub \xB7 erp-web" : "GitLab \xB7 erp-api", branch: "feature/" + r.reqId, commits: i === 0 ? 7 : 6, pr: "#" + (248 + i) + " \xB7 " + (i % 2 ? "En revisi\xF3n" : "Fusionado"), pipeline: ["\xC9xito", "En curso", "Fallo", "\xC9xito"][i], release: "1." + i + ".0", status: i % 2 ? "En revisi\xF3n" : "Fusionado", evidence: Array.from({ length: i === 0 ? 7 : 6 }, (_2, j) => ({ id: "commit-" + i + "-" + j, kind: "commit", name: (i + 1).toString(16) + "abc" + j + " \xB7 Ajuste de validaci\xF3n \xB7 " + (j + 1) + " archivos", author: r.author, date: r.date })) };
    });
  }
  connect(name, url) {
    if (!this.permissions.connect()) throw Error("Acci\xF3n no permitida");
    if (!/^https:\/\/(github.com|gitlab.com)\/[^/]+\/[^/]+/.test(url)) throw Error("Usa una URL de repositorio GitHub o GitLab");
    this.writeRepositories([...this.repositories(), { name, url, status: "Sincronizado", date: (/* @__PURE__ */ new Date()).toISOString() }]);
  }
  async sync() {
    if (!this.permissions.connect()) return;
    this.syncing.set(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 700));
      this.writeRepositories(this.repositories().map((x) => ({ ...x, status: "Sincronizado", date: (/* @__PURE__ */ new Date()).toISOString() })));
    } finally {
      this.syncing.set(false);
    }
  }
};
DevelopmentService = __decorateClass([
  Injectable4({ providedIn: "root" })
], DevelopmentService);
var QualityService = class extends OperationalStore {
  seed() {
    return Array.from({ length: 24 }, (_, i) => {
      const r = this.base(i);
      return { ...r, title: i < 15 ? "Validar escenario " + (i + 1) : i < 20 ? "Error en validaci\xF3n " + (i - 14) : "Observaci\xF3n del cliente " + (i - 19), category: i < 15 ? "Casos de prueba" : i < 20 ? "Defectos" : "Observaciones del cliente", status: i < 15 ? ["Aprobado", "Fallido", "Pendiente"][i % 3] : "Abierto", severity: i === 15 ? "Bloqueante" : "Media", reopens: i === 16 ? 3 : 0, evidence: i < 15 ? [{ id: "test-" + i, kind: "test", name: "Resultado de ejecuci\xF3n TC-" + (i + 1), author: r.author, date: r.date }] : [], classification: i === 20 ? "Defecto dentro de alcance" : i === 21 ? "Nueva solicitud facturable" : "Pendiente de clasificar", note: "Revisar el resultado con los criterios de aceptaci\xF3n del requerimiento original." };
    });
  }
  create(r) {
    if (!this.requirements.items().some((x) => x.id === r.reqId) || !r.note.trim()) throw Error("Requerimiento y descripci\xF3n obligatorios");
    this.add({ ...r, title: r.note, category: "Observaciones del cliente", status: "Abierto", classification: "Pendiente de clasificar" });
  }
  classify(id, classification, justification) {
    if (!["Defecto dentro de alcance", "Nueva solicitud facturable"].includes(classification) || !this.permissions.classify() || !justification.trim()) throw Error("La clasificaci\xF3n requiere justificaci\xF3n y permisos");
    const r = this.items().find((x) => x.id === id);
    if (r) this.update(id, { classification, justification, history: this.log(r, classification + ": " + justification) });
  }
  reopen(id) {
    if (!this.permissions.work()) return;
    const r = this.items().find((x) => x.id === id);
    if (r) this.update(id, { status: "Reabierto", reopens: r.reopens + 1, history: this.log(r, "Defecto reabierto") });
  }
  result(id, status) {
    if (this.permissions.work()) this.update(id, { status, date: (/* @__PURE__ */ new Date()).toISOString() });
  }
};
QualityService = __decorateClass([
  Injectable4({ providedIn: "root" })
], QualityService);
var ReleasesService = class extends OperationalStore {
  quality = inject3(QualityService);
  seed() {
    return Array.from({ length: 3 }, (_, i) => {
      const r = this.base(i);
      return { ...r, title: "Release 1." + i + ".0", release: "1." + i + ".0", requirements: [r.reqId, this.requirements.items()[8].id], status: i === 0 ? "Desplegado" : "Pendiente", environments: r.environments.map((e, j) => ({ ...e, status: j <= i ? "Desplegado" : "Pendiente", date: j <= i ? r.date : "" })) };
    });
  }
  create(r) {
    if (!this.permissions.work() || !r.release.trim() || !r.requirements.length || r.requirements.some((id) => !this.requirements.items().some((q) => q.id === id))) throw Error("Versi\xF3n y requerimientos obligatorios");
    if (this.items().some((x) => x.release === r.release)) throw Error("La versi\xF3n ya existe");
    this.add({ ...r, title: "Release " + r.release });
  }
  check(id, index) {
    if (!this.permissions.work()) return;
    const r = this.items().find((x) => x.id === id);
    if (r) this.update(id, { checklist: r.checklist.map((c, i) => i === index ? { ...c, done: !c.done } : c) });
  }
  rollbackPlan(id, rollback) {
    if (this.permissions.work()) this.update(id, { rollback });
  }
  deploy(id, environment, date, evidence) {
    if (!this.permissions.work()) throw Error("Acci\xF3n no permitida");
    const r = this.items().find((x) => x.id === id);
    if (!r) return;
    if (!date || !evidence.length) throw Error("A\xF1ade fecha y evidencias");
    const index = r.environments.findIndex((e) => e.name === environment);
    if (index < 0) throw Error("Ambiente no v\xE1lido");
    if (index > 0 && r.environments[index - 1].status !== "Desplegado") throw Error("Despliega primero el ambiente anterior");
    if (environment === "Producci\xF3n" && (!r.rollback.trim() || r.checklist.some((c) => !c.done))) throw Error("Completa checklist y plan de rollback");
    if (environment === "Producci\xF3n" && this.quality.items().some((q) => r.requirements.includes(q.reqId) && q.category === "Defectos" && q.severity === "Bloqueante" && q.status !== "Cerrado")) throw Error("Intento de entrega con defectos bloqueantes");
    this.update(id, { environments: r.environments.map((e) => e.name === environment ? { ...e, status: "Desplegado", date } : e), evidence: [...r.evidence, ...evidence], history: this.log(r, "Despliegue en " + environment) });
  }
  revert(id) {
    if (!this.permissions.work()) return;
    const r = this.items().find((x) => x.id === id);
    if (r) this.update(id, { status: "Revertido", environments: r.environments.map((e) => e.status === "Desplegado" ? { ...e, status: "Revertido" } : e), history: this.log(r, "Release revertida") });
  }
  canDeliver(r) {
    return r.environments.some((e) => e.name === "Producci\xF3n" && e.status === "Desplegado") && r.evidence.length > 0 && r.checklist.every((c) => c.done) && !this.quality.items().some((q) => r.requirements.includes(q.reqId) && q.category === "Defectos" && q.severity === "Bloqueante" && q.status !== "Cerrado");
  }
  deliver(id) {
    const r = this.items().find((x) => x.id === id);
    if (r && this.permissions.work() && this.canDeliver(r)) this.update(id, { status: "Entregado", history: this.log(r, "Entrega registrada con evidencias") });
  }
};
ReleasesService = __decorateClass([
  Injectable4({ providedIn: "root" })
], ReleasesService);
var ActivitiesService = class extends OperationalStore {
  seed() {
    return Array.from({ length: 24 }, (_, i) => ({ ...this.base(Math.floor(i / 2)), title: i % 2 ? "Validar implementaci\xF3n" : "Implementar soluci\xF3n", parent: i % 2 ? "Implementar soluci\xF3n" : "", hours: 2, status: i % 3 ? "Pendiente" : "Completada" }));
  }
  create(r) {
    if (!this.permissions.work() || !r.title.trim()) throw Error("Indica una actividad");
    this.add(r);
  }
  toggle(id) {
    if (!this.permissions.work()) return;
    const r = this.items().find((x) => x.id === id);
    if (r) this.update(id, { status: r.status === "Completada" ? "Pendiente" : "Completada" });
  }
};
ActivitiesService = __decorateClass([
  Injectable4({ providedIn: "root" })
], ActivitiesService);

// tests/phase-d.test.ts
var injector = createEnvironmentInjector([ProjectSettingsService, AuditService, ClosingService, EPermissions, ProjectContextService, RequirementsService, PhasePermissions, ContractService, OperationalPermissions, EstimatesService, TimesheetService, DevelopmentService, QualityService, ReleasesService, ActivitiesService]);
var context = injector.get(ProjectContextService);
context.load("erp-corporativo");
var estimates = injector.get(EstimatesService);
var hours = injector.get(TimesheetService);
var development = injector.get(DevelopmentService);
var quality = injector.get(QualityService);
var releases = injector.get(ReleasesService);
assert.equal(estimates.items().length, 10);
assert.equal(hours.items().length, 40);
assert.equal(development.items().reduce((n, r) => n + r.commits, 0), 25);
assert.equal(quality.items().filter((r) => r.category === "Casos de prueba").length, 15);
assert.equal(releases.items().length, 3);
var req2 = "REQ-2026-0148";
var old = estimates.items().find((r) => r.reqId === req2 && r.version === 1);
var pending = estimates.items().find((r) => r.reqId === req2 && r.version === 2);
assert.equal(old.status, "Aprobada");
assert.equal(pending.status, "Pendiente de aprobaci\xF3n");
assert.equal(estimates.delta(pending), 4);
var oldSnapshot = JSON.stringify(old);
context.role.set("Comercial");
estimates.decide(pending.id, "Aprobada");
assert.equal(JSON.stringify(estimates.items().find((r) => r.id === old.id)), oldSnapshot);
assert.equal(estimates.reserved(), 28);
assert.throws(() => estimates.create(record(req2)), /permitida/);
context.role.set("Desarrollador");
estimates.create({ ...record(req2), note: "Cambio de alcance" });
assert.equal(estimates.items()[0].version, 3);
assert.equal(estimates.items()[0].status, "Borrador");
assert.throws(() => estimates.decide(estimates.items()[0].id, "Aprobada"), /permitida/);
context.role.set("Cliente aprobador");
assert.throws(() => hours.create({ ...record(req2), hours: 2, title: "Trabajo" }));
context.role.set("Gerente de servicio");
var pendingHours = hours.items().filter((r) => r.status === "Pendiente");
hours.validate(pendingHours.map((r) => r.id), "Validada");
assert.equal(hours.items().filter((r) => r.status === "Pendiente").length, 0);
assert.throws(() => hours.create({ ...record(req2), hours: -1, title: "Trabajo" }));
var release = releases.items()[0];
assert.equal(releases.canDeliver(release), false);
assert.throws(() => releases.deploy(release.id, "Producci\xF3n", "2026-11-06", []), /evidencias/);
assert.throws(() => releases.deploy(release.id, "Producci\xF3n", "2026-11-06", [{ id: "ev", kind: "file", name: "Acta", author: old.author, date: "2026-11-06" }]), /anterior/);
context.role.set("L\xEDder t\xE9cnico");
var observation = quality.items().find((r) => r.category === "Observaciones del cliente");
assert.throws(() => quality.classify(observation.id, "Nueva solicitud facturable", ""), /justificación/);
quality.classify(observation.id, "Nueva solicitud facturable", "Fuera de alcance aprobado");
assert.equal(quality.items().find((r) => r.id === observation.id)?.classification, "Nueva solicitud facturable");
var proof = [{ id: "proof", kind: "file", name: "Evidencia de despliegue", author: old.author, date: "2026-11-06" }];
var blocker = quality.items().find((r) => r.severity === "Bloqueante");
releases.create({ ...record(blocker.reqId), release: "2.0.0", rollback: "Restaurar respaldo verificado" });
var candidate = releases.items()[0];
for (let i = 0; i < 3; i++) releases.check(candidate.id, i);
releases.deploy(candidate.id, "Desarrollo", "2026-11-06", proof);
releases.deploy(candidate.id, "QA", "2026-11-06", proof);
assert.throws(() => releases.deploy(candidate.id, "Producci\xF3n", "2026-11-06", proof), /bloqueantes/);
quality.result(blocker.id, "Cerrado");
releases.deploy(candidate.id, "Producci\xF3n", "2026-11-06", proof);
assert.equal(releases.canDeliver(releases.items()[0]), true);
releases.deliver(candidate.id);
assert.equal(releases.items()[0].status, "Entregado");
releases.revert(candidate.id);
assert.equal(releases.canDeliver(releases.items()[0]), false);
context.project.update((p) => p ? { ...p, id: "atlas" } : p);
assert.equal(estimates.items().length, 10);
context.project.update((p) => p ? { ...p, id: "erp-corporativo" } : p);
assert.equal(estimates.items().length, 11);
console.log("PASS Fase D: cantidades mock, versiones inmutables, reservas incrementales, permisos, horas, clasificaci\xF3n, aislamiento y guardas de despliegue.");
injector.destroy();
