// Les trois scènes 3D de l'accueil : Corps (ADN), Esprit (cerveau + électrons), Âme (méditant + 7 chakras).
// Une seule scène, une seule caméra : chaque objet est placé sur la zone HTML qui lui correspond.
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';

const TAU = Math.PI * 2;
const V3 = THREE.Vector3;
const rnd = (a, b) => a + Math.random() * (b - a);
const C = h => new THREE.Color(h);

/* ---------- Outils ---------- */
const GLOW = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.75)');
  g.addColorStop(.6, 'rgba(255,255,255,.15)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
})();

function nuage(pos, cols, taille, opacite = 1){
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  const m = new THREE.PointsMaterial({size: taille, map: GLOW, vertexColors: true, transparent: true, opacity: opacite,
    blending: THREE.AdditiveBlending, depthWrite: false});
  m.userData.base = taille;
  return new THREE.Points(g, m);
}
function lueur(couleur, echelle){
  const s = new THREE.Sprite(new THREE.SpriteMaterial({map: GLOW, color: couleur, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true}));
  s.scale.setScalar(echelle); return s;
}
const dirAleatoire = () => { const z = rnd(-1, 1), t = rnd(0, TAU), r = Math.sqrt(1 - z*z); return new V3(r*Math.cos(t), r*Math.sin(t), z); };
function ellipsoide(c, r, n, P){ for(let i = 0; i < n; i++){ const d = dirAleatoire(); P.push(c[0]+d.x*r[0], c[1]+d.y*r[1], c[2]+d.z*r[2]); } }
function capsule(a, b, r, n, P){
  const A = new V3(...a), B = new V3(...b), axe = B.clone().sub(A), L = axe.length(); axe.normalize();
  const u = new V3().crossVectors(axe, Math.abs(axe.y) < .9 ? new V3(0,1,0) : new V3(1,0,0)).normalize();
  const v = new V3().crossVectors(axe, u);
  for(let i = 0; i < n; i++){
    const t = Math.random()*L, th = rnd(0, TAU);
    const p = A.clone().addScaledVector(axe, t).addScaledVector(u, Math.cos(th)*r).addScaledVector(v, Math.sin(th)*r);
    P.push(p.x, p.y, p.z);
  }
}
function teinter(P, f){ const out = []; for(let i = 0; i < P.length; i += 3){ const c = f(P[i], P[i+1], P[i+2]); out.push(c.r, c.g, c.b); } return out; }

/* ---------- Anneau holographique (socle commun, look HUD) ---------- */
function anneauHUD(couleur, r = 1.25){
  const g = new THREE.Group(), mat = o => new THREE.LineBasicMaterial({color: couleur, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false});
  const cercle = (rr, de = 0, a = TAU, n = 160) => new THREE.BufferGeometry().setFromPoints(Array.from({length: n+1}, (_, i) => { const t = de + a*i/n; return new V3(Math.cos(t)*rr, 0, Math.sin(t)*rr); }));
  g.add(new THREE.Line(cercle(r), mat(.35)));
  const arcs = new THREE.Group();
  for(let k = 0; k < 3; k++) arcs.add(new THREE.Line(cercle(r*1.1, k*TAU/3, TAU/7, 40), mat(.9)));
  g.add(arcs);
  const T = []; for(let i = 0; i < 72; i++){ const t = i/72*TAU, l = i%6 ? .04 : .1; T.push(new V3(Math.cos(t)*r*.92, 0, Math.sin(t)*r*.92), new V3(Math.cos(t)*(r*.92-l), 0, Math.sin(t)*(r*.92-l))); }
  g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(T), mat(.5)));
  g.userData.maj = (t, dt) => { g.rotation.y += dt*.2; arcs.rotation.y -= dt*.7; };
  return g;
}

