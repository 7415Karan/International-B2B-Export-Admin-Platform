"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  UploadCloud,
  Image as ImageIcon,
  Star,
  Trash2,
  RefreshCw,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Link2,
  Sparkles,
  Cloud,
} from "lucide-react";

import { OptimizedImage } from "@/components/ui/OptimizedImage";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/FormField";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import {
  ALLOWED_IMAGE_EXTENSIONS_LABEL,
  MAX_PRODUCT_GALLERY_IMAGES,
  buildDefaultProductAltText,
  formatFileSize,
  isCloudinaryUrl,
  validateImageFileClient,
} from "@/lib/imageUtils";

export interface GalleryImageItem {
  localKey: string;
  id?: string;
  url: string;
  cloudinaryPublicId?: string | null;
  altText: string;
  isPrimary: boolean;
  displayOrder: number;
  width?: number;
  height?: number;
  bytes?: number;
  format?: string;
}

interface UploadTask {
  id: string;
  fileName: string;
  fileSize: number;
  progress: number;
  status: "uploading" | "success" | "error";
  error?: string;
}

interface ProductImageGalleryManagerProps {
  images: GalleryImageItem[];
  productName: string;
  onChange: (nextImages: GalleryImageItem[]) => void;
  maxImages?: number;
}

export const ProductImageGalleryManager: React.FC<
  ProductImageGalleryManagerProps
