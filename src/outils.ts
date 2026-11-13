export function formatPrix(montant:number):string{
    const montantF= new Intl.NumberFormat("fr-SN", { style: "currency", currency: "XOF" }).format(montant)
    return montantF
}