/* ---------- CORPS : cœur de lumière, ADN qui tourne derrière ---------- */
function corps(){
  const g = new THREE.Group();
  // ADN en arrière-plan
  const adn = new THREE.Group(), tourne = new THREE.Group(); adn.add(tourne);
  adn.position.z = -1.1; adn.rotation.z = .55; adn.scale.setScalar(1.25); g.add(adn);
  const R = .42, TOURS = 2.3, N = 26;
  const boule = new THREE.SphereGeometry(.045, 14, 10), barreau = new THREE.CylinderGeometry(.01, .01, 1, 6);
  const mA = new THREE.MeshBasicMaterial({color: 0xff2d55, transparent: true, opacity: .35}), mB = new THREE.MeshBasicMaterial({color: 0xff8a3d, transparent: true, opacity: .35});
  const mR = new THREE.MeshBasicMaterial({color: 0xff9aa8, transparent: true, opacity: .12});
  const pt = (t, dec) => { const a = t*TOURS*TAU + dec; return new V3(Math.cos(a)*R, -1.2 + 2.4*t, Math.sin(a)*R); };
  for(let i = 0; i < N; i++){
    const t = i/(N-1), a = pt(t, 0), b = pt(t, Math.PI);
    const sa = new THREE.Mesh(boule, mA); sa.position.copy(a); tourne.add(sa);
    const sb = new THREE.Mesh(boule, mB); sb.position.copy(b); tourne.add(sb);
    const d = b.clone().sub(a), r = new THREE.Mesh(barreau, mR);
    r.position.copy(a).addScaledVector(d, .5); r.scale.y = d.length();
    r.quaternion.setFromUnitVectors(new V3(0,1,0), d.normalize()); tourne.add(r);
  }
  const P = [];
  for(let i = 0; i < 600; i++){ const t = Math.random(), p = pt(t, i%2 ? Math.PI : 0); P.push(p.x, p.y, p.z); }
  tourne.add(nuage(P, teinter(P, (x, y) => C(0xff2d55).lerp(C(0xff8a3d), (y+1.2)/2.4).multiplyScalar(.4)), .05));

  // Cœur anatomique : ventricules, oreillettes, aorte, tronc pulmonaire, veine cave, coronaires
  const M = [], V = [], A = [], K = [];   // muscle, sang veineux (bleu), artériel (rouge vif), coronaires
  const tube = (pts, r, n, P, rFin = r) => {
    const c = new THREE.CatmullRomCurve3(pts.map(p => new V3(...p)));
    for(let i = 0; i < n; i++){
      const t = Math.random(), p = c.getPointAt(t), tg = c.getTangentAt(t);
      const u = new V3().crossVectors(tg, Math.abs(tg.y) < .9 ? new V3(0,1,0) : new V3(1,0,0)).normalize(), w = new V3().crossVectors(tg, u);
      const th = rnd(0, TAU), rr = r + (rFin - r)*t;
      P.push(p.x + (u.x*Math.cos(th) + w.x*Math.sin(th))*rr, p.y + (u.y*Math.cos(th) + w.y*Math.sin(th))*rr, p.z + (u.z*Math.cos(th) + w.z*Math.sin(th))*rr);
    }
  };
  // Ventricules : un œuf effilé vers la pointe, pointe vers le bas à droite
  for(let i = 0; i < 3400; i++){
    const d = dirAleatoire(), h = (d.y + 1)/2;                      // 0 = pointe, 1 = base
    const eff = .35 + .65*Math.pow(h, .7), dedans = Math.random() < .1 ? rnd(.5, .9) : 1;
    let x = d.x*.7*eff*dedans, y = d.y*.74*dedans, z = d.z*.54*eff*dedans;
    x += (1 - h)*.32;                                              // la pointe part vers la gauche du patient
    if(d.x < -.2 && d.y > -.3) x *= 1.08;                           // ventricule droit plus bombé
    M.push(x, y - .15, z);
  }
  ellipsoide([-.42, .42, .06], [.3, .27, .26], 650, V);            // oreillette droite
  ellipsoide([.36, .44, -.14], [.25, .19, .22], 450, M);           // oreillette gauche
  ellipsoide([.5, .42, .1], [.12, .08, .1], 120, M);               // auricule gauche
  tube([[-.4, .55, 0], [-.42, .85, -.02], [-.4, 1.2, -.04]], .1, 420, V);                    // veine cave supérieure
  tube([[-.38, .1, -.18], [-.4, -.15, -.25]], .09, 160, V);                                   // veine cave inférieure
  tube([[.1, .45, .22], [.2, .75, .25], [.28, .95, .12]], .12, 520, V);                       // tronc pulmonaire
  tube([[.28, .95, .12], [.55, 1.0, .02], [.85, .95, -.05]], .075, 260, V, .06);             // artère pulmonaire gauche
  tube([[.26, .93, .1], [0, .98, -.1], [-.3, .95, -.15]], .075, 260, V, .06);                // artère pulmonaire droite
  tube([[-.08, .4, .08], [-.12, .8, .05], [-.05, 1.12, -.02], [.2, 1.25, -.15], [.45, 1.12, -.3], [.5, .7, -.35], [.5, .2, -.38]], .135, 1500, A); // aorte et sa crosse
  tube([[-.02, 1.18, -.04], [-.1, 1.5, -.02]], .055, 140, A, .04);                            // tronc brachiocéphalique
  tube([[.14, 1.25, -.12], [.15, 1.55, -.12]], .045, 120, A, .035);                           // carotide gauche
  tube([[.3, 1.22, -.22], [.38, 1.5, -.24]], .045, 120, A, .035);                             // sous-clavière gauche
  // Coronaires qui serpentent sur la face avant
  tube([[-.02, .45, .42], [.07, .2, .55], [.18, -.15, .52], [.34, -.5, .38], [.42, -.75, .18]], .016, 300, K);
  tube([[-.2, .42, .4], [-.45, .25, .38], [-.6, 0, .25], [-.55, -.3, .12]], .014, 200, K);
  tube([[.07, .2, .55], [.36, .15, .46], [.58, 0, .24]], .012, 120, K);
  const H = [...M, ...V, ...A, ...K], cols = [];
  const ajout = (P, f) => { for(let i = 0; i < P.length; i += 3){ const c = f(P[i+1]); cols.push(c.r, c.g, c.b); } };
  ajout(M, y => C(0xd8143a).lerp(C(0xff5a5f), Math.max(0, (y+.9)/1.8)).multiplyScalar(rnd(.45, .9)));
  ajout(V, () => C(0x3d6bff).lerp(C(0x8a5cff), Math.random()*.5).multiplyScalar(rnd(.35, .7)));
  ajout(A, () => C(0xff2d55).lerp(C(0xff8a5c), Math.random()*.4).multiplyScalar(rnd(.6, 1)));
  ajout(K, () => C(0xffb347).multiplyScalar(rnd(.3, .5)));
  const coeur = new THREE.Group(); coeur.position.y = -.18; coeur.rotation.z = -.12; g.add(coeur);
  coeur.add(nuage(H, cols, .045));
  // Scanner : un anneau qui balaie le cœur de haut en bas
  const scan = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({length: 121}, (_, i) => new V3(Math.cos(i/120*TAU), 0, Math.sin(i/120*TAU)))),
    new THREE.LineBasicMaterial({color: 0xffb3c1, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false}));
  g.add(scan);
  const socle = anneauHUD(0xff4d6d, 1.05); socle.position.y = -1.0; g.add(socle);
  const halo = lueur(0xff2d55, 2.4); halo.material.opacity = .18; g.add(halo);
  const bat = t => { const p = t % 1.05; return Math.exp(-((p-.08)**2)/.004) + .55*Math.exp(-((p-.32)**2)/.004); };
  return {g, rayon: 1.4, maj(t, dt){
    tourne.rotation.y += dt*.45;
    coeur.rotation.y = Math.sin(t*.45)*.7;
    const b = bat(t); coeur.scale.setScalar(1 + b*.03); halo.material.opacity = .14 + b*.1;
    const y = Math.sin(t*.9)*.9 - .05, larg = .7;
    scan.position.y = y; scan.scale.set(larg, 1, larg*.75); scan.material.opacity = .35 + .45*Math.abs(Math.cos(t*.9));
    socle.userData.maj(t, dt);
  }};
}

