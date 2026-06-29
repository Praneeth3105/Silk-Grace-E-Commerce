
CREATE TABLE public.products (
  id text PRIMARY KEY,
  name text NOT NULL,
  category text NOT NULL CHECK (category IN ('Silk','Cotton','Designer','Wedding')),
  fabric text NOT NULL,
  color text NOT NULL,
  price numeric NOT NULL CHECK (price >= 0),
  mrp numeric NOT NULL CHECK (mrp >= 0),
  image text NOT NULL,
  rating numeric NOT NULL DEFAULT 4.5 CHECK (rating >= 0 AND rating <= 5),
  reviews integer NOT NULL DEFAULT 0 CHECK (reviews >= 0),
  badge text,
  sku text NOT NULL,
  description text NOT NULL,
  care text[] NOT NULL DEFAULT '{}',
  in_stock boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.products TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT ALL ON public.products TO service_role;

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Products: public read" ON public.products FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Products: admin insert" ON public.products FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Products: admin update" ON public.products FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Products: admin delete" ON public.products FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER products_updated_at BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Seed with the current static catalog
INSERT INTO public.products (id, name, category, fabric, color, price, mrp, image, rating, reviews, badge, sku, description, care, in_stock, sort_order) VALUES
('rang-mahal','Rang Mahal Banarasi Silk','Wedding','Pure Banarasi Silk','Crimson Red',18999,24999,'/src/assets/saree-1.jpg',4.9,218,'Bestseller','MAA-BNS-001','A regal Banarasi woven on pure silk with intricate zari motifs and a heavy pallu — crafted by master weavers in Varanasi.', ARRAY['Dry clean only','Store folded in muslin','Avoid direct sunlight'], true, 1),
('vanam-kanjivaram','Vanam Kanjivaram','Silk','Kanjivaram Silk','Emerald Green',22500,28000,'/src/assets/saree-2.jpg',4.8,142,'New','MAA-KNJ-014','Deep emerald Kanjivaram with traditional broad gold zari border and contrast pallu — woven in Kanchipuram.', ARRAY['Dry clean only','Iron on low heat'], true, 2),
('gulab-chiffon','Gulab Chiffon Drape','Designer','Pure Chiffon','Blush Pink',8499,12999,'/src/assets/saree-3.jpg',4.7,96,'−35%','MAA-CHF-027','Featherlight chiffon with hand-embroidered sequin border. Effortlessly drapes for evenings and receptions.', ARRAY['Dry clean recommended','Do not wring'], true, 3),
('neela-handloom','Neela Handloom Silk','Silk','Handloom Silk','Royal Blue',12999,15999,'/src/assets/saree-4.jpg',4.6,78,NULL,'MAA-HND-008','Royal blue handloom silk with a richly woven pallu and traditional gold border. A statement piece for festive evenings.', ARRAY['Dry clean only'], true, 4),
('chandni-bridal','Chandni Bridal Heritage','Wedding','Pure Silk with Zardozi','Ivory & Gold',42000,52000,'/src/assets/saree-5.jpg',5.0,64,'Heritage','MAA-BRD-002','An ivory silk saree adorned with intricate zardozi and pearl work — a heirloom for the modern bride.', ARRAY['Dry clean only','Store flat with acid-free tissue'], true, 5),
('mehrun-patola','Mehrun Patola Silk','Silk','Patola Silk','Maroon',16500,19999,'/src/assets/saree-6.jpg',4.7,110,NULL,'MAA-PTL-019','Deep maroon Patola with geometric gold buttis and rich pallu — woven in the heritage Patola tradition of Patan.', ARRAY['Dry clean only'], true, 6)
ON CONFLICT (id) DO NOTHING;
