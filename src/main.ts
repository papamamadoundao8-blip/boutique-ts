import type { Produit, LignePanier ,Tri} from "./types.ts";
import { catalogue } from "./catalogue.ts";
import { resumeCommande } from "./panier.ts";
import { formatPrix,panierVersTexte,texteVersPanier } from "./outils.ts";
import { trierProduits } from "./outils.ts";
import { estTri } from "./outils.ts";
import "./style.css";
import {
  ajouterAuPanier,
  quantiteDans,
  retirerDuPanier,
  totalPanier,
  nombreArticles,
  changerQuantite,
  codeValide
} from "./panier.ts";


function trouver<T extends HTMLElement>(selecteur: string): T {
  const element = document.querySelector<T>(selecteur);
  if (!element) {
    throw new Error(`Élément ${selecteur} introuvable : vérifiez index.html`);
  }
  return element;
}

const zoneCatalogue = trouver<HTMLDivElement>("#catalogue");
const listePanier = trouver<HTMLUListElement>("#lignes-panier");
const zoneTotal = trouver<HTMLElement>("#total");
const compteur = trouver<HTMLSpanElement>("#compteur");
const champRecherche = trouver<HTMLInputElement>("#recherche");
const filtreCategorie = trouver<HTMLSelectElement>("#filtre-categorie");
const messagePanierVide = trouver<HTMLParagraphElement>("#panier-vide");
const boutonViderPanier = trouver<HTMLButtonElement>("#vider-panier");
const formPromo = trouver<HTMLFormElement>("#form-promo");
const champCodePromo = trouver<HTMLInputElement>("#code-promo");
const messagePromo = trouver<HTMLParagraphElement>("#message-promo");
const zoneSousTotal = trouver<HTMLElement>("#sous-total");
const zoneRemise = trouver<HTMLElement>("#remise");
const zoneLivraison = trouver<HTMLElement>("#livraison");
const zoneTotalCommande = trouver<HTMLElement>("#total-commande");
let codePromoActif = "";

const CLE_PANIER = "boutique-panier";
let panier: LignePanier[] = texteVersPanier(
  localStorage.getItem(CLE_PANIER),
  catalogue
);

function creerCarte(produit: Produit): HTMLElement {
  const carte = document.createElement("article");
  carte.className = "carte";

  const nom = document.createElement("h3");
  nom.textContent = produit.nom;

  const prix = document.createElement("p");
  prix.className = "prix";
  prix.textContent = formatPrix(produit.prix);

  const enPanier = quantiteDans(panier, produit.id);
  const reste = produit.stock - enPanier;

  const ligneStock = document.createElement("p");
  ligneStock.className = "stock";

  const bouton = document.createElement("button");
  bouton.type = "button";

  if (produit.stock <= 0) {
    ligneStock.textContent = "Rupture de stock";
    bouton.textContent = "Épuisé";
    bouton.disabled = true;
  } else if (reste <= 0) {
    ligneStock.textContent = "Tout le stock est dans votre panier";
    bouton.textContent = "Stock atteint";
    bouton.disabled = true;
  } else {
    ligneStock.textContent =
      reste <= 3
        ? `Plus que ${reste} disponible(s)`
        : `En stock : ${reste}`;
    bouton.textContent = "Ajouter au panier";
    bouton.addEventListener("click", () => {
      panier = ajouterAuPanier(panier, produit);
      afficherPanier();
      afficherCatalogue();
    });
  }

  carte.append(nom, prix, ligneStock, bouton);
  return carte;
}


const selectTri = trouver<HTMLSelectElement>("#tri");
let triActuel: Tri = "aucun";

function produitsAffiches(): Produit[] {
  const terme = champRecherche.value.trim().toLowerCase();
  const categorieChoisie = filtreCategorie.value;

  const filtres = catalogue.filter((produit) => {
    const correspondCategorie =
      categorieChoisie === "toutes" || produit.categorie === categorieChoisie;
    const correspondRecherche = produit.nom.toLowerCase().includes(terme);
    return correspondCategorie && correspondRecherche;
  });

  return trierProduits(filtres, triActuel);
}

selectTri.addEventListener("change", () => {
  if (estTri(selectTri.value)) {
    triActuel = selectTri.value;
    afficherCatalogue();
  }
});


function afficherCatalogue(): void {
  const liste = produitsAffiches();
  if (liste.length === 0) {
    const message = document.createElement("p");
    message.textContent = "Aucun produit ne correspond à votre recherche.";
    zoneCatalogue.replaceChildren(message);
    return;
  }
  zoneCatalogue.replaceChildren(...liste.map(creerCarte));
}

function creerLignePanier(ligne: LignePanier): HTMLLIElement {
  const li = document.createElement("li");

  const moins = document.createElement("button");
  moins.type = "button";
  moins.textContent = "-";
  moins.addEventListener("click", () => {
    panier = changerQuantite(panier, ligne.produit.id, -1);
    afficherPanier();
    afficherCatalogue();
  });

  const quantite = document.createElement("span");
  quantite.textContent = String(ligne.quantite);

  const plus = document.createElement("button");
  plus.type = "button";
  plus.textContent = "+";
  plus.disabled = ligne.quantite >= ligne.produit.stock;
  plus.addEventListener("click", () => {
    panier = changerQuantite(panier, ligne.produit.id, 1);
    afficherPanier();
    afficherCatalogue();
  });

  const texte = document.createElement("span");
  texte.textContent = ` ${ligne.produit.nom} : ${formatPrix(ligne.produit.prix * ligne.quantite)} `;

  const retirer = document.createElement("button");
  retirer.type = "button";
  retirer.textContent = "Retirer";
  retirer.addEventListener("click", () => {
    panier = retirerDuPanier(panier, ligne.produit.id);
    afficherPanier();
    afficherCatalogue();
  });

  li.append(moins, quantite, plus, texte, retirer);
  return li;
}



function afficherPanier(): void {
  listePanier.replaceChildren(...panier.map(creerLignePanier));
  zoneTotal.textContent = formatPrix(totalPanier(panier));
  compteur.textContent = String(nombreArticles(panier));
  messagePanierVide.hidden = panier.length > 0;
  boutonViderPanier.disabled = panier.length === 0;

  const resume = resumeCommande(panier, codePromoActif);
  zoneSousTotal.textContent = formatPrix(resume.sousTotal);
  zoneRemise.textContent = formatPrix(resume.remise);
  zoneLivraison.textContent =
    resume.livraison === 0 ? "Offerte" : formatPrix(resume.livraison);
  zoneTotalCommande.textContent = formatPrix(resume.total);
  localStorage.setItem(CLE_PANIER, panierVersTexte(panier));

}

champRecherche.addEventListener("input", afficherCatalogue);
filtreCategorie.addEventListener("change", afficherCatalogue);

boutonViderPanier.addEventListener("click", () => {
  const confirmation = confirm("Voulez-vous vraiment vider le panier ?");
  if (confirmation) {
    panier = [];
    afficherPanier();
    afficherCatalogue();
  }
});

formPromo.addEventListener("submit", (event) => {
  event.preventDefault();
  const saisie = champCodePromo.value;

  if (codeValide(saisie)) {
    codePromoActif = saisie.trim().toUpperCase();
    messagePromo.textContent = "Code TERANGA10 appliqué : 10 % de remise.";
  } else {
    codePromoActif = "";
    messagePromo.textContent = "Code inconnu.";
  }

  afficherPanier();
});
afficherCatalogue();
afficherPanier();
