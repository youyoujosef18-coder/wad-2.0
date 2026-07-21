import fs from "fs";
import path from "path";
import { cache } from "react";
import { unstable_noStore as noStore } from "next/cache";
import type { Locale } from "./i18n";
import { CONTENT_DIR, LEADS_DIR, ensureSeeded, writeFileSafeSync } from "./storage";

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
export const getContent = cache(function getContent<T = any>(
  section: ContentSection,
  locale: Locale = "en",
): T {
  noStore();
  ensureSeeded();
  const base = JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, `${section}.json`), "utf-8"));
  if (locale === "en") return base as T;
  const overridePath = path.join(CONTENT_DIR, locale, `${section}.json`);
  if (!fs.existsSync(overridePath)) return base as T;
  try {
    const override = JSON.parse(fs.readFileSync(overridePath, "utf-8"));
    return deepMerge(base, override) as T;
  } catch {
    return base as T;
  }
});

export function saveContent(section: ContentSection, data: unknown): void {
  ensureSeeded();
  fs.mkdirSync(CONTENT_DIR, { recursive: true });
  const file = path.join(CONTENT_DIR, `${section}.json`);
  writeFileSafeSync(file, JSON.stringify(data, null, 2));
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
}

const LEADS_FILE = path.join(LEADS_DIR, "leads.json");

export function getLeads(): Lead[] {
  noStore();
  ensureSeeded();
  if (!fs.existsSync(LEADS_FILE)) return [];
  return JSON.parse(fs.readFileSync(LEADS_FILE, "utf-8")) as Lead[];
}

export function saveLeads(leads: Lead[]): void {
  ensureSeeded();
  if (!fs.existsSync(LEADS_DIR)) fs.mkdirSync(LEADS_DIR, { recursive: true });
  writeFileSafeSync(LEADS_FILE, JSON.stringify(leads, null, 2));
}

export function addLead(input: Omit<Lead, "id" | "status" | "createdAt">): Lead {
  const lead: Lead = {
    ...input,
    id: `L-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`.toUpperCase(),
    status: "new",
    createdAt: new Date().toISOString(),
  };
  const leads = getLeads();
  leads.unshift(lead);
  saveLeads(leads);
  return lead;
}

export function updateLead(id: string, patch: Partial<Lead>): Lead | null {
  const leads = getLeads();
  const idx = leads.findIndex((l) => l.id === id);
  if (idx === -1) return null;
  leads[idx] = { ...leads[idx], ...patch, id: leads[idx].id, createdAt: leads[idx].createdAt };
  saveLeads(leads);
  return leads[idx];
}

export function deleteLead(id: string): boolean {
  const leads = getLeads();
  const next = leads.filter((l) => l.id !== id);
  if (next.length === leads.length) return false;
  saveLeads(next);
  return true;
}
