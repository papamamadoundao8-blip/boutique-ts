import type {Produit} from "./types.ts";
import {catalogue} from "./catalogue.ts";
import {formatPrix} from "./outils.ts";
import "./style.css";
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
    nom.textContent="produit.nom";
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