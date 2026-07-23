import fs from "fs";
import path from "path";
import { cache } from "react";
import { unstable_noStore as noStore } from "next/cache";
import type { Locale } from "./i18n";
import { CONTENT_DIR, LEADS_DIR, ensureSeeded, writeFileSafeSync } from "./storage";
import { DB_MODE, isStoreLoaded, kvGet, kvSet } from "./db";

/**
 * File-backed content store. Every piece of copy, branding and catalog data
 * on the public site is read from /content/*.json through this module, and
 * the admin dashboard writes back through it. Paths come from lib/storage.ts
 * so the same code works in place locally and on a persistent volume in
 * production. Swapping this for Prisma/PostgreSQL later only requires
 * reimplementing these functions.
 */

export type ContentSection =
  | "settings"
  | "home"
  | "about"
  | "services"
  | "projects"
  | "references"
  | "products"
  | "technologies"
  | "blog"
  | "faq"
  | "legal";

export const CONTENT_SECTIONS: ContentSection[] = [
  "settings",
  "home",
  "about",
  "services",
  "projects",
  "references",
  "products",
  "technologies",
  "blog",
  "faq",
  "legal",
];

/**
 * Deep-merge a partial locale override onto the English base so translation
 * files only need to contain the fields that are actually translated — every
 * other field falls back to English automatically. Objects merge recursively;
 * arrays merge index-wise (so a translated `items` array can translate just a
 * few fields per element); primitives are replaced when the override defines them.
 */
function deepMerge(base: any, override: any): any {
  if (override === undefined) return base;
  if (base === undefined) return override;
  if (Array.isArray(base) && Array.isArray(override)) {
    const len = Math.max(base.length, override.length);
    return Array.from({ length: len }, (_, i) => deepMerge(base[i], override[i]));
  }
  if (
    base && override &&
    typeof base === "object" && typeof override === "object" &&
    !Array.isArray(base) && !Array.isArray(override)
  ) {
    const out: Record<string, any> = { ...base };
    for (const key of Object.keys(override)) out[key] = deepMerge(base[key], override[key]);
    return out;
  }
  return override;
}

/**
 * Wrapped in React `cache()` so repeated reads of the same section+locale
 * within a single request (e.g. the layout and the page both reading
 * `settings`) hit the filesystem once instead of every call — cheaper renders,
 * snappier navigation. `noStore()` keeps it fresh across requests so admin
 * edits always show.
 */
/** Read one raw JSON document — from the DB mirror when configured, else disk. */
function readRaw(relKey: string, absFile: string): string | undefined {
  if (DB_MODE && isStoreLoaded()) return kvGet(relKey);
  if (!fs.existsSync(absFile)) return undefined;
  return fs.readFileSync(absFile, "utf-8");
}

export const getContent = cache(function getContent<T = any>(
  section: ContentSection,
  locale: Locale = "en",
): T {
  noStore();
  if (!DB_MODE) ensureSeeded();

  const baseRaw = readRaw(`content/${section}`, path.join(CONTENT_DIR, `${section}.json`));
  const base = JSON.parse(baseRaw ?? "{}");
  if (locale === "en") return base as T;

  const overrideRaw = readRaw(`content/${locale}/${section}`, path.join(CONTENT_DIR, locale, `${section}.json`));
  if (!overrideRaw) return base as T;
  try {
    return deepMerge(base, JSON.parse(overrideRaw)) as T;
  } catch {
    return base as T;
  }
});

export async function saveContent(section: ContentSection, data: unknown): Promise<void> {
  const json = JSON.stringify(data, null, 2);
  if (DB_MODE) {
    await kvSet(`content/${section}`, json);
    return;
  }
  ensureSeeded();
  fs.mkdirSync(CONTENT_DIR, { recursive: true });
  writeFileSafeSync(path.join(CONTENT_DIR, `${section}.json`), json);
}

export function isValidSection(name: string): name is ContentSection {
  return (CONTENT_SECTIONS as string[]).includes(name);
}

/* ---------------------------------- Leads --------------------------------- */

