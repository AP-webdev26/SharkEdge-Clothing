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
  galleryImages?: string[];
  material?: string;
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
    name: "Chelsea Crest Track Jacket",
    brand: "Adidas",
    category: "Men",
    price: 2199,
    originalPrice: 2699,
    priceFormatted: "₹2,199",
    discountPercent: 20,
    isNew: true,
    image: "/images/Chelsea Jacket.png",
    material: "320gsm Brushed Poly-Tricot",
    description:
      "Cobalt stadium track shell tailored with contrast shoulder piping, brushed tricot lining, and stand collar.",
    sizes: ["S", "M", "L", "XL", "XXL"],
    outOfStockSizes: ["XXL"],
    isLimitedEdition: true,
    stock: 4,
  },
  {
    id: 2,
    name: "Crimson Apex Shell",
    brand: "Gymshark",
    category: "Women",
    price: 1899,
    originalPrice: 2399,
    priceFormatted: "₹1,899",
    discountPercent: 20,
    isNew: true,
    image: "/images/Red Jacket.png",
    material: "Water-Repellent Nylon Ripstop",
    description:
      "Storm-sealed crimson windbreaker engineered with articulated raglan sleeves and breathable mesh back vents.",
    sizes: ["S", "M", "L", "XL"],
    outOfStockSizes: ["XL"],
    isLimitedEdition: true,
    stock: 3,
  },
  {
    id: 3,
    name: "Web-Line Compression Tee",
    brand: "Streetwear",
    category: "Men",
    price: 1199,
    originalPrice: 1499,
    priceFormatted: "₹1,199",
    discountPercent: 20,
    isNew: true,
    image: "/images/Spiderman Tee.png",
    material: "4-Way Stretch Poly-Elastane",
    description:
      "Four-way stretch graphic compression jersey built for high-intensity training and bold street layering.",
    sizes: ["S", "M", "L", "XL"],
    outOfStockSizes: ["S"],
    isLimitedEdition: true,
    stock: 5,
  },
  {
    id: 4,
    name: "Arctic Shark Windbreaker",
    brand: "Shark Edge",
    category: "Women",
    price: 2499,
    originalPrice: 2999,
    priceFormatted: "₹2,499",
    isNew: false,
    image: "/images/White shark jacket.png",
    material: "Matte Bonded Micro-Twill",
    description:
      "Matte chalk-white archive shell finished with signature Shark Edge chest crest and concealed zip pockets.",
    sizes: ["S", "M", "L", "XL"],
    outOfStockSizes: ["S", "M", "L", "XL"],
    isLimitedEdition: true,
    stock: 0,
  },
  {
    id: 5,
    name: "Solar Contrast Track Top",
    brand: "Adidas",
    category: "Men",
    price: 1999,
    originalPrice: 2499,
    priceFormatted: "₹1,999",
    discountPercent: 20,
    isNew: true,
    image: "/images/YellowandwhiteJacket.png",
    material: "Double-Knit Interlock Polyester",
    description:
      "Dual-tone canary and ivory performance outer layer with structured rib cuffs and tonal storm zip.",
    sizes: ["S", "M", "L", "XL", "XXL"],
    outOfStockSizes: ["M"],
    isLimitedEdition: true,
    stock: 2,
  },
  {
    id: 6,
    name: "Obsidian Shark Oversized Tee",
    brand: "Shark Edge",
    category: "Men",
    price: 999,
    originalPrice: 1249,
    priceFormatted: "₹999",
    discountPercent: 20,
    isNew: true,
    image: "/images/Black shark tee.png",
    material: "280gsm Heavyweight Combed Cotton",
    description:
      "280gsm heavyweight combed cotton boxy tee featuring crisp Shark Edge back-to-front graphic print.",
    sizes: ["S", "M", "L", "XL", "XXL"],
    outOfStockSizes: [],
    isLimitedEdition: false,
    stock: 11,
  },
  {
    id: 7,
    name: "Cobalt Tapered Track Pant",
    brand: "Gymshark",
    category: "Men",
    price: 1399,
    originalPrice: 1749,
    priceFormatted: "₹1,399",
    discountPercent: 20,
    isNew: false,
    image: "/images/Blue Trackpant.png",
    material: "Double-Knit Performance Blend",
    description:
      "Streamlined athletic cut in deep cobalt double-knit fabric with ankle zips and reinforced knee seams.",
    sizes: ["S", "M", "L", "XL"],
    outOfStockSizes: ["S"],
    isLimitedEdition: false,
    stock: 8,
  },
  {
    id: 8,
    name: "Sandstone Studio Joggers",
    brand: "Gymshark",
    category: "Women",
    price: 1499,
    originalPrice: 1849,
    priceFormatted: "₹1,499",
    isNew: true,
    image: "/images/Beige Trackpant.png",
    material: "420gsm Loopback French Terry",
    description:
      "Warm stone brushed-fleece joggers with high-rise elastic waistband and clean tapered leg profile.",
    sizes: ["S", "M", "L", "XL"],
    outOfStockSizes: ["XL"],
    isLimitedEdition: false,
    stock: 9,
  },
  {
    id: 9,
    name: "Three-Stripe Stealth Jacket",
    brand: "Adidas",
    category: "Men",
    price: 2299,
    originalPrice: 2799,
    priceFormatted: "₹2,299",
    isNew: false,
    image: "/images/Black addidas jacket.png",
    material: "Recycled Poly-Ripstop & Mesh",
    description:
      "All-black technical track jacket featuring matte tonal sleeve striping and moisture-wicking lining.",
    sizes: ["S", "M", "L", "XL", "XXL"],
    outOfStockSizes: ["XXL"],
    isLimitedEdition: false,
    stock: 6,
  },
  {
    id: 10,
    name: "Dune Tech Fleece Layer",
    brand: "Nike",
    category: "Women",
    price: 2099,
    originalPrice: 2599,
    priceFormatted: "₹2,099",
    discountPercent: 20,
    isNew: false,
    image: "/images/BeigeNike.png",
    material: "380gsm Spacer Tech Fleece",
    description:
      "Lightweight thermal-bonded neutral beige pullover built for cool-weather recovery and clean layering.",
    sizes: ["S", "M", "L", "XL"],
    outOfStockSizes: [],
    isLimitedEdition: false,
    stock: 7,
  },
  {
    id: 11,
    name: "Apex Redline Jersey Tee",
    brand: "Streetwear",
    category: "Men",
    price: 1099,
    originalPrice: 1349,
    priceFormatted: "₹1,099",
    isNew: true,
    image: "/images/BlackandredTee.png",
    material: "Micro-Perforated Piqué Jersey",
    description:
      "Contrast pitch-black and sport-red paneled training tee with micro-perforated side gussets.",
    sizes: ["S", "M", "L", "XL", "XXL"],
    outOfStockSizes: ["L"],
    isLimitedEdition: false,
    stock: 14,
  },
  {
    id: 12,
    name: "Slate Kinetic Training Tee",
    brand: "Gymshark",
    category: "Women",
    price: 899,
    originalPrice: 1125,
    priceFormatted: "₹899",
    discountPercent: 20,
    isNew: false,
    image: "/images/Grey Sportstee.png",
    material: "Dri-Fit Heather Modal Jersey",
    description:
      "Featherweight heather-grey performance jersey with ergonomic flatlock seams and quick-dry finish.",
    sizes: ["S", "M", "L", "XL"],
    outOfStockSizes: [],
    isLimitedEdition: false,
    stock: 12,
  },
  {
    id: 13,
    name: "Tactical Field Joggers",
    brand: "Streetwear",
    category: "Accessories",
    price: 1699,
    originalPrice: 2099,
    priceFormatted: "₹1,699",
    isNew: false,
    image: "/images/military joggers.png",
    material: "Heavyweight Cotton Ripstop",
    description:
      "Olive-camo utility joggers outfitted with articulated cargo pockets and drawcord storm cuffs.",
    sizes: ["S", "M", "L", "XL"],
    outOfStockSizes: ["S"],
    isLimitedEdition: false,
    stock: 5,
  },
  {
    id: 14,
    name: "Alabaster Court Track Pants",
    brand: "Adidas",
    category: "Accessories",
    price: 1449,
    originalPrice: 1799,
    priceFormatted: "₹1,449",
    discountPercent: 20,
    isNew: true,
    image: "/images/white lower adidas.png",
    material: "Woven Crinkle Nylon",
    description:
      "Crisp chalk-white sideline track bottoms with contrast black side stripes and mesh pocket bags.",
    sizes: ["S", "M", "L", "XL", "XXL"],
    outOfStockSizes: ["XXL"],
    isLimitedEdition: false,
    stock: 10,
  },
  {
    id: 15,
    name: "Volt Sideline Anorak",
    brand: "Adidas",
    category: "Accessories",
    price: 1799,
    originalPrice: 2249,
    priceFormatted: "₹1,799",
    discountPercent: 20,
    isNew: true,
    image: "/images/Yellow Jacket.png",
    material: "Windproof Coated Ripstop",
    description:
      "High-visibility solar-yellow ripstop shell engineered for outdoor sprints and transitional weather.",
    sizes: ["S", "M", "L", "XL"],
    outOfStockSizes: ["XL"],
    isLimitedEdition: true,
    stock: 4,
  },
];

export const LIMITED_PRODUCTS: Product[] = PRODUCTS.filter(
  (product) => product.isLimitedEdition,
);

export function getProductById(id: number): Product | undefined {
  return PRODUCTS.find((product) => product.id === id);
}
