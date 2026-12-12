import { Suspense } from "react";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import ProductDetailClient from "@/components/ProductDetailClient";
import { getProductById, PRODUCTS } from "@/lib/products";

export function generateStaticParams() {
  return PRODUCTS.map((product) => ({
    id: String(product.id),
  }));
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numericId = Number(id);

  if (!Number.isInteger(numericId) || numericId <= 0) {
    notFound();
  }

  const fallbackProduct = getProductById(numericId);

  return (
    <div className="flex min-h-dvh flex-col bg-[#F2F0EB] text-[#111111]">
      <Navbar className="sticky top-0 z-40" />
      <div className="flex-1">
        <Suspense
          fallback={
            <main className="mx-auto max-w-7xl px-6 py-12 font-mono text-xs tracking-widest text-[#6B6B6B] uppercase sm:px-8">
              Loading product...
            </main>
          }
        >
          <ProductDetailClient
            productId={numericId}
            fallbackProduct={fallbackProduct}
          />
        </Suspense>
      </div>
      <Footer />
    </div>
  );
}
