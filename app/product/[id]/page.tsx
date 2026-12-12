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
  const product = Number.isInteger(numericId)
    ? getProductById(numericId)
    : undefined;

  if (!product) {
    notFound();
  }

  return (
    <div className="flex min-h-dvh flex-col bg-[#F2F0EB] text-[#111111]">
      <Navbar className="sticky top-0 z-40" />
      <div className="flex-1">
        <ProductDetailClient product={product} />
      </div>
      <Footer />
    </div>
  );
}
