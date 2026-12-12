export type ProductSize = "S" | "M" | "L" | "XL" | "XXL";
export type ProductCategory = "Men" | "Women" | "Accessories";

export interface Product {
  id: number;
  name: string;
  brand: string;
  category: ProductCategory;
  price: number;
  originalPrice: number;
  priceFormatted: string;
  discountPercent?: number;
  isNew?: boolean;
  image: string;
  description: string;
  sizes: ProductSize[];
  outOfStockSizes?: ProductSize[];
  isLimitedEdition: boolean;
  stock: number;
}

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  "Men",
  "Women",
  "Accessories",
];

export const ALL_PRODUCT_SIZES: ProductSize[] = ["S", "M", "L", "XL", "XXL"];

export const PRODUCTS: Product[] = [
  {
    id: 1,
    name: "Pro Track Jacket",
    brand: "Gymshark",
    category: "Men",
    price: 1499,
    originalPrice: 1899,
    priceFormatted: "₹1,499",
    discountPercent: 20,
    isNew: true,
    image: "/images/track-jacket-blue.png",
    description:
      "Dense performance cotton blend with articulated raglan seams and athletic storm-collar cut.",
    sizes: ["S", "M", "L", "XL", "XXL"],
    outOfStockSizes: ["XXL"],
    isLimitedEdition: false,
    stock: 8,
  },
  {
    id: 2,
    name: "Heavyweight Hoodie",
    brand: "Adidas",
    category: "Men",
    price: 1999,
    originalPrice: 2499,
    priceFormatted: "₹1,999",
    discountPercent: 20,
    isNew: true,
    image: "/images/hoodie-black.png",
    description:
      "460gsm brushed fleece engineered for structured drape, thermal retention, and studio-to-street comfort.",
    sizes: ["S", "M", "L", "XL"],
    outOfStockSizes: ["XL"],
    isLimitedEdition: true,
    stock: 4,
  },
  {
    id: 3,
    name: "Camo Sport Top",
    brand: "Adidas",
    category: "Women",
    price: 1299,
    originalPrice: 1599,
    priceFormatted: "₹1,299",
    isNew: false,
    image: "/images/adidas-jackets.png",
    description:
      "Micro-perforated digital camo weave with moisture-wicking compression fit for high-output intervals.",
    sizes: ["S", "M", "L", "XL"],
    outOfStockSizes: ["S"],
    isLimitedEdition: false,
    stock: 10,
  },
  {
    id: 4,
    name: "Graphic Oversized Tee",
    brand: "Streetwear",
    category: "Men",
    price: 899,
    originalPrice: 1125,
    priceFormatted: "₹899",
    discountPercent: 20,
    isNew: false,
    image: "/images/graphic-tee.png",
    description:
      "Dropped-shoulder heavyweight jersey finished with sharp graphic contrast print.",
    sizes: ["S", "M", "L", "XL", "XXL"],
    outOfStockSizes: [],
    isLimitedEdition: false,
    stock: 12,
  },
  {
    id: 5,
    name: "Track Pants",
    brand: "Gymshark",
    category: "Women",
    price: 1199,
    originalPrice: 1499,
    priceFormatted: "₹1,199",
    isNew: true,
    image: "/images/track-pant.png",
    description:
      "Tapered kinetic silhouette featuring matte zip pockets and four-way stretch ankle cuffs.",
    sizes: ["S", "M", "L", "XL"],
    outOfStockSizes: ["XL"],
    isLimitedEdition: false,
    stock: 7,
  },
  {
    id: 6,
    name: "Zip-Up Jacket",
    brand: "Under Armour",
    category: "Men",
    price: 1799,
    originalPrice: 2249,
    priceFormatted: "₹1,799",
    discountPercent: 20,
    isNew: false,
    image: "/images/black-jacket.png",
    description:
      "Featherweight wind-resistant outer shell with storm-sealed zip closure and laser-vented back panel.",
    sizes: ["S", "M", "L", "XL"],
    outOfStockSizes: ["S"],
    isLimitedEdition: true,
    stock: 3,
  },
  {
    id: 7,
    name: "Cobalt Apex Shell",
    brand: "Nike",
    category: "Women",
    price: 2299,
    originalPrice: 2799,
    priceFormatted: "₹2,299",
    isNew: true,
    image: "/images/track-jacket-blue.png",
    description:
      "Water-repellent cobalt ripstop track shell with concealed zip pockets and sculpted hem.",
    sizes: ["S", "M", "L", "XL", "XXL"],
    outOfStockSizes: ["L"],
    isLimitedEdition: true,
    stock: 5,
  },
  {
    id: 8,
    name: "Obsidian Studio Pullover",
    brand: "Shark Edge",
    category: "Men",
    price: 2499,
    originalPrice: 2999,
    priceFormatted: "₹2,499",
    isNew: false,
    image: "/images/hoodie-black.png",
    description:
      "Boxy double-lined studio hoodie with tonal embroidery and reinforced rib-knit cuffs.",
    sizes: ["S", "M", "L", "XL"],
    outOfStockSizes: ["S", "M", "L", "XL"],
    isLimitedEdition: true,
    stock: 0,
  },
  {
    id: 9,
    name: "Tactical Mesh Layer",
    brand: "Puma",
    category: "Accessories",
    price: 1599,
    originalPrice: 1999,
    priceFormatted: "₹1,599",
    discountPercent: 20,
    isNew: false,
    image: "/images/adidas-jackets.png",
    description:
      "Breathable tonal-camo training layer built for transitional weather and high-tempo sessions.",
    sizes: ["S", "M", "L", "XL"],
    outOfStockSizes: [],
    isLimitedEdition: false,
    stock: 9,
  },
  {
    id: 10,
    name: "Runway Boxy Tee",
    brand: "Shark Edge",
    category: "Women",
    price: 999,
    originalPrice: 1249,
    priceFormatted: "₹999",
    discountPercent: 20,
    isNew: true,
    image: "/images/graphic-tee.png",
    description:
      "280gsm combed cotton jersey cut in an architectural boxy drape with archive screenprint.",
    sizes: ["S", "M", "L", "XL", "XXL"],
    outOfStockSizes: ["XXL"],
    isLimitedEdition: false,
    stock: 15,
  },
  {
    id: 11,
    name: "Kinetic Cargo Joggers",
    brand: "Nike",
    category: "Accessories",
    price: 1699,
    originalPrice: 2099,
    priceFormatted: "₹1,699",
    isNew: false,
    image: "/images/track-pant.png",
    description:
      "Articulated knee paneling and matte hardware cuffs engineered for urban endurance.",
    sizes: ["S", "M", "L", "XL"],
    outOfStockSizes: ["S"],
    isLimitedEdition: false,
    stock: 6,
  },
  {
    id: 12,
    name: "Stealth Utility Bomber",
    brand: "Reebok",
    category: "Men",
    price: 2199,
    originalPrice: 2699,
    priceFormatted: "₹2,199",
    isNew: true,
    image: "/images/black-jacket.png",
    description:
      "Structured matte-black outer layer with bonded seam tape and two-way anodized zipper.",
    sizes: ["S", "M", "L", "XL", "XXL"],
    outOfStockSizes: ["M"],
    isLimitedEdition: true,
    stock: 2,
  },
];

export const LIMITED_PRODUCTS: Product[] = PRODUCTS.filter(
  (product) => product.isLimitedEdition,
);

export function getProductById(id: number): Product | undefined {
  return PRODUCTS.find((product) => product.id === id);
}
