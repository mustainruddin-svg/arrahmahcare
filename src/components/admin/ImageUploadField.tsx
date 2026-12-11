"use client";

import { useState } from "react";
import { Upload, X, Loader2, FileText, ExternalLink } from "lucide-react";

interface ImageUploadFieldProps {
  label?: string;
  name?: string;
  defaultValue?: string;
  folder?: string;
  allowDocument?: boolean;
}

const MAX_DIMENSION = 1600;
const JPEG_QUALITY = 0.82;

/**
 * Resize and compress raster images in the browser before uploading
 * so large camera/phone photos shrink from several MB to ~150-300 KB.
 */
async function compressImage(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/svg+xml" || file.type === "image/gif") {
    return file;
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      let { width, height } = img;
      if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
        if (width >= height) {
          height = Math.round((height * MAX_DIMENSION) / width);
          width = MAX_DIMENSION;
        } else {
          width = Math.round((width * MAX_DIMENSION) / height);
          height = MAX_DIMENSION;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }

      // Fill white background in case PNG has transparency before JPEG encoding
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve(file);
            return;
          }
          const baseName = file.name.replace(/\.[^/.]+$/, "");
          resolve(new File([blob], `${baseName}.jpg`, { type: "image/jpeg" }));
        },
        "image/jpeg",
        JPEG_QUALITY
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

export function ImageUploadField({
  label = "Foto Banner / Cover Program",
  name = "coverImage",
  defaultValue = "",
  folder = "programs",
  allowDocument = false,
}: ImageUploadFieldProps) {
  const [imageUrl, setImageUrl] = useState<string>(defaultValue);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const isPdfUrl = (url: string) => /\.pdf($|\?)/i.test(url.trim());

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setError(null);

    try {
      const processedFile = await compressImage(file);
      const maxBytes = allowDocument && file.type === "application/pdf" ? 10 * 1024 * 1024 : 4 * 1024 * 1024;

      if (processedFile.size > maxBytes) {
        throw new Error(
          allowDocument && file.type === "application/pdf"
            ? "Ukuran PDF maksimal 10 MB."
            : "Ukuran foto setelah kompresi masih di atas 4 MB. Gunakan foto yang lebih kecil."
        );
      }

      const formData = new FormData();
      formData.append("file", processedFile);
      formData.append("folder", folder);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Gagal mengunggah foto");
      }

      setImageUrl(data.url);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal mengunggah foto";
      setError(msg);
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemove = () => {
    setImageUrl("");
  };

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-text-primary">
        {label}
      </label>

      {/* Hidden input to pass value in form submission */}
      <input type="hidden" name={name} value={imageUrl} />

      {imageUrl ? (
        isPdfUrl(imageUrl) ? (
          <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl border border-border bg-slate-50 max-w-md">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center flex-shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-text-primary truncate">Dokumen PDF Terunggah</p>
                <a
                  href={imageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] text-brand-sky-dark hover:underline inline-flex items-center gap-1"
                >
                  <span>Buka Dokumen</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
            <button
              type="button"
              onClick={handleRemove}
              className="p-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition-colors text-xs font-semibold flex items-center gap-1 flex-shrink-0"
            >
              <X className="w-3.5 h-3.5" />
              <span>Ganti</span>
            </button>
          </div>
        ) : (
          <div className="relative rounded-2xl overflow-hidden border border-border bg-slate-50 group max-w-md h-48">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl}
              alt="Preview Banner"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleRemove}
                className="p-2 rounded-full bg-red-600 text-white hover:bg-red-700 shadow-md transition-all text-xs flex items-center gap-1 font-semibold"
              >
                <X className="w-4 h-4" />
                <span>Hapus / Ganti Foto</span>
              </button>
            </div>
            <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded-md bg-black/60 text-white text-[10px] font-mono truncate max-w-[90%]">
              {imageUrl}
            </div>
          </div>
        )
      ) : (
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <label className="w-full sm:w-auto cursor-pointer inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-brand-sky text-brand-sky-dark hover:bg-brand-sky-soft/40 transition-colors text-xs font-semibold">
            {isUploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-brand-sky-dark" />
                <span>Mengunggah...</span>
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                <span>{allowDocument ? "Pilih PDF atau Foto" : "Pilih Foto dari Komputer"}</span>
              </>
            )}
            <input
              type="file"
              accept={allowDocument ? "image/*,application/pdf" : "image/*"}
              className="hidden"
              disabled={isUploading}
              onChange={handleFileChange}
            />
          </label>

          <span className="text-xs text-text-muted">atau tempel URL:</span>

          <div className="flex-1 w-full">
            <input
              type="url"
              placeholder="https://..."
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-border text-xs focus:outline-none focus:ring-2 focus:ring-brand-sky"
            />
          </div>
        </div>
      )}

      {error && <p className="text-[11px] text-red-500 font-medium">{error}</p>}
      <p className="text-[11px] text-text-muted">
        {allowDocument
          ? "Mendukung dokumen PDF (maks. 10 MB) atau gambar JPG/PNG/WEBP (otomatis dikompres) ke Supabase Storage."
          : "Foto otomatis dikompres & dioptimalkan sebelum disimpan ke CDN Supabase Storage (JPG, PNG, WEBP)."}
      </p>
    </div>
  );
}
