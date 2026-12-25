import type { Produit, Tri } from "./types.ts";
export function formatPrix(montant:number):string{
    const montantF= new Intl.NumberFormat("fr-SN", { style: "currency", currency: "XOF" }).format(montant)
    return montantF
}
const TRIS_VALIDES: readonly Tri[] = [
  "aucun",
  "prix-croissant",
  "prix-decroissant",
  "nom",
];

export function estTri(valeur: string): valeur is Tri {
  return (TRIS_VALIDES as readonly string[]).includes(valeur);
}

export function trierProduits(produits: Produit[], tri: Tri): Produit[] {
  switch (tri) {
    case "aucun":
      return [...produits];
    case "prix-croissant":
      return produits.toSorted((a, b) => a.prix - b.prix);
    case "prix-decroissant":
      return produits.toSorted((a, b) => b.prix - a.prix);
    case "nom":
      return produits.toSorted((a, b) =>
        a.nom.localeCompare(b.nom, "fr", { sensitivity: "base" })
      );
  }
}