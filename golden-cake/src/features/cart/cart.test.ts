import { beforeEach, describe, expect, it, vi } from "vitest";
import { provisionalProducts } from "@/features/catalog/provisional-products";
import { CART_LIMITS, cartTotals, normalizeSelections, resolveCartLines, sanitizeStoredItems, type CartItem } from "./cart-logic";

vi.mock("./image-store", () => ({ deleteCartImage: vi.fn(async () => {}) }));
const { useCartStore } = await import("./cart-store");
const { deleteCartImage } = await import("./image-store");

const item = (overrides: Partial<CartItem> = {}): CartItem => ({
  id: "a1",
  slug: "topper-prenom-et-age",
  selections: { prenom: "Fatou", age: "40" },
  quantity: 1,
  addedAt: 1,
  ...overrides,
});

describe("lecture du panier stocké", () => {
  it("ignore les entrées corrompues ou piégées", () => {
    const raw = [item(), { id: "x" }, "texte", null, item({ id: "b", quantity: 500 }), item({ id: "c", selections: { prenom: "x".repeat(500) } })];
    expect(sanitizeStoredItems(raw).map((i) => i.id)).toEqual(["a1"]);
    expect(sanitizeStoredItems("pas un tableau")).toEqual([]);
  });

  it("limite le nombre d'articles", () => {
    const many = Array.from({ length: 50 }, (_, i) => item({ id: `i${i}` }));
    expect(sanitizeStoredItems(many)).toHaveLength(CART_LIMITS.maxItems);
  });
});

describe("articles du panier", () => {
  it("recalcule toujours le prix depuis le catalogue (aucun prix stocké)", () => {
    const tampered = { ...item(), price: 1 } as CartItem;
    const [line] = resolveCartLines([tampered], provisionalProducts);
    expect(line.status).toBe("ok");
    expect(line.unitPrice).toBe(8000 + 1500); // base + dimension moyenne par défaut
  });

  it("complète les options manquantes et ignore les options inconnues", () => {
    const [line] = resolveCartLines([item({ selections: { prenom: "Fatou", pirate: "<script>" } })], provisionalProducts);
    expect(line.selections.police).toBe("calligraphie");
    expect(line.selections).not.toHaveProperty("pirate");
  });

  it("signale un produit retiré du catalogue et des options devenues invalides", () => {
    const lines = resolveCartLines(
      [item({ id: "x", slug: "produit-supprime" }), item({ id: "y", selections: { prenom: "", couleur: "fluo" } })],
      provisionalProducts,
    );
    expect(lines.map((l) => l.status)).toEqual(["indisponible", "a-verifier"]);
    expect(cartTotals(lines)).toMatchObject({ blocked: 2, count: 0, subtotal: 0 });
  });

  it("repère une impression sans image", () => {
    const [line] = resolveCartLines([item({ slug: "impression-photo-a4", selections: {} })], provisionalProducts);
    expect(line.missingImage).toBe(true);
    expect(line.status).toBe("ok");
  });

  it("calcule les totaux avec les quantités", () => {
    const lines = resolveCartLines([item({ quantity: 2 }), item({ id: "b", slug: "impression-photo-a4", selections: {} })], provisionalProducts);
    expect(cartTotals(lines)).toMatchObject({ count: 3, subtotal: 9500 * 2 + 7000, blocked: 0 });
  });

  it("normalise les sélections d'un produit", () => {
    const product = provisionalProducts.find((p) => p.slug === "impression-photo-a4")!;
    expect(normalizeSelections(product, { texte: "Bravo" })).toMatchObject({ format: "a4", texte: "Bravo" });
  });
});

describe("magasin du panier", () => {
  beforeEach(() => {
    useCartStore.setState({ items: [], hydrated: true });
    vi.mocked(deleteCartImage).mockClear();
  });

  const entry = { slug: "topper-bapteme", selections: { prenom: "Awa" }, quantity: 1 };

  it("ajoute, duplique (juste après l'original) et retire", () => {
    const [id] = useCartStore.getState().add([entry, { ...entry, slug: "topper-prenom-et-age" }]);
    useCartStore.getState().duplicate(id);
    expect(useCartStore.getState().items.map((i) => i.slug)).toEqual(["topper-bapteme", "topper-bapteme", "topper-prenom-et-age"]);
    useCartStore.getState().remove(id);
    expect(useCartStore.getState().items).toHaveLength(2);
  });

  it("borne les quantités et le nombre d'articles", () => {
    const ids = useCartStore.getState().add(Array.from({ length: 40 }, () => ({ ...entry, quantity: 1000 })));
    expect(ids).toHaveLength(CART_LIMITS.maxItems);
    expect(useCartStore.getState().items[0].quantity).toBe(CART_LIMITS.maxQuantity);
  });

  it("ne supprime une image partagée qu'avec son dernier article", () => {
    const [id] = useCartStore.getState().add([{ ...entry, slug: "impression-photo-a4", imageId: "img1" }]);
    useCartStore.getState().duplicate(id);
    const [first, second] = useCartStore.getState().items;
    useCartStore.getState().remove(first.id);
    expect(deleteCartImage).not.toHaveBeenCalled();
    useCartStore.getState().remove(second.id);
    expect(deleteCartImage).toHaveBeenCalledWith("img1");
  });

  it("vide le panier et ses images", () => {
    useCartStore.getState().add([{ ...entry, imageId: "img2" }, entry]);
    useCartStore.getState().clear();
    expect(useCartStore.getState().items).toEqual([]);
    expect(deleteCartImage).toHaveBeenCalledWith("img2");
  });
});