export type LeadStatus = "new" | "contacted" | "qualified" | "won" | "lost";

export interface Lead {
  id: string;
  type: string; // contact | quote | maintenance | consultation | distributor | partnership | datasheet | newsletter
  name: string;
  company?: string;
  email: string;
  phone?: string;
  country?: string;
  industry?: string;
  service?: string;
  message?: string;
  page?: string;
  status: LeadStatus;
  notes?: string;
  assignedTo?: string;
  createdAt: string;
  /** Set when the lead is moved to the recycle bin. Absent = active. */
  deletedAt?: string;
}

const LEADS_FILE = path.join(LEADS_DIR, "leads.json");

export function getLeads(): Lead[] {
  noStore();
  if (DB_MODE && isStoreLoaded()) {
    const raw = kvGet("data/leads");
    return raw ? (JSON.parse(raw) as Lead[]) : [];
  }
  ensureSeeded();
  if (!fs.existsSync(LEADS_FILE)) return [];
  return JSON.parse(fs.readFileSync(LEADS_FILE, "utf-8")) as Lead[];
}

export async function saveLeads(leads: Lead[]): Promise<void> {
  const json = JSON.stringify(leads, null, 2);
  if (DB_MODE) {
    await kvSet("data/leads", json);
    return;
  }
  ensureSeeded();
  if (!fs.existsSync(LEADS_DIR)) fs.mkdirSync(LEADS_DIR, { recursive: true });
  writeFileSafeSync(LEADS_FILE, json);
}

export async function addLead(input: Omit<Lead, "id" | "status" | "createdAt">): Promise<Lead> {
  const lead: Lead = {
    ...input,
    id: `L-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`.toUpperCase(),
    status: "new",
    createdAt: new Date().toISOString(),
  };
  const leads = getLeads();
  leads.unshift(lead);
  await saveLeads(leads);
  return lead;
}

export async function updateLead(id: string, patch: Partial<Lead>): Promise<Lead | null> {
  const leads = getLeads();
  const idx = leads.findIndex((l) => l.id === id);
  if (idx === -1) return null;
  leads[idx] = { ...leads[idx], ...patch, id: leads[idx].id, createdAt: leads[idx].createdAt };
  await saveLeads(leads);
  return leads[idx];
}

/**
 * Move a lead to the recycle bin (soft delete). The record is kept with a
 * `deletedAt` stamp so it can be restored; nothing is lost on a misclick.
 */
/**
 * Move a lead to the recycle bin.
 *
 * Idempotent: a lead that is already binned reports success. The admin list can
 * be a few seconds stale (the router caches it), so a second delete of the same
 * lead is a duplicate request, not a failure worth showing the user.
 */
export async function deleteLead(id: string): Promise<boolean> {
  const leads = getLeads();
  const idx = leads.findIndex((l) => l.id === id);
  if (idx === -1) return false;
  if (leads[idx].deletedAt) return true;
  leads[idx] = { ...leads[idx], deletedAt: new Date().toISOString() };
  await saveLeads(leads);
  return true;
}

/** Put a lead back from the recycle bin. */
export async function restoreLead(id: string): Promise<Lead | null> {
  const leads = getLeads();
  const idx = leads.findIndex((l) => l.id === id);
  if (idx === -1) return null;
  const { deletedAt, ...rest } = leads[idx];
  leads[idx] = rest as Lead;
  await saveLeads(leads);
  return leads[idx];
}

/**
 * Permanently remove a lead. Idempotent — a lead that is already gone counts as
 * success, since that is the state the caller asked for.
 */
export async function purgeLead(id: string): Promise<boolean> {
  const leads = getLeads();
  const next = leads.filter((l) => l.id !== id);
  if (next.length === leads.length) return true;
  await saveLeads(next);
  return true;
}

/** Permanently remove everything currently in the recycle bin. */
export async function emptyTrash(): Promise<number> {
  const leads = getLeads();
  const next = leads.filter((l) => !l.deletedAt);
  const removed = leads.length - next.length;
  if (removed > 0) await saveLeads(next);
  return removed;
}
