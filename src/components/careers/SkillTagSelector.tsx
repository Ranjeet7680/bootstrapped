"use client";

import React, { useMemo, useState } from "react";
import { Plus, Search, X } from "lucide-react";

interface SkillTagSelectorProps {
  label: string;
  placeholder: string;
  suggestions: string[];
  selected: string[];
  onChange: (next: string[]) => void;
  required?: boolean;
  error?: string;
}

export function SkillTagSelector({
  label,
  placeholder,
  suggestions,
  selected,
  onChange,
  required,
  error,
}: SkillTagSelectorProps) {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);

  const filteredSuggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return suggestions
      .filter((s) => !selected.includes(s))
      .filter((s) => (!q ? true : s.toLowerCase().includes(q)))
      .slice(0, 12);
  }, [query, selected, suggestions]);

  const addTag = (tag: string) => {
    const clean = tag.trim();
    if (!clean) return;
    if (!selected.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      onChange([...selected, clean]);
    }
    setQuery("");
  };

  const removeTag = (tag: string) => {
    onChange(selected.filter((s) => s !== tag));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (query.trim()) {
        addTag(query);
      } else if (filteredSuggestions[0]) {
        addTag(filteredSuggestions[0]);
      }
    } else if (e.key === "Backspace" && !query && selected.length > 0) {
      removeTag(selected[selected.length - 1]);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {selected.length} selected
        </span>
      </div>

      <div
        className={`rounded-xl border p-2.5 bg-white/80 dark:bg-slate-900/70 transition-all ${
          error
            ? "border-rose-500 ring-1 ring-rose-500/30"
            : focused
            ? "border-primary-start ring-2 ring-primary-start/20"
            : "border-slate-300/80 dark:border-white/15"
        }`}
      >
        {selected.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-2">
            {selected.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-primary-start/15 text-primary-start dark:text-accent border border-primary-start/25"
              >
                {tag}
                <button
                  type="button"
                  aria-label={`Remove ${tag}`}
                  onClick={() => removeTag(tag)}
                  className="hover:text-rose-500 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={query}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 160)}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 outline-none"
          />
          {query.trim() && (
            <button
              type="button"
              onClick={() => addTag(query)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-primary-start text-white hover:opacity-90 shrink-0"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          )}
        </div>
      </div>

      {/* Quick selectable suggestion chips */}
      <div className="flex flex-wrap gap-1.5 pt-0.5">
        {filteredSuggestions.slice(0, 8).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => addTag(item)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10 hover:border-primary-start/50 hover:text-primary-start dark:hover:text-accent transition-colors"
          >
            <Plus className="w-3 h-3" /> {item}
          </button>
        ))}
      </div>

      {error && <p className="text-xs text-rose-500 font-medium">{error}</p>}
    </div>
  );
}
