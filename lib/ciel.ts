// Couleurs du ciel selon l'heure. Ce script tourne avant l'affichage de la page
// (pas de flash de couleur) puis toutes les minutes. Il pose sur <html> :
// --ciel-haut, --ciel-milieu, --ciel-bas, --ciel-nuage, data-phase et la classe "nuit".
// Pour tester une heure : ajouter ?heure=21 à l'adresse (reste actif pendant la session,
// ?heure= vide pour revenir à l'heure réelle).

// [heure, haut, milieu, bas, nuage]
const CLES: [number, string, string, string, string][] = [
  [0, "#050817", "#0d1433", "#1c2552", "#5d6891"],
  [4.5, "#050817", "#0d1433", "#1c2552", "#5d6891"],
  [6, "#6d7cc4", "#e7a9c0", "#ffd6bf", "#ffe3ea"],
  [7.5, "#4f9be0", "#a9d3f2", "#fbe9d9", "#fff6f0"],
  [9, "#3f93e0", "#8cc7f2", "#e6f4ff", "#ffffff"],
  [17, "#3f93e0", "#8cc7f2", "#e6f4ff", "#ffffff"],
  [19, "#34397f", "#d8697a", "#ffb065", "#ffd0b0"],
  [20.5, "#141a45", "#3d2f68", "#8a4f6e", "#9a8fb5"],
  [21.5, "#050817", "#0d1433", "#1c2552", "#5d6891"],
  [24, "#050817", "#0d1433", "#1c2552", "#5d6891"],
];

// Heure représentative quand le ciel est fixé dans les Réglages
const HEURE_FIXE = { aube: 6.8, jour: 12, couchant: 19.3, nuit: 23 };
// Échelle du texte de lecture (réglage « Taille du texte », de 0 à 4)
export const ECHELLES_TEXTE = [0.88, 1, 1.12, 1.26, 1.42];

// Lit aussi les réglages sauvegardés (clé "nuages-v1") pour éviter tout flash à l'ouverture
export const scriptCiel = `(function(){
var K=${JSON.stringify(CLES)},F=${JSON.stringify(HEURE_FIXE)},E=${JSON.stringify(ECHELLES_TEXTE)};
function hex(c){return [parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)]}
function mix(a,b,t){var x=hex(a),y=hex(b);return "rgb("+x.map(function(v,i){return Math.round(v+(y[i]-v)*t)}).join(",")+")"}
function reglages(){try{return (JSON.parse(localStorage.getItem("nuages-v1")||"{}").state||{}).reglages||{}}catch(e){return {}}}
function heure(R){try{var q=new URLSearchParams(location.search).get("heure");if(q!==null)sessionStorage.setItem("nuages-heure",q);var s=sessionStorage.getItem("nuages-heure");if(s)return parseFloat(s)}catch(e){}
if(R.ciel&&F[R.ciel]!==undefined)return F[R.ciel];var d=new Date();return d.getHours()+d.getMinutes()/60}
function appliquer(){var R=reglages(),h=((heure(R)%24)+24)%24,i=0;while(i<K.length-2&&K[i+1][0]<=h)i++;var a=K[i],b=K[i+1],t=(h-a[0])/(b[0]-a[0]);
var r=document.documentElement,n=["--ciel-haut","--ciel-milieu","--ciel-bas","--ciel-nuage"];
for(var j=0;j<4;j++)r.style.setProperty(n[j],mix(a[j+1],b[j+1],t));
var p=h<5.5||h>=21?"nuit":h<8?"aube":h<18?"jour":"couchant";r.setAttribute("data-phase",p);
r.classList.toggle("nuit",h<5.8||h>=20.2);r.classList.toggle("calme",R.animations==="reduites");
r.style.setProperty("--echelle-texte",String(E[R.texte===undefined?1:R.texte]||1));
window.dispatchEvent(new Event("ciel"))}
window.__ciel=appliquer;appliquer();})();`;

export type Phase = "aube" | "jour" | "couchant" | "nuit";

export type EtatCiel = { phase: Phase; nuit: boolean; nuage: string };

export function lireCiel(): EtatCiel {
  const r = document.documentElement;
  return {
    phase: (r.getAttribute("data-phase") as Phase) ?? "jour",
    nuit: r.classList.contains("nuit"),
    nuage: getComputedStyle(r).getPropertyValue("--ciel-nuage").trim() || "#ffffff",
  };
}