/* ---------- ESPRIT : cerveau de lumière + électrons en orbite ---------- */
function esprit(){
  const g = new THREE.Group(), cerveau = new THREE.Group(), orbites = new THREE.Group();
  g.add(cerveau); g.add(orbites); cerveau.rotation.x = .18;
  const P = [], forts = [];
  for(let i = 0; i < 4200; i++){
    const cote = i%2 ? 1 : -1, d = dirAleatoire();
    let {x, y, z} = d;
    if(x*cote < 0) x *= .25;                          // face interne plate
    if(y < -.2) y = -.2 + (y+.2)*.6;                  // dessous aplati
    const plis = 1 + .065*Math.sin(10*y + 6*z*cote + cote)*Math.sin(9*z + 5*x) + .035*Math.sin(22*y + 19*z);
    const dedans = Math.random() < .14 ? rnd(.35, .9) : 1;
    P.push(cote*.17 + x*.6*plis*dedans, .06 + y*.66*plis*dedans, z*.95*plis*dedans);
    forts.push(dedans === 1);
  }
  ellipsoide([0, -.44, -.58], [.42, .2, .28], 420, P);   // cervelet
  capsule([0, -.36, -.28], [0, -.86, -.38], .085, 140, P); // tronc
  const cols = teinter(P, (x, y, z) => C(0x5ce1ff).lerp(C(0x3d55ff), (z+1)/2).lerp(C(0x9a7bff), Math.max(0, -y-.2)).multiplyScalar(rnd(.45, .95)));
  cerveau.add(nuage(P, cols, .055));
  // Synapses qui s'allument au hasard
  const S = [], ph = [], vit = [];
  for(let i = 0; i < 160; i++){ const k = Math.floor(Math.random()*4200)*3; S.push(P[k], P[k+1], P[k+2]); ph.push(rnd(0, TAU)); vit.push(rnd(1.5, 4)); }
  const syn = nuage(S, new Array(S.length).fill(0), .16); cerveau.add(syn);
  // Champ : trois orbites inclinées, chacune avec son électron et sa traînée
  const ELL = [1.45, 1.45], TR = 40;
  const rots = [[.4, 0, 0], [.4, 0, 1.05], [.4, 0, -1.05]];
  const elec = rots.map((r, k) => {
    const o = new THREE.Group(); o.rotation.set(...r, 'ZYX'); orbites.add(o);
    const pts = new THREE.EllipseCurve(0, 0, ELL[0], ELL[1]).getPoints(160).map(p => new V3(p.x, 0, p.y));
    o.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({color: 0x6fd0ff, transparent: true, opacity: .28, blending: THREE.AdditiveBlending, depthWrite: false})));
    const halo = lueur(0xaeeeff, .34), noyau = new THREE.Mesh(new THREE.SphereGeometry(.035, 12, 10), new THREE.MeshBasicMaterial({color: 0xffffff}));
    o.add(halo, noyau);
    const tg = new THREE.BufferGeometry();
    tg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(TR*3), 3));
    const tc = []; for(let j = 0; j < TR; j++){ const f = (1 - j/TR)**1.6; tc.push(.55*f, .9*f, 1*f); }
    tg.setAttribute('color', new THREE.Float32BufferAttribute(tc, 3));
    o.add(new THREE.Line(tg, new THREE.LineBasicMaterial({vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false})));
    return {halo, noyau, tg, a: k*2.1, v: [1.9, 1.5, 2.3][k]};
  });
  // Coquille de champ électromagnétique
  const F = []; for(let i = 0; i < 380; i++){ const d = dirAleatoire().multiplyScalar(rnd(1.45, 1.6)); F.push(d.x, d.y*.85, d.z); }
  const champ = nuage(F, teinter(F, () => C(0x4fb3ff).multiplyScalar(rnd(.15, .4))), .05); g.add(champ);
  const socle = anneauHUD(0x00e5ff, 1.2); socle.position.y = -1.25; g.add(socle);
  return {g, rayon: 1.5, maj(t, dt){
    socle.userData.maj(t, dt);
    cerveau.rotation.y += dt*.35;
    orbites.rotation.z += dt*.08; orbites.rotation.x = Math.sin(t*.4)*.25;
    champ.rotation.y -= dt*.06; champ.rotation.x = Math.sin(t*.3)*.2;
    const c = syn.geometry.attributes.color;
    for(let i = 0; i < ph.length; i++){ const b = Math.max(0, Math.sin(t*vit[i] + ph[i]))**14 * 1.6; c.setXYZ(i, .7*b, .95*b, b); }
    c.needsUpdate = true;
    for(const e of elec){
      e.a += dt*e.v;
      const p = e.tg.attributes.position;
      for(let j = 0; j < TR; j++){ const a = e.a - j*.055; p.setXYZ(j, Math.cos(a)*ELL[0], 0, Math.sin(a)*ELL[1]); }
      p.needsUpdate = true;
      e.noyau.position.set(Math.cos(e.a)*ELL[0], 0, Math.sin(e.a)*ELL[1]); e.halo.position.copy(e.noyau.position);
      e.halo.scale.setScalar(.3 + Math.sin(t*6 + e.v)*.04);
    }
  }};
}

