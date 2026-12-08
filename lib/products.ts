export interface Product {
  id: number;
  name: string;
  brand: string;
  price: number;
  priceFormatted: string;
  image: string;
  description: string;
}

export const PRODUCTS: Product[] = [
  {
    id: 1,
    name: "Pro Track Jacket",
    brand: "Gymshark",
    price: 1499,
    priceFormatted: "₹1,499",
    image: "/images/track-jacket-blue.png",
    description:
      "Dense performance cotton blend with articulated raglan seams and athletic storm-collar cut.",
  },
  {
    id: 2,
    name: "Heavyweight Hoodie",
    brand: "Adidas",
    price: 1999,
    priceFormatted: "₹1,999",
    image: "/images/hoodie-black.png",
    description:
      "460gsm brushed fleece engineered for structured drape, thermal retention, and studio-to-street comfort.",
  },
  {
    id: 3,
    name: "Camo Sport Top",
    brand: "Adidas",
    price: 1299,
    priceFormatted: "₹1,299",
    image: "/images/adidas-jackets.png",
    description:
      "Micro-perforated digital camo weave with moisture-wicking compression fit for high-output intervals.",
  },
  {
    id: 4,
    name: "Graphic Oversized Tee",
    brand: "Streetwear",
    price: 899,
    priceFormatted: "₹899",
    image: "/images/graphic-tee.png",
    description:
      "Dropped-shoulder heavyweight jersey finished with sharp graphic contrast print.",
  },
  {
    id: 5,
    name: "Track Pants",
    brand: "Gymshark",
    price: 1199,
    priceFormatted: "₹1,199",
    image: "/images/track-pant.png",
    description:
      "Tapered kinetic silhouette featuring matte zip pockets and four-way stretch ankle cuffs.",
  },
  {
    id: 6,
    name: "Zip-Up Jacket",
    brand: "Under Armour",
    price: 1799,
    priceFormatted: "₹1,799",
    image: "/images/black-jacket.png",
    description:
      "Featherweight wind-resistant outer shell with storm-sealed zip closure and laser-vented back panel.",
  },
];
