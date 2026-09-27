// Couleurs du ciel selon l'heure, d'après theme/theme.ts. Ce script tourne avant
// l'affichage de la page (pas de flash de couleur) puis toutes les minutes. Il pose
// sur <html> : --ciel-haut, --ciel-milieu, --ciel-bas, --nuage-3d, --opacite-3d,
// --halo-3d, data-phase et la classe "nuit" (thème sombre de l'interface).
// Pour tester une heure : ajouter ?heure=21 à l'adresse (reste actif pendant la
// session, ?heure= vide pour revenir à l'heure réelle).

import { CIELS, DEBUT_NUIT, FIN_NUIT, HORAIRE } from "@/theme/theme";

// [heure, haut, milieu, bas, nuage 3D, opacité 3D, halo 3D]
const CLES = HORAIRE.map(([h, nom]) => {
  const c = CIELS[nom];
  return [h, c.haut, c.milieu, c.bas, c.nuage3d, c.opacite3d, c.halo3d];
});

// Heure représentative quand le ciel est fixé dans les Réglages
const HEURE_FIXE = { aube: 7, jour: 12.5, couchant: 19.3, nuit: 23 };
// Échelle du texte de lecture (réglage « Taille du texte », de 0 à 4)
export const ECHELLES_TEXTE = [0.88, 1, 1.1, 1.22, 1.36];

// Lit aussi les réglages sauvegardés (clé "nuages-v1") pour éviter tout flash à l'ouverture
export const scriptCiel = `(function(){
var K=${JSON.stringify(CLES)},F=${JSON.stringify(HEURE_FIXE)},E=${JSON.stringify(ECHELLES_TEXTE)},DN=${DEBUT_NUIT},FN=${FIN_NUIT};
function hex(c){return [parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)]}
function mix(a,b,t){var x=hex(a),y=hex(b);return "rgb("+x.map(function(v,i){return Math.round(v+(y[i]-v)*t)}).join(",")+")"}
function reglages(){try{return (JSON.parse(localStorage.getItem("nuages-v1")||"{}").state||{}).reglages||{}}catch(e){return {}}}
function heure(R){try{var q=new URLSearchParams(location.search).get("heure");if(q!==null)sessionStorage.setItem("nuages-heure",q);var s=sessionStorage.getItem("nuages-heure");if(s)return parseFloat(s)}catch(e){}
if(R.ciel&&F[R.ciel]!==undefined)return F[R.ciel];var d=new Date();return d.getHours()+d.getMinutes()/60}
function appliquer(){var R=reglages(),h=((heure(R)%24)+24)%24,i=0;while(i<K.length-2&&K[i+1][0]<=h)i++;var a=K[i],b=K[i+1],t=(h-a[0])/(b[0]-a[0]);
var r=document.documentElement,n=["--ciel-haut","--ciel-milieu","--ciel-bas","--nuage-3d"];
for(var j=0;j<4;j++)r.style.setProperty(n[j],mix(a[j+1],b[j+1],t));
r.style.setProperty("--opacite-3d",String(a[5]+(b[5]-a[5])*t));r.style.setProperty("--halo-3d",mix(a[6],b[6],t));
var nuit=h>=DN||h<FN;var p=nuit?"nuit":h<8.5?"aube":h<18.5?"jour":"couchant";r.setAttribute("data-phase",p);
r.classList.toggle("nuit",nuit);r.classList.toggle("calme",R.animations==="reduites");
r.style.setProperty("--echelle-texte",String(E[R.texte===undefined?1:R.texte]||1));
window.dispatchEvent(new Event("ciel"))}
var r=document.documentElement;r.classList.add("sans-fondu");
window.__ciel=appliquer;appliquer();
window.addEventListener("load",function(){setTimeout(function(){r.classList.remove("sans-fondu")},60)});})();`;

export type Phase = "aube" | "jour" | "couchant" | "nuit";

export type EtatCiel = { phase: Phase; nuit: boolean; nuage: string; opacite: number; halo: string };

export const CIEL_DEFAUT: EtatCiel = { phase: "jour", nuit: false, nuage: "#ffffff", opacite: 0.94, halo: "#ffd2b3" };

export function lireCiel(): EtatCiel {
  const r = document.documentElement;
  return {
    phase: (r.getAttribute("data-phase") as Phase) ?? "jour",
    nuit: r.classList.contains("nuit"),
    nuage: r.style.getPropertyValue("--nuage-3d").trim() || CIEL_DEFAUT.nuage,
    opacite: parseFloat(r.style.getPropertyValue("--opacite-3d")) || CIEL_DEFAUT.opacite,
    halo: r.style.getPropertyValue("--halo-3d").trim() || CIEL_DEFAUT.halo,
  };
}