/* ---------- ÂME : méditant en tailleur, 7 chakras, énergie qui monte ---------- */
const CHAKRAS = [ // racine → couronne
  [0xff2a3a, -.30, .11], [0xff8a1f, -.16, .13], [0xffe02a, .0, .15], [0x3dff7a, .17, .15],
  [0x2fc0ff, .41, .08], [0x5b5bff, .64, .15], [0xc04bff, .86, 0],
];
function tubeG(pts, r, n, P, rFin = r){
  const c = new THREE.CatmullRomCurve3(pts.map(p => new V3(...p)));
  for(let i = 0; i < n; i++){
    const t = Math.random(), p = c.getPointAt(t), tg = c.getTangentAt(t);
    const u = new V3().crossVectors(tg, Math.abs(tg.y) < .9 ? new V3(0,1,0) : new V3(1,0,0)).normalize(), w = new V3().crossVectors(tg, u);
    const th = rnd(0, TAU), rr = r + (rFin - r)*t;
    P.push(p.x + (u.x*Math.cos(th) + w.x*Math.sin(th))*rr, p.y + (u.y*Math.cos(th) + w.y*Math.sin(th))*rr, p.z + (u.z*Math.cos(th) + w.z*Math.sin(th))*rr);
  }
}
function ame(){
  const g = new THREE.Group(), vue = new THREE.Group(), perso = new THREE.Group();
  g.add(vue); vue.add(perso); vue.rotation.x = .12; perso.position.y = -.15;
  const P = [];
  // Buste : sections elliptiques le long du corps (bassin → taille → poitrine → épaules)
  const profil = [[-.26, .25, .17], [-.12, .22, .15], [-.02, .19, .13], [.12, .22, .15], [.24, .25, .16], [.33, .27, .13], [.4, .17, .1], [.44, .07, .06]];
  const sect = y => { let i = 0; while(i < profil.length - 2 && profil[i+1][0] < y) i++; const [y0, x0, z0] = profil[i], [y1, x1, z1] = profil[i+1], f = (y - y0)/(y1 - y0); return [x0 + (x1-x0)*f, z0 + (z1-z0)*f]; };
  for(let i = 0; i < 1500; i++){
    const y = rnd(-.26, .44), [rx, rz] = sect(y), th = rnd(0, TAU);
    const avant = Math.sin(th) > 0 && y > .05 && y < .3 ? .02 : 0;   // poitrine légèrement en avant
    P.push(Math.cos(th)*rx, y, Math.sin(th)*rz + avant);
  }
  // Tête et cou
  for(let i = 0; i < 520; i++){ const d = dirAleatoire(); const men = d.y < 0 ? .85 + .15*(1 + d.y) : 1; P.push(d.x*.115*men, .62 + d.y*.15, d.z*.13*men + .01); }
  tubeG([[0, .43, 0], [0, .5, .01]], .055, 70, P);
  // Bras : épaule → coude → poignet, mains posées sur les genoux
  for(const s of [-1, 1]){
    ellipsoide([s*.27, .33, 0], [.075, .07, .07], 90, P);                       // épaule
    tubeG([[s*.29, .32, 0], [s*.35, .14, .03], [s*.37, .0, .07]], .058, 220, P, .048);
    tubeG([[s*.37, .0, .07], [s*.36, -.12, .2], [s*.33, -.2, .32]], .045, 180, P, .034);
    ellipsoide([s*.33, -.23, .37], [.045, .025, .06], 60, P);                  // main
    // Jambes en lotus : cuisse vers le genou, tibia qui croise devant
    tubeG([[s*.12, -.25, .05], [s*.35, -.3, .14], [s*.56, -.34, .22]], .1, 360, P, .075);
    tubeG([[s*.56, -.36, .26], [s*.25, -.36, .38], [-s*.08, -.33, .42]], .066, 260, P, .05);
    ellipsoide([-s*.14, -.31, .43], [.09, .03, .045], 70, P);                  // pied
  }
  perso.add(nuage(P, teinter(P, (x, y) => C(0x9b6bff).lerp(C(0xe6d4ff), Math.max(0, y)*.8).multiplyScalar(rnd(.3, .62))), .042));
  // Les 7 chakras
  const chak = CHAKRAS.map(([col, y, z], i) => {
    const l = lueur(col, .28), n = new THREE.Mesh(new THREE.SphereGeometry(.032, 14, 10), new THREE.MeshBasicMaterial({color: C(col).lerp(C(0xffffff), .35)}));
    l.position.set(0, y, z); n.position.set(0, y, z); perso.add(l, n); return {l, i};
  });
  // Kundalini : deux spirales qui MONTENT de la racine à la couronne
  const NK = 150, K = new Float32Array(NK*2*3), KC = [];
  for(let i = 0; i < NK*2; i++) KC.push(1, 1, 1);
  const kund = nuage(K, KC, .065); perso.add(kund);
  const couleurA = h => { const f = Math.min(Math.max((h+.3)/1.16, 0), .999)*6, i = Math.floor(f); return C(CHAKRAS[i][0]).lerp(C(CHAKRAS[i+1][0]), f-i); };
  // Champ toroïdal : l'énergie monte par le centre et redescend par l'extérieur
  const NT = 900, TU = [], TV = [], TP = new Float32Array(NT*3), TC = [];
  for(let i = 0; i < NT; i++){ TU.push(rnd(0, TAU)); TV.push(rnd(0, TAU)); TC.push(0, 0, 0); }
  const tore = nuage(TP, TC, .04); perso.add(tore);
  // Lumière qui jaillit sous le méditant, sans sol
  const source = lueur(0xb26bff, 1.7); source.position.y = -.42; source.material.opacity = .35; perso.add(source);
  const NM = 120, MP = new Float32Array(NM*3), MC = [], MO = [];
  for(let i = 0; i < NM; i++){ MC.push(0, 0, 0); MO.push([rnd(0, TAU), rnd(.1, .75), rnd(0, 1), rnd(.15, .35)]); }
  const montee = nuage(MP, MC, .05); perso.add(montee);
  const couronne = lueur(0xe8c8ff, .9); couronne.position.set(0, .9, 0); couronne.material.opacity = .35; perso.add(couronne);
  return {g, rayon: 1.05, maj(t, dt){
    perso.rotation.y = Math.sin(t*.35)*.5;
    for(const c of chak){ const s = .24 + Math.sin(t*2.2 - c.i*.7)*.06; c.l.scale.setScalar(s); }
    // Kundalini
    let p = kund.geometry.attributes.position, c = kund.geometry.attributes.color;
    for(let s = 0; s < 2; s++) for(let i = 0; i < NK; i++){
      const k = s*NK + i, f = (t*.25 + i/NK) % 1, y = -.36 + f*1.3, a = y*13 - t*2 + s*Math.PI, r = .1*(1 - f*.4);
      p.setXYZ(k, Math.cos(a)*r, y, Math.sin(a)*r + .05);
      const col = couleurA(y), v = Math.sin(f*Math.PI)*.95; c.setXYZ(k, col.r*v, col.g*v, col.b*v);
    }
    p.needsUpdate = c.needsUpdate = true;
    // Tore
    p = tore.geometry.attributes.position; c = tore.geometry.attributes.color;
    const R = .5, r = .55;
    for(let i = 0; i < NT; i++){
      const v = TV[i] - t*.5, u = TU[i] + t*.05;
      const x = (R + r*Math.cos(v))*Math.cos(u), y = r*Math.sin(v)*1.2 + .2, z = (R + r*Math.cos(v))*Math.sin(u);
      p.setXYZ(i, x, y, z);
      const col = C(0x7a4dff).lerp(C(0xffe6a8), Math.max(0, (y+.2)/1.2)), lum = .22 + .2*Math.max(0, -Math.cos(v));
      c.setXYZ(i, col.r*lum, col.g*lum, col.b*lum);
    }
    p.needsUpdate = c.needsUpdate = true;
    // Étincelles qui montent depuis la source
    p = montee.geometry.attributes.position; c = montee.geometry.attributes.color;
    for(let i = 0; i < NM; i++){
      const [a, rr, ph, sp] = MO[i], f = (ph + t*sp) % 1;
      p.setXYZ(i, Math.cos(a + f)*rr*(1 - f*.5), -.45 + f*1.1, Math.sin(a + f)*rr*(1 - f*.5));
      const v = Math.sin(f*Math.PI)*.7; c.setXYZ(i, .75*v, .55*v, 1*v);
    }
    p.needsUpdate = c.needsUpdate = true;
    source.material.opacity = .28 + Math.sin(t*1.1)*.08;
    couronne.material.opacity = .25 + Math.sin(t*1.3)*.1;
  }};
}

