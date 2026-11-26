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
    for (const old of this.items()) {
      const next = rows.find((r) => r.id === old.id);
      if (!next || JSON.stringify(old) !== JSON.stringify(next)) this.audit.append(next?.status === "Conformidad" ? "conformidad" : next?.status === "Aprobado" ? "aprobaci\xF3n" : "requerimiento", old.id + " \xB7 " + (next ? "Requerimiento actualizado" : "Requerimiento eliminado"), JSON.stringify(old), next ? JSON.stringify(next) : "Eliminado", old.id);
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
    const old = this.current();
    const summary = (v) => `${v.hours} h \xB7 ${v.end} \xB7 tarifa ${v.rate} \xB7 ${v.scope}`;
    const next = { ...old, ...change, version: old.version + 1, date: (/* @__PURE__ */ new Date()).toISOString(), author: TEAM[0], previous: summary(old), next: summary(change) };
    this.store.update((s) => ({ ...s, [this.context.project()?.id ?? ""]: [...this.versions(), next] }));
    this.audit.append("contrato", "Adenda contractual v" + next.version, summary(old), summary(change), "", true);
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
    const old = this.visible().find((f2) => f2.id === replaceId);
    if (replaceId && !old) throw Error("Archivo no disponible");
    const f = { id: old?.id ?? crypto.randomUUID(), name: file.name, type: file.type.startsWith("image/") ? "imagen" : "documento", origin: "adjunto", size: file.size, author: { ...this.permissions.actor() }, date: (/* @__PURE__ */ new Date()).toISOString(), reqId, versions: [...old?.versions ?? [], "v" + ((old?.versions.length ?? 0) + 1) + " \xB7 " + file.name], url: URL.createObjectURL(file), internal: old?.internal ?? false };
    this.write(old ? this.items().map((x) => x.id === old.id ? f : x) : [f, ...this.items()]);
    this.audit.append("archivos", old ? "Archivo reemplazado" : "Archivo subido", old?.name ?? "Sin archivo", file.name, reqId, f.internal);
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
    const old = this.items().find((m) => m.user.id === user.id);
    this.write([...this.items().filter((m) => m.user.id !== user.id), { user, role, hours: old?.hours ?? 0, client: role.startsWith("Cliente") }]);
    this.audit.append("permisos", "Rol de " + user.name, old?.role ?? "Sin acceso", role, "", true);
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
    const old = this.current();
    Object.keys(s).forEach((key) => {
      const k = key;
      if (JSON.stringify(old[k]) !== JSON.stringify(s[k])) this.audit.append("configuraci\xF3n", "Configuraci\xF3n: " + key, JSON.stringify(old[k]), JSON.stringify(s[k]), "", true);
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

// tests/phase-c.test.ts
import "@angular/compiler";
import assert from "node:assert/strict";
import { createEnvironmentInjector, runInInjectionContext } from "@angular/core";
var injector = createEnvironmentInjector([ProjectSettingsService, AuditService, EPermissions, ProjectContextService, ContractService, RequirementsService, PhasePermissions, ProjectSummaryService]);
await runInInjectionContext(injector, async () => {
  const context = injector.get(ProjectContextService);
  context.load("erp-corporativo");
  const requirements = injector.get(RequirementsService), contract = injector.get(ContractService), permissions = injector.get(PhasePermissions);
  assert.equal(requirements.items().length, 12);
  assert.equal(contract.available(), 42);
  const bug = requirements.items().find((r) => r.id === "REQ-2026-0148");
  assert.equal(bug.actual, 6.5);
  assert.equal(bug.estimated, 8);
  assert.equal(bug.channel, "Correo");
  assert.equal(bug.status, "En desarrollo");
  requirements.setFilter("search", "facturaci\xF3n");
  assert.deepEqual(requirements.filtered().map((r) => r.id), ["REQ-2026-0148"]);
  requirements.setFilter("channel", "Portal");
  assert.equal(requirements.filtered().length, 0);
  requirements.setFilter("channel", "");
  requirements.setFilter("search", "");
  assert.match(requirements.transition(bug.id, "Conformidad"), /siguiente estado/);
  assert.equal(requirements.items().find((r) => r.id === bug.id)?.status, "En desarrollo");
  context.role.set("Cliente solicitante");
  assert.equal(permissions.manage(), false);
  assert.equal(permissions.amend(), false);
  assert.equal(permissions.internal(), false);
  assert.match(requirements.transition(bug.id, "En QA"), /rol/);
  assert.equal(requirements.remove(bug.id), false);
  assert.equal(requirements.updateBatch([bug.id], { priority: "Baja" }), false);
  assert.throws(() => contract.append({ ...contract.current(), hours: 220, reason: "Intento sin permiso" }), /rol/);
  context.role.set("Desarrollador");
  assert.equal(requirements.transition(bug.id, "En QA"), null);
  assert.equal(requirements.items().find((r) => r.id === bug.id)?.activities.at(-1)?.next, "En QA");
  context.role.set("Gerente de servicio");
  const estimate = requirements.items().find((r) => r.status === "Estimado");
  assert.equal(requirements.requestApproval(estimate.id), true);
  assert.equal(requirements.items().find((r) => r.id === estimate.id)?.status, "Estimado");
  assert.equal(requirements.items().find((r) => r.id === estimate.id)?.approvalRequested, true);
  const versions = contract.versions();
  const original = JSON.stringify(versions);
  contract.append({ ...contract.current(), hours: 240, reason: "Capacidad adicional" });
  assert.equal(contract.current().version, 3);
  assert.equal(contract.available(), 82);
  assert.equal(contract.versions().length, 3);
  assert.equal(JSON.stringify(versions), original);
  assert.throws(() => contract.append({ ...contract.current(), hours: 100, reason: "Inv\xE1lido" }), /Revisa/);
  const draft = { title: "Prueba funcional", description: "Descripci\xF3n", type: "Bug", priority: "Alta", channel: "API", requester: "Cliente", impact: "Alto", urgency: "Alta", system: "ERP", environment: "QA", criteria: ["Prueba aprobada"], evidence: [] };
  const created = requirements.create(draft);
  assert.equal(created.id, "REQ-2026-0153");
  assert.equal(created.channel, "API");
  assert.equal(created.status, "Recibido");
  assert.equal(requirements.updateBatch([created.id], { owner: TEAM[3], priority: "Baja" }), true);
  assert.equal(requirements.items()[0].owner.id, "3");
  context.project.update((p) => p ? { ...p, id: "atlas" } : p);
  assert.equal(requirements.items().length, 12);
  assert.equal(contract.current().version, 2);
  context.project.update((p) => p ? { ...p, id: "erp-corporativo" } : p);
  assert.equal(requirements.items().length, 13);
  assert.equal(contract.current().version, 3);
  requirements.error.set("Fallo simulado");
  await requirements.reload();
  assert.equal(requirements.error(), null);
  assert.equal(requirements.loading(), false);
  assert.equal(requirements.remove(created.id), true);
  assert.equal(requirements.items().length, 12);
  console.log("PASS: datos mock, filtros, permisos, transiciones, aprobaci\xF3n, adendas inmutables, creaci\xF3n, lote, aislamiento por proyecto y reintento.");
});
injector.destroy();
