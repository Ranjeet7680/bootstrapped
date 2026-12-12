"use client";

import React, { useRef, useState } from "react";
import { CheckCircle2, FileText, Loader2, ShieldCheck, Trash2, UploadCloud, AlertCircle } from "lucide-react";
import type { UploadedAttachmentMeta } from "@/types/recruitment";

interface DragDropUploadProps {
  kind: UploadedAttachmentMeta["kind"];
  label: string;
  helperText: string;
  accept?: string;
  uploaded?: { id: string; name: string; sizeBytes?: number; scanSummary?: string } | null;
  onUploaded: (meta: UploadedAttachmentMeta) => void;
  onRemoved?: () => void;
  required?: boolean;
  error?: string;
}

export function DragDropUpload({
  kind,
  label,
  helperText,
  accept = ".pdf,.doc,.docx,.png,.jpg,.jpeg",
  uploaded,
  onUploaded,
  onRemoved,
  required,
  error,
}: DragDropUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    setUploadError(null);
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("File exceeds maximum allowed size of 5 MB.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("kind", kind);

      const res = await fetch("/api/recruitment/upload", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as {
        attachment?: UploadedAttachmentMeta;
        error?: string;
      };
      if (!res.ok || !json.attachment) {
        setUploadError(json.error || "Upload failed. Please try another file.");
        return;
      }
      onUploaded(json.attachment);
    } catch {
      setUploadError("Network error while uploading document.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-slate-800 dark:text-slate-100">
        {label} {required && <span className="text-rose-500">*</span>}
      </label>

      {uploaded?.id ? (
        <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-slate-900 dark:text-white truncate flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span className="truncate">{uploaded.name}</span>
              </div>
              <div className="text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-1 mt-0.5">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  {uploaded.scanSummary || "Verified & malware scanned"}
                  {uploaded.sizeBytes
                    ? ` • ${(uploaded.sizeBytes / 1024).toFixed(0)} KB`
                    : ""}
                </span>
              </div>
            </div>
          </div>
          {onRemoved && (
            <button
              type="button"
              onClick={onRemoved}
              aria-label={`Remove ${uploaded.name}`}
              className="p-2 rounded-lg text-rose-500 hover:bg-rose-500/10 transition-colors shrink-0"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const dropped = e.dataTransfer.files?.[0];
            if (dropped) handleFile(dropped);
          }}
          className={`relative rounded-2xl border-2 border-dashed p-5 text-center cursor-pointer transition-all outline-none focus-visible:ring-2 focus-visible:ring-primary-start ${
            dragging
              ? "border-primary-start bg-primary-start/10 scale-[1.01]"
              : error || uploadError
              ? "border-rose-400 bg-rose-500/5"
              : "border-slate-300 dark:border-white/20 hover:border-primary-start/60 bg-white/50 dark:bg-slate-900/50"
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
              e.target.value = "";
            }}
          />

          {uploading ? (
            <div className="flex flex-col items-center gap-2 py-2">
              <Loader2 className="w-7 h-7 text-primary-start animate-spin" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Scanning & encrypting upload...
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-1.5">
              <div className="p-2.5 rounded-xl bg-primary-start/10 text-primary-start dark:text-accent">
                <UploadCloud className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                Drag & drop file here, or <span className="text-primary-start dark:text-accent underline">browse</span>
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{helperText}</p>
            </div>
          )}
        </div>
      )}

      {(uploadError || error) && (
        <p className="text-xs text-rose-500 font-medium flex items-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          {uploadError || error}
        </p>
      )}
    </div>
  );
}
