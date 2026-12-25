import type { Produit, LignePanier ,Resume} from "./types";
export const CODE_PROMO = "TERANGA10";
export const REMISE_TAUX = 0.1;
export const SEUIL_LIVRAISON_GRATUITE = 30000;
export const FRAIS_LIVRAISON = 2000;
export function codeValide(code: string): boolean {
  return code.trim().toUpperCase() === CODE_PROMO;
}

export function quantiteDans(panier: LignePanier[], idProduit: number): number {
  const ligne = panier.find((item) => item.produit.id === idProduit);
  return ligne ? ligne.quantite : 0;
}

export function ajouterAuPanier(panier: LignePanier[], produit: Produit): LignePanier[] {
  const dejaDansPanier = quantiteDans(panier, produit.id);

  if (produit.stock <= 0 || dejaDansPanier >= produit.stock) {
    return panier;
  }

  const existe = panier.some((ligne) => ligne.produit.id === produit.id);
  if (!existe) {
    return [...panier, { produit, quantite: 1 }];
  }

  return panier.map((ligne) =>
    ligne.produit.id === produit.id
      ? { ...ligne, quantite: ligne.quantite + 1 }
      : ligne
  );
}

export const ajouterPanier = ajouterAuPanier;

export function retirerDuPanier(panier: LignePanier[], idProduit: number): LignePanier[] {
  return panier.filter((ligne) => ligne.produit.id !== idProduit);
}

export function nombreArticles(panier: LignePanier[]): number {
  return panier.reduce((total, ligne) => total + ligne.quantite, 0);
}

export function totalPanier(panier: LignePanier[]): number {
  return panier.reduce((total, ligne) => total + ligne.produit.prix * ligne.quantite, 0);
}
export function changerQuantite(
  panier: LignePanier[],
  idProduit: number,
  ecart: number
): LignePanier[] {
  return panier
    .map((ligne) => {
      if (ligne.produit.id !== idProduit) {
        return ligne;
      }
      const nouvelleQuantite = Math.min(ligne.quantite + ecart, ligne.produit.stock);
      return { ...ligne, quantite: nouvelleQuantite };
    })
    .filter((ligne) => ligne.quantite > 0);
}
export function resumeCommande(panier: LignePanier[], code: string): Resume {
  const sousTotal = totalPanier(panier);
  const remise =
    sousTotal > 0 && codeValide(code)
      ? Math.round(sousTotal * REMISE_TAUX)
      : 0;
  const apresRemise = sousTotal - remise;
  const livraison =
    sousTotal === 0 || apresRemise >= SEUIL_LIVRAISON_GRATUITE
      ? 0
      : FRAIS_LIVRAISON;
  const total = apresRemise + livraison;

  return { sousTotal, remise, livraison, total };
}