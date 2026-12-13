"use client";

import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { UploadCloud, X } from "lucide-react";
import {
  PRODUCT_CATEGORIES,
  type Product,
  type ProductCategory,
} from "@/lib/products";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";
import type { NewProductInput } from "@/lib/useProductStore";

interface ProductFormModalProps {
  open: boolean;
  editingProduct: Product | null;
  onClose: () => void;
  onSave: (data: NewProductInput, editingId?: number) => void;
}

function compressImageToDataUrl(
  file: File,
  maxDimension = 800,
  quality = 0.7,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("Failed to read file as Data URL"));
        return;
      }
      const img = new window.Image();
      img.onload = () => {
        const scale = Math.min(
          1,
          maxDimension / Math.max(img.width, img.height),
        );
        const targetWidth = Math.max(1, Math.round(img.width * scale));
        const targetHeight = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement("canvas");
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas context unavailable"));
          return;
        }

        ctx.fillStyle = "#ECEBE7";
        ctx.fillRect(0, 0, targetWidth, targetHeight);
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () =>
        reject(new Error("Failed to decode image for compression"));
      img.src = reader.result;
    };
    reader.onerror = () => reject(reader.error ?? new Error("File read error"));
    reader.readAsDataURL(file);
  });
}

function ProductFormInner({
  editingProduct,
  onClose,
  onSave,
}: Omit<ProductFormModalProps, "open">) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  useBodyScrollLock(true);

  const [name, setName] = useState(editingProduct?.name ?? "");
  const [brand, setBrand] = useState(editingProduct?.brand ?? "");
  const [category, setCategory] = useState<ProductCategory>(
    editingProduct?.category ?? "Men",
  );
  const [price, setPrice] = useState(
    editingProduct ? String(editingProduct.price) : "",
  );
  const [originalPrice, setOriginalPrice] = useState(
    editingProduct ? String(editingProduct.originalPrice) : "",
  );
  const [stock, setStock] = useState(
    editingProduct ? String(editingProduct.stock) : "5",
  );
  const [material, setMaterial] = useState(editingProduct?.material ?? "");
  const [description, setDescription] = useState(
    editingProduct?.description ?? "",
  );
  const [isLimitedEdition, setIsLimitedEdition] = useState(
    editingProduct?.isLimitedEdition ?? false,
  );
  const [mainImage, setMainImage] = useState(editingProduct?.image ?? "");
  const [galleryImages, setGalleryImages] = useState<string[]>(
    editingProduct?.galleryImages ?? [],
  );
  const [error, setError] = useState("");
  const [isReadingFiles, setIsReadingFiles] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  async function handleMainImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsReadingFiles(true);
    setError("");
    try {
      const dataUrl = await compressImageToDataUrl(file, 800, 0.7);
      setMainImage(dataUrl);
    } catch {
      setError("Could not process the selected main image.");
    } finally {
      setIsReadingFiles(false);
    }
  }

  async function handleGalleryImagesChange(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;

    setIsReadingFiles(true);
    setError("");
    try {
      const dataUrls = await Promise.all(
        files.map((item) => compressImageToDataUrl(item, 800, 0.7)),
      );
      setGalleryImages((prev) => [...prev, ...dataUrls]);
    } catch {
      setError("Could not process one or more gallery images.");
    } finally {
      setIsReadingFiles(false);
      event.target.value = "";
    }
  }

  function handleRemoveGalleryImage(indexToRemove: number) {
    setGalleryImages((prev) =>
      prev.filter((_, index) => index !== indexToRemove),
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const trimmedName = name.trim();
    const trimmedBrand = brand.trim();
    const trimmedMaterial = material.trim();
    const trimmedDescription = description.trim();
    const parsedPrice = Number(price);
    const parsedOriginalPrice = originalPrice.trim()
      ? Number(originalPrice)
      : parsedPrice;
    const parsedStock = Number(stock);

    if (!trimmedName || !trimmedBrand || !trimmedDescription) {
      setError("Please fill in Product Name, Brand, and Description.");
      return;
    }

    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setError("Please enter a valid positive selling price.");
      return;
    }

    if (!Number.isFinite(parsedOriginalPrice) || parsedOriginalPrice < 0) {
      setError("Please enter a valid original price.");
      return;
    }

    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      setError("Stock quantity must be 0 or greater.");
      return;
    }

    if (!mainImage) {
      setError("Please upload a Main 3D Ghost Mannequin Image.");
      return;
    }

    const finalOriginalPrice =
      parsedOriginalPrice > parsedPrice ? parsedOriginalPrice : parsedPrice;

    onSave(
      {
        name: trimmedName,
        brand: trimmedBrand,
        category,
        price: Math.round(parsedPrice),
        originalPrice: Math.round(finalOriginalPrice),
        isNew: editingProduct ? editingProduct.isNew : true,
        image: mainImage,
        galleryImages,
        material: trimmedMaterial || undefined,
        description: trimmedDescription,
        sizes: editingProduct?.sizes ?? ["S", "M", "L", "XL"],
        outOfStockSizes:
          parsedStock === 0
            ? (editingProduct?.sizes ?? ["S", "M", "L", "XL"])
            : (editingProduct?.outOfStockSizes ?? []),
        isLimitedEdition,
        stock: parsedStock,
      },
      editingProduct?.id,
    );
  }

  const inputClass =
    "min-h-11 w-full rounded-xl border border-black/15 bg-[#F7F6F3] px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-[#6B6B6B]/70 transition-colors focus:border-[#FF5A1F] focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5A1F]";

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/65 p-4 md:bg-black/55 md:backdrop-blur-sm sm:p-6"
    >
      <motion.div
        initial={
          prefersReducedMotion
            ? { opacity: 0 }
            : { opacity: 0, y: 24, scale: 0.97 }
        }
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={
          prefersReducedMotion
            ? { opacity: 0 }
            : { opacity: 0, y: 16, scale: 0.97 }
        }
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="relative my-auto flex max-h-[90dvh] w-full max-w-3xl touch-none flex-col overflow-hidden overscroll-contain rounded-3xl border border-black/15 bg-white text-[#111111] shadow-2xl"
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-black/10 px-6 py-5 sm:px-8">
          <div>
            <p className="font-mono text-[11px] font-bold tracking-[0.26em] text-[#FF5A1F] uppercase">
              {editingProduct ? "Update Catalog SKU" : "Create Catalog SKU"}
            </p>
            <h2
              id="product-modal-title"
              className="mt-1 font-display text-3xl font-bold tracking-tight text-[#111111] uppercase italic"
            >
              {editingProduct ? `Edit: ${editingProduct.name}` : "Add New Product"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close product modal"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-[#F2F0EB] text-[#111111] transition-colors hover:border-[#FF5A1F] hover:bg-[#FF5A1F] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Modal Body Form */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-1 touch-pan-y flex-col gap-6 overflow-y-auto overscroll-contain px-6 py-6 sm:px-8"
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* Product Name */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="prod-name"
                className="font-mono text-xs font-bold tracking-[0.18em] text-[#111111] uppercase"
              >
                Product Name <span aria-hidden="true">*</span>
              </label>
              <input
                id="prod-name"
                type="text"
                required
                placeholder="Apex Windbreaker"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
              />
            </div>

            {/* Brand */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="prod-brand"
                className="font-mono text-xs font-bold tracking-[0.18em] text-[#111111] uppercase"
              >
                Brand <span aria-hidden="true">*</span>
              </label>
              <input
                id="prod-brand"
                type="text"
                required
                placeholder="Shark Edge"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className={inputClass}
              />
            </div>

            {/* Category */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="prod-category"
                className="font-mono text-xs font-bold tracking-[0.18em] text-[#111111] uppercase"
              >
                Category
              </label>
              <select
                id="prod-category"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as ProductCategory)
                }
                className={inputClass}
              >
                {PRODUCT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Material / Fabric */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="prod-material"
                className="font-mono text-xs font-bold tracking-[0.18em] text-[#111111] uppercase"
              >
                Material / Fabric
              </label>
              <input
                id="prod-material"
                type="text"
                placeholder="460gsm Brushed Fleece"
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                className={inputClass}
              />
            </div>

            {/* Price */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="prod-price"
                className="font-mono text-xs font-bold tracking-[0.18em] text-[#111111] uppercase"
              >
                Price (₹) <span aria-hidden="true">*</span>
              </label>
              <input
                id="prod-price"
                type="number"
                min={1}
                step={1}
                required
                placeholder="1999"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className={inputClass}
              />
            </div>

            {/* Original Price */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="prod-original-price"
                className="font-mono text-xs font-bold tracking-[0.18em] text-[#111111] uppercase"
              >
                Original Price (₹)
              </label>
              <input
                id="prod-original-price"
                type="number"
                min={0}
                step={1}
                placeholder="2499"
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
                className={inputClass}
              />
            </div>

            {/* Stock Quantity */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="prod-stock"
                className="font-mono text-xs font-bold tracking-[0.18em] text-[#111111] uppercase"
              >
                Stock Quantity <span aria-hidden="true">*</span>
              </label>
              <input
                id="prod-stock"
                type="number"
                min={0}
                step={1}
                required
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className={inputClass}
              />
            </div>

            {/* Is Limited Edition Toggle Switch */}
            <div className="flex items-center justify-between rounded-2xl border border-black/10 bg-[#F7F6F3] px-4 py-3">
              <div>
                <span
                  id="limited-toggle-label"
                  className="block font-mono text-xs font-bold tracking-[0.16em] text-[#111111] uppercase"
                >
                  Is Limited Edition
                </span>
                <span className="text-xs text-[#6B6B6B]">
                  Feature in the Home 3D Runway Carousel
                </span>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={isLimitedEdition}
                aria-labelledby="limited-toggle-label"
                onClick={() => setIsLimitedEdition((prev) => !prev)}
                className={`relative inline-flex h-7 w-13 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5A1F] ${
                  isLimitedEdition ? "bg-[#FF5A1F]" : "bg-black/20"
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                    isLimitedEdition ? "translate-x-7" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            {/* Description */}
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label
                htmlFor="prod-description"
                className="font-mono text-xs font-bold tracking-[0.18em] text-[#111111] uppercase"
              >
                Description <span aria-hidden="true">*</span>
              </label>
              <textarea
                id="prod-description"
                rows={3}
                required
                placeholder="Structured studio silhouette engineered for thermal retention and urban transit."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl border border-black/15 bg-[#F7F6F3] px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-[#6B6B6B]/70 transition-colors focus:border-[#FF5A1F] focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5A1F]"
              />
            </div>
          </div>

          {/* Image Uploads */}
          <div className="grid grid-cols-1 gap-5 border-t border-black/10 pt-5 sm:grid-cols-2">
            {/* Main 3D Ghost Mannequin Image */}
            <div className="flex flex-col gap-2.5">
              <label
                htmlFor="prod-main-image"
                className="font-mono text-xs font-bold tracking-[0.18em] text-[#111111] uppercase"
              >
                Main 3D Ghost Mannequin Image <span aria-hidden="true">*</span>
              </label>

              <label
                htmlFor="prod-main-image"
                className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-black/20 bg-[#F7F6F3] p-5 text-center transition-colors hover:border-[#FF5A1F] hover:bg-[#FF5A1F]/[0.04]"
              >
                <UploadCloud
                  className="h-7 w-7 text-[#FF5A1F]"
                  aria-hidden="true"
                />
                <span className="font-mono text-xs font-bold tracking-wider text-[#111111] uppercase">
                  {mainImage ? "Replace Main PNG" : "Upload Main PNG"}
                </span>
                <span className="text-[11px] text-[#6B6B6B]">
                  Compressed to 800px JPEG (0.7) for localStorage
                </span>
                <input
                  id="prod-main-image"
                  type="file"
                  accept="image/*"
                  onChange={handleMainImageChange}
                  className="sr-only"
                />
              </label>

              {mainImage ? (
                <div className="relative flex items-center gap-3 rounded-2xl border border-black/10 bg-[#ECEBE7] p-3">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-white p-1.5">
                    <Image
                      src={mainImage}
                      alt="Main 3D product preview"
                      fill
                      unoptimized={mainImage.startsWith("data:")}
                      sizes="80px"
                      className="object-contain p-1"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[11px] font-bold text-[#111111] uppercase">
                      Main Image Ready
                    </p>
                    <p className="truncate font-mono text-[10px] text-[#6B6B6B]">
                      {mainImage.startsWith("data:")
                        ? "Base64 Data URL stored"
                        : mainImage}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Remove main image"
                    onClick={() => setMainImage("")}
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white text-[#111111] shadow-sm hover:bg-[#FF3B30] hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ) : null}
            </div>

            {/* Additional Gallery Images */}
            <div className="flex flex-col gap-2.5">
              <label
                htmlFor="prod-gallery-images"
                className="font-mono text-xs font-bold tracking-[0.18em] text-[#111111] uppercase"
              >
                Additional Gallery Images
              </label>

              <label
                htmlFor="prod-gallery-images"
                className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-black/20 bg-[#F7F6F3] p-5 text-center transition-colors hover:border-[#FF5A1F] hover:bg-[#FF5A1F]/[0.04]"
              >
                <UploadCloud
                  className="h-7 w-7 text-[#FF5A1F]"
                  aria-hidden="true"
                />
                <span className="font-mono text-xs font-bold tracking-wider text-[#111111] uppercase">
                  Upload Gallery Images
                </span>
                <span className="text-[11px] text-[#6B6B6B]">
                  Select multiple PNG/JPG angles
                </span>
                <input
                  id="prod-gallery-images"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleGalleryImagesChange}
                  className="sr-only"
                />
              </label>

              {galleryImages.length > 0 ? (
                <div className="flex flex-wrap gap-2.5 rounded-2xl border border-black/10 bg-[#ECEBE7] p-3">
                  {galleryImages.map((imgSrc, idx) => (
                    <div
                      key={`${imgSrc.slice(0, 24)}-${idx}`}
                      className="relative h-16 w-16 overflow-hidden rounded-xl border border-black/10 bg-white p-1"
                    >
                      <Image
                        src={imgSrc}
                        alt={`Gallery preview ${idx + 1}`}
                        fill
                        unoptimized={imgSrc.startsWith("data:")}
                        sizes="64px"
                        className="object-contain p-1"
                      />
                      <button
                        type="button"
                        aria-label={`Remove gallery image ${idx + 1}`}
                        onClick={() => handleRemoveGalleryImage(idx)}
                        className="absolute top-0.5 right-0.5 inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-[#111111] text-white hover:bg-[#FF3B30]"
                      >
                        <X className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-xl border border-[#FF3B30]/30 bg-[#FF3B30]/10 px-4 py-2.5 font-mono text-xs font-semibold text-[#FF3B30]"
            >
              {error}
            </p>
          ) : null}

          {/* Modal Footer Actions */}
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-black/10 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-11 cursor-pointer items-center rounded-xl border border-black/15 bg-white px-5 py-2.5 font-mono text-xs font-bold tracking-widest text-[#111111] uppercase transition-colors hover:border-[#111111]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isReadingFiles}
              className="inline-flex min-h-11 cursor-pointer items-center rounded-xl bg-[#FF5A1F] px-7 py-2.5 font-mono text-xs font-bold tracking-[0.2em] text-white uppercase shadow-[0_10px_24px_rgba(255,90,31,0.3)] transition-colors hover:bg-[#e54b12] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isReadingFiles
                ? "Processing Images..."
                : editingProduct
                  ? "Save Changes"
                  : "Save Product"}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

export default function ProductFormModal({
  open,
  editingProduct,
  onClose,
  onSave,
}: ProductFormModalProps) {
  return (
    <AnimatePresence>
      {open ? (
        <ProductFormInner
          key={editingProduct ? `edit-${editingProduct.id}` : "create-new"}
          editingProduct={editingProduct}
          onClose={onClose}
          onSave={onSave}
        />
      ) : null}
    </AnimatePresence>
  );
}
