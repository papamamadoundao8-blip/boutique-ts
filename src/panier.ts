import type {Produit,LignePanier} from "./types";
export function ajouterPanier(panier:LignePanier[],produit:Produit):LignePanier[]{
    const exister=panier.some((ligne)=>ligne.produit.id==produit.id);
    if (!exister) {
        return[...panier,{produit,quantite:1}]
    }
    else{
        const nouveauPanier=panier.map((ligne)=>{
            if (ligne.produit.id==produit.id) {
                return {...ligne,quantite:ligne.quantite+1}    
            }
            else{
                return ligne
            }
        })
        return nouveauPanier
    }
}

export function retirerDupanier(panier:LignePanier[],idProduit:number):LignePanier[]{
    return panier.filter((ligne)=>ligne.produit.id!==idProduit)
}

export function nombreArticle(panier:LignePanier[]):number{
    return panier.reduce((total,ligne)=>total+ligne.quantite,0)
}

export function totalPanier(panier:LignePanier[]):number{
    return panier.reduce((total,ligne)=>total + (ligne.produit.prix*ligne.quantite),0)
}