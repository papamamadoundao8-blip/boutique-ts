import type {Produit} from "./types.ts";
import {catalogue} from "./catalogue.ts";
import {formatPrix} from "./outils.ts";
import type { LignePanier } from "./types.ts";
import "./style.css";
import { ajouterPanier } from "./panier.ts";
import { retirerDupanier } from "./panier.ts";
import { totalPanier } from "./panier.ts";
import { nombreArticle } from "./panier.ts";
function trouver<T extends HTMLElement>(selecteur: string): T {
 const element = document.querySelector<T>(selecteur);
 if (!element) {
 throw new Error(`Élément ${selecteur} introuvable : vérifiez index.html`);
 }
 return element;
}

const zoneCatalogue= trouver<HTMLDivElement>("#catalogue");
const listePanier=trouver<HTMLUListElement>("#lignes-panier");
const zoneTotal=trouver<HTMLElement>("#total");
const compteur=trouver<HTMLSpanElement>("#compteur");
const champRecherche =trouver<HTMLInputElement>("#recherche");
const filtreCategorie=trouver<HTMLSelectElement>("#filtre-categorie");
const messagePanierVide=trouver<HTMLParagraphElement>("#panier-vide");
const boutonViderPanier=trouver<HTMLButtonElement>("#vider-panier");

function creerCarte(produit: Produit): HTMLElement {
  const carte = document.createElement("article");
  carte.className = "carte";

  const nom = document.createElement("h3");
  nom.textContent = produit.nom;

  const prix = document.createElement("p");
  prix.className = "prix";
  prix.textContent = formatPrix(produit.prix);

  const boutton = document.createElement("button");
  boutton.type = "button";

  if (produit.stock === 0) {
    boutton.textContent = "Épuisé";
    boutton.disabled = true;
  } else {
    boutton.textContent = "Ajouter au panier";
    boutton.addEventListener("click", () => {
      panier = ajouterPanier(panier, produit);
      afficherPanier();
    });
  }
  carte.append(nom, prix, boutton);
  return carte;
}
function produitsAffiches(): Produit[] {
  const terme = champRecherche.value.trim().toLowerCase();
  const categorieChoisie = filtreCategorie.value;

  return catalogue.filter((produit) => {
    const correspondCategorie =
      categorieChoisie === "toutes" || produit.categorie === categorieChoisie;
    const correspondRecherche = produit.nom.toLowerCase().includes(terme);
    return correspondCategorie && correspondRecherche;
  });
}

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
afficherCatalogue()

let panier: LignePanier[] = [];
function creerLignePanier(ligne: LignePanier): HTMLLIElement {
  const li = document.createElement("li");
  li.textContent = `${ligne.quantite} x ${ligne.produit.nom} : ${formatPrix(ligne.produit.prix * ligne.quantite)} `;

  const retirer = document.createElement("button");
  retirer.type = "button";
  retirer.textContent = "Retirer";
  retirer.addEventListener("click", () => {
    panier = retirerDupanier(panier, ligne.produit.id);
    afficherPanier();
  });

  li.append(retirer);
  return li;
}

function afficherPanier(): void {
  listePanier.replaceChildren(...panier.map(creerLignePanier));
  zoneTotal.textContent = formatPrix(totalPanier(panier));
  compteur.textContent = String(nombreArticle(panier));
  messagePanierVide.hidden = panier.length > 0;
  boutonViderPanier.disabled = panier.length === 0;
}

champRecherche.addEventListener("input", afficherCatalogue);
filtreCategorie.addEventListener("change", afficherCatalogue);
afficherCatalogue();
afficherPanier();

boutonViderPanier.addEventListener("click", () => {
  const confirmation = confirm("Voulez-vous vraiment vider le panier ?");

  if (confirmation) {
    panier = [];
    afficherPanier();
  }
});