> = ({
  images,
  productName,
  onChange,
  maxImages = MAX_PRODUCT_GALLERY_IMAGES,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [uploadTasks, setUploadTasks] = useState<UploadTask[]>([]);
  const [replacingKey, setReplacingKey] = useState<string | null>(null);
  const [replaceProgress, setReplaceProgress] = useState<number>(0);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [globalSuccess, setGlobalSuccess] = useState<string | null>(null);
  const [cloudinaryConfigured, setCloudinaryConfigured] = useState<
    boolean | null
  >(null);

  // Track Cloudinary publicIds uploaded during this form session (not yet saved to DB)
  const [sessionPublicIds, setSessionPublicIds] = useState<Set<string>>(
    () => new Set()
  );

  // Optional external URL fallback toggle
  const [showUrlPanel, setShowUrlPanel] = useState(false);
  const [externalUrl, setExternalUrl] = useState("");
  const [externalAlt, setExternalAlt] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/admin/media/upload")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && typeof data.configured === "boolean") {
          setCloudinaryConfigured(data.configured);
        }
      })
      .catch(() => {
        if (active) setCloudinaryConfigured(null);
      });
    return () => {
      active = false;
    };
  }, []);

  /**
   * Perform XHR upload with real byte-level progress tracking
   */
  const uploadSingleFileViaXHR = (
    file: File,
    options: { replacePublicId?: string; altText?: string },
    onProgress: (pct: number) => void
  ): Promise<{
    url: string;
    cloudinaryPublicId: string;
    altText: string;
    width?: number;
    height?: number;
    bytes?: number;
    format?: string;
  }> => {
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "products");
      if (options.altText) {
        formData.append("altText", options.altText);
      }
      if (options.replacePublicId) {
        formData.append("replacePublicId", options.replacePublicId);
      }

      const xhr = new XMLHttpRequest();
      xhr.open("POST", "/api/admin/media/upload", true);

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && event.total > 0) {
          const pct = Math.min(99, Math.round((event.loaded / event.total) * 100));
          onProgress(pct);
        }
      };

      xhr.onload = () => {
        try {
          const response = JSON.parse(xhr.responseText || "{}");
          if (xhr.status >= 200 && xhr.status < 300 && response.success) {
            onProgress(100);
            resolve(response.data);
          } else {
            reject(
              new Error(
                response.error || `Upload failed with status ${xhr.status}`
              )
            );
          }
        } catch {
          reject(new Error("Invalid response received from media server."));
        }
      };

      xhr.onerror = () => {
        reject(new Error("Network error occurred during image upload."));
      };

      xhr.send(formData);
    });
  };

  /**
   * Re-index displayOrder and guarantee exactly one primary image
   */
  const normalizeAndEmit = (list: GalleryImageItem[]) => {
    if (list.length === 0) {
      onChange([]);
      return;
    }
    let primaryIdx = list.findIndex((i) => i.isPrimary);
    if (primaryIdx === -1) primaryIdx = 0;

    onChange(
      list.map((item, idx) => ({
        ...item,
        isPrimary: idx === primaryIdx,
        displayOrder: idx + 1,
      }))
    );
  };

  /**
   * Handle selecting or dropping multiple files
   */
  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    setGlobalError(null);
    setGlobalSuccess(null);

    const remainingSlots = maxImages - images.length;
    if (remainingSlots <= 0) {
      setGlobalError(`Maximum gallery limit of ${maxImages} images reached.`);
      return;
    }

    const incoming = Array.from(fileList).slice(0, remainingSlots);
    if (fileList.length > remainingSlots) {
      setGlobalError(
        `Only ${remainingSlots} more image slot(s) available (limit ${maxImages} images per product).`
      );
    }

    let currentGallery = [...images];

    for (const file of incoming) {
      const taskId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const validation = validateImageFileClient(file);

      if (!validation.valid) {
        setUploadTasks((prev) => [
          {
            id: taskId,
            fileName: file.name,
            fileSize: file.size,
            progress: 0,
            status: "error",
            error: validation.error,
          },
          ...prev,
        ]);
        continue;
      }

      setUploadTasks((prev) => [
        {
          id: taskId,
          fileName: file.name,
          fileSize: file.size,
          progress: 5,
          status: "uploading",
        },
        ...prev,
      ]);

      try {
        const defaultAlt = buildDefaultProductAltText(
          productName,
          currentGallery.length,
          currentGallery.length === 0
        );

        const uploaded = await uploadSingleFileViaXHR(
          file,
          { altText: defaultAlt },
          (pct) => {
            setUploadTasks((prev) =>
              prev.map((t) => (t.id === taskId ? { ...t, progress: pct } : t))
            );
          }
        );

        setUploadTasks((prev) =>
          prev.map((t) =>
            t.id === taskId ? { ...t, progress: 100, status: "success" } : t
          )
        );

        setSessionPublicIds((prev) => {
          const next = new Set(prev);
          next.add(uploaded.cloudinaryPublicId);
          return next;
        });

        const newItem: GalleryImageItem = {
          localKey: `img-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          url: uploaded.url,
          cloudinaryPublicId: uploaded.cloudinaryPublicId,
          altText: uploaded.altText || defaultAlt,
          isPrimary: currentGallery.length === 0,
          displayOrder: currentGallery.length + 1,
          width: uploaded.width,
          height: uploaded.height,
          bytes: uploaded.bytes,
          format: uploaded.format,
        };

        currentGallery = [...currentGallery, newItem];
        normalizeAndEmit(currentGallery);
        setGlobalSuccess(
          `Uploaded "${file.name}" securely to Cloudinary CDN.`
        );
      } catch (err: unknown) {
        const msg =
          err instanceof Error ? err.message : "Upload failed";
        setUploadTasks((prev) =>
          prev.map((t) =>
            t.id === taskId ? { ...t, status: "error", error: msg } : t
          )
        );
      }
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  /**
   * Handle replacing an existing gallery image slot atomically
   */
  const handleReplaceFile = async (file: File | undefined) => {
    if (!file || !replacingKey) return;

    setGlobalError(null);
    setGlobalSuccess(null);

    const targetItem = images.find((i) => i.localKey === replacingKey);
    if (!targetItem) {
      setReplacingKey(null);
      return;
    }

    const validation = validateImageFileClient(file);
    if (!validation.valid) {
      setGlobalError(validation.error || "Invalid replacement image.");
      setReplacingKey(null);
      return;
    }

    setReplaceProgress(5);
    try {
      // Only immediately delete old Cloudinary asset if it came from this unsaved session;
      // otherwise PUT /api/products/[id] cleans up removed persisted assets on Save
      const shouldDestroyInline =
        targetItem.cloudinaryPublicId &&
        sessionPublicIds.has(targetItem.cloudinaryPublicId);

      const uploaded = await uploadSingleFileViaXHR(
        file,
        {
          replacePublicId: shouldDestroyInline
            ? targetItem.cloudinaryPublicId || undefined
            : undefined,
          altText: targetItem.altText,
        },
        (pct) => setReplaceProgress(pct)
      );

      setSessionPublicIds((prev) => {
        const next = new Set(prev);
        if (targetItem.cloudinaryPublicId) {
          next.delete(targetItem.cloudinaryPublicId);
        }
        next.add(uploaded.cloudinaryPublicId);
        return next;
      });

      const updatedList = images.map((item) =>
        item.localKey === replacingKey
          ? {
              ...item,
              url: uploaded.url,
              cloudinaryPublicId: uploaded.cloudinaryPublicId,
              width: uploaded.width,
              height: uploaded.height,
              bytes: uploaded.bytes,
              format: uploaded.format,
            }
          : item
      );

      normalizeAndEmit(updatedList);
      setGlobalSuccess(
        `Replaced image slot #${targetItem.displayOrder} with optimized Cloudinary upload.`
      );
    } catch (err: unknown) {
      setGlobalError(
        err instanceof Error ? err.message : "Failed to replace image."
      );
    } finally {
      setReplacingKey(null);
      setReplaceProgress(0);
      if (replaceInputRef.current) {
        replaceInputRef.current.value = "";
      }
    }
  };

  /**
   * Remove an image from the gallery (and immediately delete uncommitted Cloudinary uploads)
   */
  const handleRemoveImage = async (item: GalleryImageItem) => {
    setGlobalError(null);
    setGlobalSuccess(null);

    const remaining = images.filter((i) => i.localKey !== item.localKey);
    normalizeAndEmit(remaining);

    // If uploaded in this session and not yet saved in DB, immediately clean up Cloudinary
    if (item.cloudinaryPublicId && sessionPublicIds.has(item.cloudinaryPublicId)) {
      try {
        await fetch("/api/admin/media/delete", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ publicId: item.cloudinaryPublicId }),
        });
        setSessionPublicIds((prev) => {
          const next = new Set(prev);
          next.delete(item.cloudinaryPublicId!);
          return next;
        });
      } catch {
        // Non-blocking cleanup
      }
    }
  };

  const handleSetPrimary = (localKey: string) => {
    const next = images.map((item) => ({
      ...item,
      isPrimary: item.localKey === localKey,
    }));
    normalizeAndEmit(next);
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    const copy = [...images];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    normalizeAndEmit(copy);
  };

  const handleAltChange = (localKey: string, altText: string) => {
    onChange(
      images.map((item) =>
        item.localKey === localKey ? { ...item, altText } : item
      )
    );
  };

  const handleAddExternalUrl = () => {
    setGlobalError(null);
    const trimmedUrl = externalUrl.trim();
    if (!trimmedUrl) return;

    try {
      const parsed = new URL(trimmedUrl);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        throw new Error("Invalid protocol");
      }
    } catch {
      setGlobalError("Please enter a valid https:// image URL.");
      return;
    }

    if (images.length >= maxImages) {
      setGlobalError(`Maximum of ${maxImages} images allowed.`);
      return;
    }

    const nextItem: GalleryImageItem = {
      localKey: `ext-${Date.now()}`,
      url: trimmedUrl,
      cloudinaryPublicId: null,
      altText:
        externalAlt.trim() ||
        buildDefaultProductAltText(
          productName,
          images.length,
          images.length === 0
        ),
      isPrimary: images.length === 0,
      displayOrder: images.length + 1,
    };

    normalizeAndEmit([...images, nextItem]);
    setExternalUrl("");
    setExternalAlt("");
    setShowUrlPanel(false);
    setGlobalSuccess("Added image URL to product gallery.");
  };

  return (
    <div className="space-y-4">
      {/* Cloudinary readiness banner (safe, never exposes secrets) */}
      {cloudinaryConfigured === false && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
          <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Cloudinary Credentials Pending in Server Environment</p>
            <p className="text-[11px] text-amber-800 mt-0.5 leading-relaxed">
              Add <code className="font-mono bg-amber-100 px-1 rounded">NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME</code>,{" "}
              <code className="font-mono bg-amber-100 px-1 rounded">CLOUDINARY_API_KEY</code>, and{" "}
              <code className="font-mono bg-amber-100 px-1 rounded">CLOUDINARY_API_SECRET</code> to your{" "}
              <code className="font-mono bg-amber-100 px-1 rounded">.env</code> file to enable direct server-side uploads.
              You can still manage ALT texts, ordering, or external URLs below.
            </p>
          </div>
        </div>
      )}

      {/* Drag & Drop Upload Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFilesSelected(e.dataTransfer.files);
        }}
        className={cn(
          "rounded-xl border-2 border-dashed p-6 transition-all text-center",
          isDragging
            ? "border-brand-primary bg-brand-light/70"
            : "border-brand-border bg-brand-bg/50 hover:border-brand-secondary/60"
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="hidden"
          onChange={(e) => handleFilesSelected(e.target.files)}
        />
        <input
          ref={replaceInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="hidden"
          onChange={(e) => handleReplaceFile(e.target.files?.[0])}
        />

        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-primary/10 text-brand-primary mb-3">
          <UploadCloud className="h-6 w-6" />
        </div>

        <p className="text-sm font-bold text-brand-dark">
          Drag &amp; drop commodity photos here, or select files
        </p>
        <p className="text-xs text-brand-muted mt-1">
          Supports {ALLOWED_IMAGE_EXTENSIONS_LABEL} up to 5 MB each &middot; Up to{" "}
          {maxImages} gallery images ({images.length}/{maxImages} added)
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={images.length >= maxImages}
            leftIcon={<ImageIcon className="h-3.5 w-3.5" />}
          >
            Upload via Cloudinary
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setShowUrlPanel((prev) => !prev)}
            leftIcon={<Link2 className="h-3.5 w-3.5" />}
          >
            {showUrlPanel ? "Hide External URL" : "Add Image URL"}
          </Button>
        </div>
      </div>

      {/* Collapsible External URL Fallback */}
      {showUrlPanel && (
        <div className="p-4 rounded-xl border border-brand-border bg-white space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              placeholder="https://res.cloudinary.com/..."
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              leftIcon={<Link2 className="h-3.5 w-3.5" />}
            />
            <Input
              placeholder="Descriptive ALT text (optional)"
              value={externalAlt}
              onChange={(e) => setExternalAlt(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setShowUrlPanel(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleAddExternalUrl}
            >
              Add to Gallery
            </Button>
          </div>
        </div>
      )}

      {/* Status Banners */}
      {globalError && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
            <span>{globalError}</span>
          </div>
          <button
            type="button"
            onClick={() => setGlobalError(null)}
            className="text-[11px] font-bold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {globalSuccess && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>{globalSuccess}</span>
          </div>
          <button
            type="button"
            onClick={() => setGlobalSuccess(null)}
            className="text-[11px] font-bold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Active Upload Queue with Real Progress Bars */}
      {uploadTasks.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand-muted">
              Upload Activity
            </span>
            <button
              type="button"
              onClick={() =>
                setUploadTasks((prev) =>
                  prev.filter((t) => t.status === "uploading")
                )
              }
              className="text-[11px] text-brand-primary font-semibold hover:underline"
            >
              Clear completed
            </button>
          </div>

          {uploadTasks.map((task) => (
            <div
              key={task.id}
              className="p-3 rounded-lg border border-brand-border bg-white flex flex-col gap-1.5 text-left"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  {task.status === "uploading" && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-primary shrink-0" />
                  )}
                  {task.status === "success" && (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  )}
                  {task.status === "error" && (
                    <AlertCircle className="h-3.5 w-3.5 text-rose-600 shrink-0" />
                  )}
                  <span className="font-semibold text-brand-dark truncate">
                    {task.fileName}
                  </span>
                  <span className="text-[11px] text-brand-muted shrink-0">
                    ({formatFileSize(task.fileSize)})
                  </span>
                </div>
                <span className="text-[11px] font-bold text-brand-dark shrink-0">
                  {task.status === "uploading"
                    ? `${task.progress}%`
                    : task.status === "success"
                    ? "Uploaded"
                    : "Failed"}
                </span>
              </div>

              {task.status === "uploading" && (
                <div className="h-1.5 w-full rounded-full bg-brand-light overflow-hidden">
                  <div
                    className="h-full bg-brand-primary transition-all duration-150"
                    style={{ width: `${task.progress}%` }}
                  />
                </div>
              )}

              {task.status === "error" && task.error && (
                <p className="text-[11px] text-rose-700">{task.error}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Gallery Preview Grid */}
      {images.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {images.map((item, idx) => {
            const isSlotReplacing = replacingKey === item.localKey;
            const isHostedCloudinary =
              Boolean(item.cloudinaryPublicId) || isCloudinaryUrl(item.url);

            return (
              <div
                key={item.localKey}
                className={cn(
                  "rounded-xl border bg-white overflow-hidden flex flex-col transition-all",
                  item.isPrimary
                    ? "border-brand-accent ring-1 ring-brand-accent/40 shadow-subtle"
                    : "border-brand-border"
                )}
              >
                {/* Image Thumbnail */}
                <div className="relative aspect-[4/3] w-full bg-brand-light overflow-hidden">
                  <OptimizedImage
                    src={item.url}
                    alt={
                      item.altText ||
                      buildDefaultProductAltText(productName, idx, item.isPrimary)
                    }
                    fill
                    cloudinaryOptions={{ width: 640, crop: "limit" }}
                    className="object-cover"
                  />

                  {isSlotReplacing && (
                    <div className="absolute inset-0 bg-brand-dark/75 backdrop-blur-xs flex flex-col items-center justify-center p-4 text-white">
                      <Loader2 className="h-6 w-6 animate-spin mb-2" />
                      <span className="text-xs font-bold">
                        Replacing image... {replaceProgress}%
                      </span>
                      <div className="w-32 h-1.5 bg-white/20 rounded-full mt-2 overflow-hidden">
                        <div
                          className="h-full bg-brand-accent transition-all"
                          style={{ width: `${replaceProgress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Top Badges */}
                  <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1.5">
                    {item.isPrimary ? (
                      <Badge variant="accent" className="shadow-sm">
                        <Star className="h-3 w-3 mr-1 fill-current" />
                        Primary
                      </Badge>
                    ) : (
                      <span className="px-2 py-0.5 rounded bg-black/60 text-white text-[10px] font-bold">
                        #{idx + 1}
                      </span>
                    )}

                    <span
                      className={cn(
                        "inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold backdrop-blur-sm",
                        isHostedCloudinary
                          ? "bg-emerald-900/80 text-emerald-100"
                          : "bg-black/60 text-white/90"
                      )}
                    >
                      <Cloud className="h-2.5 w-2.5" />
                      {isHostedCloudinary ? "Cloudinary" : "External URL"}
                    </span>
                  </div>
                </div>

                {/* Metadata + ALT Text Input */}
                <div className="p-3.5 space-y-3 flex-1 flex flex-col justify-between text-left">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-brand-dark">
                        Accessible ALT Text
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          handleAltChange(
                            item.localKey,
                            buildDefaultProductAltText(
                              productName,
                              idx,
                              item.isPrimary
                            )
                          )
                        }
                        className="text-[10px] font-semibold text-brand-primary hover:underline inline-flex items-center gap-0.5"
                        title="Generate SEO-friendly B2B ALT text"
                      >
                        <Sparkles className="h-2.5 w-2.5" />
                        Auto-fill
                      </button>
                    </div>
                    <Input
                      value={item.altText}
                      onChange={(e) =>
                        handleAltChange(item.localKey, e.target.value)
                      }
                      placeholder="Describe produce grading, cultivar, or packaging..."
                      className="text-xs h-8 py-1"
                    />
                    {item.cloudinaryPublicId && (
                      <p
                        className="mt-1.5 text-[10px] font-mono text-brand-muted truncate"
                        title={item.cloudinaryPublicId}
                      >
                        ID: {item.cloudinaryPublicId}
                      </p>
                    )}
                  </div>

                  {/* Card Actions */}
                  <div className="pt-2 border-t border-brand-border/70 flex items-center justify-between gap-1">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleMove(idx, -1)}
                        disabled={idx === 0}
                        title="Move earlier"
                        className="p-1.5 rounded border border-brand-border text-brand-dark hover:bg-brand-light disabled:opacity-35 disabled:cursor-not-allowed"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMove(idx, 1)}
                        disabled={idx === images.length - 1}
                        title="Move later"
                        className="p-1.5 rounded border border-brand-border text-brand-dark hover:bg-brand-light disabled:opacity-35 disabled:cursor-not-allowed"
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>

                      {!item.isPrimary && (
                        <button
                          type="button"
                          onClick={() => handleSetPrimary(item.localKey)}
                          className="px-2 py-1 rounded border border-brand-border text-[11px] font-semibold text-brand-primary hover:bg-brand-light"
                        >
                          Set Primary
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setReplacingKey(item.localKey);
                          replaceInputRef.current?.click();
                        }}
                        disabled={isSlotReplacing}
                        title="Replace this image"
                        className="p-1.5 rounded border border-brand-border text-brand-secondary hover:bg-brand-light disabled:opacity-50"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(item)}
                        title="Remove image"
                        className="p-1.5 rounded border border-rose-200 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-6 rounded-xl border border-brand-border bg-white text-center text-xs text-brand-muted">
          No product photographs added yet. Upload at least one export commodity
          photo using Cloudinary or add an image URL.
        </div>
      )}
    </div>
  );
};