/* ---------- Secours sans WebGL : la même scène dessinée en 2D ---------- */
function rendu2D(toile, scene, camera){
  const ctx = toile.getContext('2d'), v = new V3(), w = new V3();
  let W = 1, H = 1, dpr = 1;
  const rgb = (r, g, b, a) => `rgba(${Math.min(255, r*255)|0},${Math.min(255, g*255)|0},${Math.min(255, b*255)|0},${a})`;
  const projeter = (p) => { w.copy(p).applyMatrix4(camera.matrixWorldInverse); const z = -w.z; p.project(camera); return [(p.x+1)/2*W, (1-p.y)/2*H, z]; };
  const pxParUnite = z => H/(2*z*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)));
  return {
    setSize(w_, h_){ W = w_; H = h_; dpr = Math.min(devicePixelRatio, 2); toile.width = W*dpr; toile.height = H*dpr; },
    render(){
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#070616'; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      scene.updateMatrixWorld(); camera.updateMatrixWorld();
      scene.traverseVisible(o => {
        const m = o.material; if(!m) return;
        const op = m.opacity ?? 1;
        if(o.isPoints){
          const P = o.geometry.attributes.position, Co = o.geometry.attributes.color;
          for(let i = 0; i < P.count; i++){
            v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld);
            const [x, y, z] = projeter(v); if(z <= 0) continue;
            const r = m.size*pxParUnite(z)/2, cr = Co.getX(i), cg = Co.getY(i), cb = Co.getZ(i);
            if(cr + cg + cb < .02) continue;
            ctx.fillStyle = rgb(cr, cg, cb, .18*op); ctx.beginPath(); ctx.arc(x, y, r*1.1, 0, TAU); ctx.fill();
            ctx.fillStyle = rgb(cr, cg, cb, .9*op); ctx.beginPath(); ctx.arc(x, y, Math.max(r*.32, .5), 0, TAU); ctx.fill();
          }
        } else if(o.isSprite){
          v.setFromMatrixPosition(o.matrixWorld); const s = new V3().setFromMatrixScale(o.matrixWorld).x;
          const [x, y, z] = projeter(v); if(z <= 0) return;
          const r = s*pxParUnite(z)/2, c = m.color, g = ctx.createRadialGradient(x, y, 0, x, y, r);
          g.addColorStop(0, rgb(c.r, c.g, c.b, op)); g.addColorStop(.3, rgb(c.r, c.g, c.b, .5*op)); g.addColorStop(1, rgb(c.r, c.g, c.b, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
        } else if(o.isLine){
          const P = o.geometry.attributes.position, Co = o.geometry.attributes.color;
          let prec = null;
          for(let i = 0; i < P.count; i++){
            v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); const q = projeter(v);
            if(o.isLineSegments && i%2 === 0){ prec = q; continue; }
            if(prec){ const c = Co ? [Co.getX(i), Co.getY(i), Co.getZ(i)] : [m.color.r, m.color.g, m.color.b];
              ctx.strokeStyle = rgb(...c, op); ctx.lineWidth = Co ? 2.2 : 1; ctx.beginPath(); ctx.moveTo(prec[0], prec[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
            prec = q;
          }
        } else if(o.isMesh){
          const prm = o.geometry.parameters, c = m.color, sc = new V3().setFromMatrixScale(o.matrixWorld);
          if(o.geometry.type === 'SphereGeometry'){
            v.setFromMatrixPosition(o.matrixWorld); const [x, y, z] = projeter(v); if(z <= 0) return;
            const r = prm.radius*sc.x*pxParUnite(z);
            const g = ctx.createRadialGradient(x, y, 0, x, y, r*1.8);
            g.addColorStop(0, rgb(c.r, c.g, c.b, op)); g.addColorStop(.5, rgb(c.r, c.g, c.b, .9*op)); g.addColorStop(.6, rgb(c.r, c.g, c.b, .2*op)); g.addColorStop(1, rgb(c.r, c.g, c.b, 0));
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r*1.8, 0, TAU); ctx.fill();
          } else {
            v.set(0, .5, 0).applyMatrix4(o.matrixWorld); const a = projeter(v);
            v.set(0, -.5, 0).applyMatrix4(o.matrixWorld); const b = projeter(v);
            ctx.strokeStyle = rgb(c.r, c.g, c.b, op); ctx.lineWidth = Math.max(1, prm.radiusTop*sc.x*2*pxParUnite(a[2]));
            ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
          }
        }
      });
    },
  };
}

/* ---------- Mise en scène ---------- */
export function demarrer(toile, zones){
  const scene = new THREE.Scene(); scene.background = C(0x070616);
  const camera = new THREE.PerspectiveCamera(35, 1, .1, 100); camera.position.z = 10;

  // Ciel étoilé
  const E = []; for(let i = 0; i < 900; i++) E.push(rnd(-14, 14), rnd(-14, 14), rnd(-18, -3));
  const ciel = nuage(E, teinter(E, () => C([0xffffff, 0xb68cff, 0x4fb3ff][Math.floor(Math.random()*3)]).multiplyScalar(rnd(.08, .4))), .09);
  scene.add(ciel);

  const objets = {corps: corps(), esprit: esprit(), ame: ame()};
  for(const o of Object.values(objets)){ o.pouls = 0; scene.add(o.g); }

  // WebGL + halo lumineux (bloom) si possible, sinon dessin 2D de secours
  let compo;
  const gl = !location.search.includes('2d') && document.createElement('canvas').getContext('webgl2');
  if(gl){
    const rendu = new THREE.WebGLRenderer({canvas: toile, antialias: true, powerPreference: 'high-performance'});
    rendu.setPixelRatio(Math.min(devicePixelRatio, 2));
    const c = new EffectComposer(rendu);
    c.addPass(new RenderPass(scene, camera));
    c.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), .95, .55, .05)); c.addPass(new OutputPass());
    compo = {setSize: (w, h) => { rendu.setSize(w, h, false); c.setPixelRatio(Math.min(devicePixelRatio, 2)); c.setSize(w, h); }, render: () => c.render()};
  } else compo = rendu2D(toile, scene, camera);

  let k = 1, W = 1, H = 1;
  function dimensionner(){
    W = innerWidth; H = innerHeight;
    compo.setSize(W, H);
    camera.aspect = W/H; camera.updateProjectionMatrix();
    k = 2*camera.position.z*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))/H;   // unités 3D par pixel
    const rayonPx = Math.min(W*.4, H*.25);
    for(const o of Object.values(objets)){
      o.base = rayonPx*k/o.rayon;
      o.g.traverse(m => { if(m.material?.userData?.base) m.material.size = m.material.userData.base*o.base; });
    }
  }
  function suivre(){
    for(const z of zones){
      const o = objets[z.dataset.bloc], r = z.getBoundingClientRect();
      const cy = r.top + r.height*.4, dec = (r.top + r.height/2 - H/2)/H;   // dec : 0 = écran centré, ±1 = écran voisin
      o.g.visible = Math.abs(dec) < 1.05;
      o.g.position.set(0, -(cy - H/2)*k, 0);
      o.g.rotation.y = dec*1.4; o.g.rotation.x = dec*.3;
      o.g.scale.setScalar(o.base*(1 - Math.min(Math.abs(dec), 1)*.35)*(1 + o.pouls*.12));
    }
  }
  addEventListener('resize', dimensionner); dimensionner();

  let cible = {x: 0, y: 0};
  addEventListener('pointermove', e => { cible = {x: (e.clientX/innerWidth - .5), y: (e.clientY/innerHeight - .5)}; });

  let enPause = false, avant = performance.now(), t = 0;
  function boucle(maint){
    requestAnimationFrame(boucle);
    const dt = Math.min((maint - avant)/1000, .05); avant = maint;
    if(enPause || document.hidden) return;
    t += dt;
    camera.position.x += (cible.x*.5 - camera.position.x)*.04;
    camera.position.y += (-cible.y*.4 - camera.position.y)*.04;
    camera.lookAt(0, 0, 0);
    ciel.rotation.z += dt*.004;
    suivre();
    for(const o of Object.values(objets)){
      if(!o.g.visible) continue;
      o.maj(t, dt);
      o.pouls *= .9;
    }
    compo.render();
  }
  requestAnimationFrame(boucle);

  return {
    pause(b){ enPause = b; },
    pulse(id){ objets[id].pouls = 1; },
    replacer: dimensionner,
  };
}
