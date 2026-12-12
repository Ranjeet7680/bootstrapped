"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search, Briefcase } from "lucide-react";
import { ROLE_CATALOG } from "@/lib/recruitment/constants";
import type { RecruitmentPosition } from "@/types/recruitment";

interface SearchableRoleSelectProps {
  value: RecruitmentPosition;
  onChange: (role: RecruitmentPosition) => void;
  error?: string;
}

export function SearchableRoleSelect({
  value,
  onChange,
  error,
}: SearchableRoleSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ROLE_CATALOG;
    return ROLE_CATALOG.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q) ||
        r.badge.toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => searchRef.current?.focus());
    }
  }, [open]);

  const selectedMeta = ROLE_CATALOG.find((r) => r.title === value);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((p) => !p)}
        className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-left transition-all bg-white/80 dark:bg-slate-900/70 ${
          error
            ? "border-rose-500 ring-1 ring-rose-500/40"
            : "border-slate-300/80 dark:border-white/15 focus:border-primary-start focus:ring-2 focus:ring-primary-start/25"
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="p-2 rounded-lg bg-primary-start/10 text-primary-start dark:text-accent shrink-0">
            <Briefcase className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
              {value}
            </div>
            {selectedMeta && (
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {selectedMeta.department} • {selectedMeta.badge}
              </div>
            )}
          </div>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-slate-500 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute z-40 mt-2 w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/15 shadow-2xl overflow-hidden"
        >
          <div className="p-2.5 border-b border-slate-200 dark:border-white/10 flex items-center gap-2 bg-slate-50 dark:bg-slate-950/60">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search roles (e.g., AI Engineer, DevOps, Design)..."
              className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 outline-none"
            />
          </div>
          <div className="max-h-72 overflow-y-auto p-1.5 space-y-0.5">
            {filtered.length === 0 ? (
              <div className="px-3 py-4 text-xs text-center text-slate-500">
                No matching roles. Select &quot;Other&quot; to specify a custom role.
              </div>
            ) : (
              filtered.map((role) => {
                const selected = role.title === value;
                return (
                  <button
                    key={role.title}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      onChange(role.title);
                      setOpen(false);
                      setQuery("");
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left transition-colors ${
                      selected
                        ? "bg-primary-start text-white"
                        : "hover:bg-slate-100 dark:hover:bg-white/10 text-slate-800 dark:text-slate-200"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold truncate">
                        {role.title}
                      </div>
                      <div
                        className={`text-xs truncate ${
                          selected
                            ? "text-white/80"
                            : "text-slate-500 dark:text-slate-400"
                        }`}
                      >
                        {role.department} • {role.badge}
                      </div>
                    </div>
                    {selected && <Check className="w-4 h-4 shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
