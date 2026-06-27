import s1 from "@/assets/saree-1.jpg";
import s2 from "@/assets/saree-2.jpg";
import s3 from "@/assets/saree-3.jpg";
import s4 from "@/assets/saree-4.jpg";
import s5 from "@/assets/saree-5.jpg";
import s6 from "@/assets/saree-6.jpg";

export type Product = {
  id: string;
  name: string;
  category: "Silk" | "Cotton" | "Designer" | "Wedding";
  fabric: string;
  color: string;
  price: number;
  mrp: number;
  image: string;
  rating: number;
  reviews: number;
  badge?: string;
  sku: string;
  description: string;
  care: string[];
  inStock: boolean;
};

export const products: Product[] = [
  {
    id: "rang-mahal",
    name: "Rang Mahal Banarasi Silk",
    category: "Wedding",
    fabric: "Pure Banarasi Silk",
    color: "Crimson Red",
    price: 18999, mrp: 24999,
    image: s1, rating: 4.9, reviews: 218,
    badge: "Bestseller", sku: "MAA-BNS-001",
    description: "A regal Banarasi woven on pure silk with intricate zari motifs and a heavy pallu — crafted by master weavers in Varanasi.",
    care: ["Dry clean only", "Store folded in muslin", "Avoid direct sunlight"],
    inStock: true,
  },
  {
    id: "vanam-kanjivaram",
    name: "Vanam Kanjivaram",
    category: "Silk",
    fabric: "Kanjivaram Silk",
    color: "Emerald Green",
    price: 22500, mrp: 28000,
    image: s2, rating: 4.8, reviews: 142,
    badge: "New", sku: "MAA-KNJ-014",
    description: "Deep emerald Kanjivaram with traditional broad gold zari border and contrast pallu — woven in Kanchipuram.",
    care: ["Dry clean only", "Iron on low heat"],
    inStock: true,
  },
  {
    id: "gulab-chiffon",
    name: "Gulab Chiffon Drape",
    category: "Designer",
    fabric: "Pure Chiffon",
    color: "Blush Pink",
    price: 8499, mrp: 12999,
    image: s3, rating: 4.7, reviews: 96,
    badge: "−35%", sku: "MAA-CHF-027",
    description: "Featherlight chiffon with hand-embroidered sequin border. Effortlessly drapes for evenings and receptions.",
    care: ["Dry clean recommended", "Do not wring"],
    inStock: true,
  },
  {
    id: "neela-handloom",
    name: "Neela Handloom Silk",
    category: "Silk",
    fabric: "Handloom Silk",
    color: "Royal Blue",
    price: 12999, mrp: 15999,
    image: s4, rating: 4.6, reviews: 78,
    sku: "MAA-HND-008",
    description: "Royal blue handloom silk with a richly woven pallu and traditional gold border. A statement piece for festive evenings.",
    care: ["Dry clean only"],
    inStock: true,
  },
  {
    id: "chandni-bridal",
    name: "Chandni Bridal Heritage",
    category: "Wedding",
    fabric: "Pure Silk with Zardozi",
    color: "Ivory & Gold",
    price: 42000, mrp: 52000,
    image: s5, rating: 5.0, reviews: 64,
    badge: "Heritage", sku: "MAA-BRD-002",
    description: "An ivory silk saree adorned with intricate zardozi and pearl work — a heirloom for the modern bride.",
    care: ["Dry clean only", "Store flat with acid-free tissue"],
    inStock: true,
  },
  {
    id: "mehrun-patola",
    name: "Mehrun Patola Silk",
    category: "Silk",
    fabric: "Patola Silk",
    color: "Maroon",
    price: 16500, mrp: 19999,
    image: s6, rating: 4.7, reviews: 110,
    sku: "MAA-PTL-019",
    description: "Deep maroon Patola with geometric gold buttis and rich pallu — woven in the heritage Patola tradition of Patan.",
    care: ["Dry clean only"],
    inStock: true,
  },
];

export const getProduct = (id: string) => products.find(p => p.id === id);

export const categories = [
  { slug: "silk", name: "Silk Sarees", tagline: "Kanjivaram • Banarasi • Patola" },
  { slug: "cotton", name: "Cotton & Linen", tagline: "Breathable everyday luxury" },
  { slug: "designer", name: "Designer", tagline: "Contemporary couture" },
  { slug: "wedding", name: "Wedding", tagline: "Bridal heritage edits" },
];

export const formatINR = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
