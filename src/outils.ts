import type { Produit, Tri ,LignePanier} from "./types.ts";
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
export function panierVersTexte(panier: LignePanier[]): string {
  const compact = panier.map((ligne) => ({
    id: ligne.produit.id,
    quantite: ligne.quantite,
  }));
  return JSON.stringify(compact);
}

export function texteVersPanier(
  texte: string | null,
  catalogue: Produit[]
): LignePanier[] {
  if (!texte) {
    return [];
  }

  let donnees: unknown;
  try {
    donnees = JSON.parse(texte);
  } catch {
    return [];
  }

  if (!Array.isArray(donnees)) {
    return [];
  }

  const resultat: LignePanier[] = [];

  for (const element of donnees) {
    if (typeof element !== "object" || element === null) {
      continue;
    }

    const objet = element as Record<string, unknown>;
    const id = objet.id;
    const quantite = objet.quantite;

    if (
      typeof id !== "number" ||
      !Number.isInteger(id) ||
      typeof quantite !== "number" ||
      !Number.isInteger(quantite) ||
      quantite <= 0
    ) {
      continue;
    }

    const produit = catalogue.find((item) => item.id === id);
    if (!produit || produit.stock <= 0) {
      continue;
    }

    const quantiteValide = Math.min(quantite, produit.stock);
    if (resultat.some((ligne) => ligne.produit.id === produit.id)) {
      continue;
    }

    resultat.push({ produit, quantite: quantiteValide });
  }

  return resultat;
}