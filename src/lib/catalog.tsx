import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listProductsPublic } from "./products.functions";
import { products as staticProducts, type Product } from "./products";

type Catalog = {
  products: Product[];
  getProduct: (id: string) => Product | undefined;
  loading: boolean;
};

const Ctx = createContext<Catalog | null>(null);

// Map seeded-product ids → bundled asset URL so seeded rows keep their image.
const staticImageById = new Map(staticProducts.map(p => [p.id, p.image]));

function rowToProduct(r: any): Product {
  const img = staticImageById.get(r.id) ?? r.image;
  return {
    id: r.id,
    name: r.name,
    category: r.category,
    fabric: r.fabric,
    color: r.color,
    price: Number(r.price),
    mrp: Number(r.mrp),
    image: img,
    rating: Number(r.rating ?? 4.5),
    reviews: Number(r.reviews ?? 0),
    badge: r.badge ?? undefined,
    sku: r.sku,
    description: r.description,
    care: Array.isArray(r.care) ? r.care : [],
    inStock: r.in_stock !== false,
  };
}

export function CatalogProvider({ children }: { children: ReactNode }) {
  const fetchFn = useServerFn(listProductsPublic);
  const { data, isLoading } = useQuery({
    queryKey: ["catalog", "products"],
    queryFn: () => fetchFn(),
    staleTime: 60_000,
  });

  const value = useMemo<Catalog>(() => {
    const live = data?.rows?.map(rowToProduct);
    const list = live && live.length > 0 ? live : staticProducts;
    return {
      products: list,
      getProduct: (id: string) => list.find(p => p.id === id),
      loading: isLoading && !data,
    };
  }, [data, isLoading]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCatalog() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCatalog must be inside CatalogProvider");
  return c;
}
