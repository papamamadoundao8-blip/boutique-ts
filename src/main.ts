import type {Produit} from "./types.ts";
import {catalogue} from "./catalogue.ts";
import {formatPrix} from "./outils.ts";
import type { LignePanier } from "./types.ts";
import "./style.css";
import { ajouterPanier } from "./panier.ts";
import { retirerDupanier } from "./panier.ts";
import { totalPanier } from "./panier.ts";
import { nombreArticle } from "./panier.ts";
console.log("La boutique démarre");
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

function creerCarte(produit:Produit):HTMLElement{
    const carte=document.createElement("article");
    carte.className="carte";
    const nom=document.createElement("h3");
    nom.textContent=produit.nom;
    const prix=document.createElement("p");
    prix.className="prix"
    prix.textContent=formatPrix(produit.prix)
    const boutton=document.createElement("button");
    boutton.type="button"
    if (produit.stock==0) {
        boutton.textContent="épuisé"
        boutton.disabled
    }
    else{
        boutton.textContent="Ajouter au panier"
    }
    carte.append(nom,prix,boutton)
    return carte
}

function afficherCatalogue(): void {
  zoneCatalogue.replaceChildren(...catalogue.map(creerCarte));
}
afficherCatalogue()

let essai: LignePanier[] = [];
essai = ajouterPanier(essai, catalogue[0]);
essai = ajouterPanier(essai, catalogue[0]);
essai = ajouterPanier(essai, catalogue[2]);
console.log(nombreArticle(essai), formatPrix(totalPanier(essai))); 
console.log(retirerDupanier(essai, 1).length); 