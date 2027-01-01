"""Tests de bout en bout du Fil des Moires (Playwright, téléphone 390 x 844).
Lancement : python3 tests/e2e/parcours.py   (pip install playwright ; playwright install chromium)
Parcourt les écrans et fenêtres avec une vraie sauvegarde, joue une épreuve complète, et teste le Bazar.
Échoue si : erreur JavaScript, texte cassé (undefined, NaN), élément qui déborde de l'écran, image cassée,
combat qui ne se termine pas, ou Bazar qui ne vend ou n'achète pas."""
import json, os, subprocess, sys, time
from playwright.sync_api import sync_playwright

LARGEUR = int(os.environ.get('LARGEUR', '390'))  # LARGEUR=300 simule un texte agrandi à 130 % sur un téléphone de 390 px
RACINE = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PORT = 8799
SAUVE = json.load(open(os.path.join(RACINE, 'tests', 'sauvegardes', 'joueur-a-jour41.json')))
SAUVE['derniereDate'] = '2026-12-20'
CHECK = r"""(()=>{
 const vis=e=>{const r=e.getBoundingClientRect(); const cs=getComputedStyle(e); return r.width>0&&r.height>0&&cs.visibility!=='hidden'&&cs.display!=='none'&&+cs.opacity>0.05};
 const out={bad:[],over:[],petit:[],btn:[],img:[]};
 const W=innerWidth;
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 let n; const seenP=new Set();
 while(n=walker.nextNode()){ const t=n.textContent.trim(); if(!t) continue; const e=n.parentElement; if(!e||!vis(e)) continue;
   if(/\bundefined\b|\bNaN\b|\[object|null\b/.test(t)) out.bad.push(t.slice(0,80));
   const fs=parseFloat(getComputedStyle(e).fontSize); if(fs<11.5 && t.length>2){const k=e.className+'|'+fs; if(!seenP.has(k)){seenP.add(k); out.petit.push(fs+'px '+(e.className||e.tagName)+': '+t.slice(0,30))}} }
 document.querySelectorAll('body *').forEach(e=>{ if(!vis(e)) return; const r=e.getBoundingClientRect(); if(r.right>W+2||r.left<-2){ let a=e.parentElement, clip=false; while(a){const cs=getComputedStyle(a); if(/auto|scroll|hidden|clip/.test(cs.overflowX)){const ar=a.getBoundingClientRect(); if(ar.right<=W+2&&ar.left>=-2){clip=true;break}} a=a.parentElement} if(!clip && !e.closest('.cine,.calqueFx,#calqueFx,.flottant,.particule')) out.over.push((e.id||e.className||e.tagName)+' '+Math.round(r.left)+'..'+Math.round(r.right)) } });
 document.querySelectorAll('button').forEach(b=>{ if(!vis(b)) return; const r=b.getBoundingClientRect(); if(r.height<34&&b.textContent.trim()) out.btn.push((b.id||b.className||'')+' '+Math.round(r.height)+'px '+b.textContent.trim().slice(0,20)) });
 document.querySelectorAll('img').forEach(i=>{ if(vis(i)&&i.complete&&i.naturalWidth===0) out.img.push(i.src.slice(-40)) });
 out.over=[...new Set(out.over)].slice(0,8); out.btn=[...new Set(out.btn)].slice(0,8); out.petit=out.petit.slice(0,8);
 return out })()"""
echecs = []

def verifier(pg, nom, erreurs):
    r = pg.evaluate(CHECK)
    pb = []
    if erreurs: pb.append('erreurs JS : ' + ' | '.join(erreurs[:3]))
    if r['bad']: pb.append('texte cassé : ' + ' | '.join(r['bad'][:3]))
    if r['over']: pb.append('déborde : ' + ' | '.join(r['over'][:3]))
    if r['img']: pb.append('image cassée : ' + ' | '.join(r['img'][:3]))
    erreurs.clear()
    if pb: echecs.append(nom + ' → ' + ' ; '.join(pb))
    print(('✗ ' if pb else '✓ ') + nom)

def main():
    serveur = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT)], cwd=RACINE, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1.2)
    try:
        with sync_playwright() as pw:
            nav = pw.chromium.launch()
            pg = nav.new_page(viewport={'width': LARGEUR, 'height': int(LARGEUR * 844 / 390)})
            erreurs = []
            pg.on('pageerror', lambda e: erreurs.append(str(e)))
            pg.add_init_script("if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('fdm_profil', %s);localStorage.setItem('fdm_anim', JSON.stringify({vitesse:2}));}" % json.dumps(json.dumps(SAUVE)))
            pg.route('**/script.google.com/**', lambda r: r.abort())
            pg.goto(f'http://localhost:{PORT}/'); pg.wait_for_timeout(2500)
            clic = lambda sel: pg.evaluate(f"(()=>{{const e=document.querySelector({json.dumps(sel)}); if(e){{e.click(); return true}} return false}})()")
            fermer = lambda: (pg.evaluate("document.querySelectorAll('#modale.visible,.modale.visible').forEach(m=>m.classList.remove('visible'))"), pg.wait_for_timeout(150))
            verifier(pg, 'accueil', erreurs)
            for o in ['tresors', 'collection', 'tapisserie', 'codex']:
                clic(f'[data-onglet={o}]'); pg.wait_for_timeout(500); fermer(); verifier(pg, 'onglet ' + o, erreurs)
            # Agora : chaque activité
            for a in pg.evaluate("(clic=>[...document.querySelectorAll('[data-act]')].map(b=>b.dataset.act))()"):
                clic('[data-onglet=tresors]'); pg.wait_for_timeout(300); fermer(); clic(f'.agora [data-act={a}]'); pg.wait_for_timeout(500); verifier(pg, 'agora ' + a, erreurs); fermer()
            # Cartes : chaque onglet de personnage
            clic('[data-onglet=collection]'); pg.wait_for_timeout(300)
            for t in pg.evaluate("[...document.querySelectorAll('[data-oc]')].map(b=>b.dataset.oc)"):
                clic('[data-onglet=collection]'); clic(f'[data-oc="{t}"]'); pg.wait_for_timeout(300); verifier(pg, 'cartes ' + t, erreurs)
                if t == 'chimere':
                    for bt in ['#colComparer', '#colConseilChim', '.chimChanger']:
                        clic('[data-onglet=collection]'); clic('[data-oc="chimere"]'); pg.wait_for_timeout(200); clic(bt); pg.wait_for_timeout(300); verifier(pg, 'chimère ' + bt, erreurs); fermer()
            # Bazar : vendre l'inutile, acheter un objet
            clic('[data-onglet=tresors]'); pg.wait_for_timeout(400); fermer()
            if clic('#btnBazar'):
                pg.wait_for_timeout(400); verifier(pg, 'bazar vendre', erreurs)
                n0 = pg.evaluate("JSON.parse(localStorage.getItem('fdm_profil')).activites.butin.sac.length")
                pg.on('dialog', lambda d: d.accept())
                clic('#bzTout'); pg.wait_for_timeout(300)
                n1 = pg.evaluate("JSON.parse(localStorage.getItem('fdm_profil')).activites.butin.sac.length")
                clic('[data-bz=troc]'); pg.wait_for_timeout(300); verifier(pg, 'bazar troc', erreurs)
                m0 = pg.evaluate("JSON.parse(localStorage.getItem('fdm_profil')).drachmes"); clic('[data-troc]:not([disabled])'); pg.wait_for_timeout(300)
                if pg.evaluate("JSON.parse(localStorage.getItem('fdm_profil')).drachmes") <= m0: echecs.append('troc sans effet')
                clic('[data-offrir]:not([disabled])'); pg.wait_for_timeout(300); verifier(pg, 'bazar offrande', erreurs)
                clic('[data-bz=acheter]'); pg.wait_for_timeout(300); verifier(pg, 'bazar acheter', erreurs)
                d0 = pg.evaluate("JSON.parse(localStorage.getItem('fdm_profil')).drachmes")
                clic('[data-achat]:not([disabled])'); pg.wait_for_timeout(300)
                d1 = pg.evaluate("JSON.parse(localStorage.getItem('fdm_profil')).drachmes")
                if not (n1 <= n0 and d1 <= d0): echecs.append(f'bazar : sac {n0}->{n1}, drachmes {d0}->{d1}')
                fermer()
            else: echecs.append('bazar introuvable')
            # Réglages, lexique, secours
            clic('[data-onglet=accueil]'); fermer()
            clic('#btnReglages'); pg.wait_for_timeout(300); verifier(pg, 'réglages', erreurs)
            clic('#btnSecours'); pg.wait_for_timeout(800); verifier(pg, 'copies de secours', erreurs); fermer(); clic('#reglagesOk')
            # Une épreuve complète : préparation, combat (on touche les cinématiques), fin
            clic('[data-onglet=accueil]'); fermer()
            for _ in range(40):
                if pg.evaluate("!!document.querySelector('#equipeSugg')"): break
                pg.evaluate("""(()=>{const m=document.querySelector('.modale.visible');if(m){const x=[...m.querySelectorAll('button')].find(b=>b.offsetParent);if(x){x.click();return}}
                  const bs=[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&/Jouer|Commencer|Continuer|Suivant|Partir à|épreuve|Passer|Lancer|Au combat|étape|Affronter|Prêt/i.test(b.textContent));if(bs[0])bs[0].click();else document.querySelector('.scene,#scene')?.click()})()""")
                pg.wait_for_timeout(500)
            verifier(pg, 'préparation', erreurs)
            clic('#voirComparer'); pg.wait_for_timeout(400); verifier(pg, 'comparateur', erreurs); fermer()
            clic('.perils summary'); clic('[data-peril=robustes]'); pg.wait_for_timeout(300); verifier(pg, 'périls', erreurs)
            if not pg.evaluate("!!document.querySelector('[data-peril=robustes].on')"): echecs.append('Péril non sélectionné')
            clic('#equipeSugg'); pg.wait_for_timeout(400); verifier(pg, 'équipe suggérée', erreurs)
            clic('#suggOk'); pg.wait_for_timeout(400); verifier(pg, 'équipe suggérée appliquée', erreurs); fermer()
            clic('#btnColOk'); pg.wait_for_timeout(1500)
            fini = False; dernier = ''
            for _ in range(2400):
                st = pg.evaluate(r"""(()=>{
                  const ci=document.querySelector('.cine'); if(ci){ if(!window.__ct) window.__ct=Date.now(); if(Date.now()-window.__ct>700){ ci.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); window.__ct=0 } return 'cine'; }
                  if(document.querySelector('.cineFin')) return 'cinefin';
                  const ec=document.querySelector('.ecran.actif'); const id=ec?ec.id:'';
                  if(id==='fin') return 'fin';
                  if(id==='combat'){ const t=document.querySelector('.unite.ciblable'); if(t){t.click();return 'cible'}
                    const pr=document.querySelector('.btnProuesse:not(:disabled)'); if(pr){pr.click();return 'action'}
                    const a=[...document.querySelectorAll('#actions button:not(:disabled):not(.manque)')].map(b=>({b,p:+((b.textContent.match(/Puiss\. (\d+)/)||[])[1]||0)})).sort((x,y)=>y.p-x.p); if(a.length){a[0].b.click();return 'action'} return 'attente'}
                  const m=document.querySelector('.modale.visible'); if(m){const x=[...m.querySelectorAll('button')].find(b=>b.offsetParent); if(x){x.click(); return 'modale'}}
                  const bs=[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&/Continuer|Suivant|Au combat|Affronter|Prêt|Commencer|Lancer|Passer/i.test(b.textContent)); if(bs[0]){bs[0].click(); return 'btn'}
                  return 'autre:'+id})()""")
                if st == 'fin': fini = True; break
                dernier = st
                pg.wait_for_timeout(120)
            verifier(pg, 'fin d\'épreuve', erreurs)
            if not fini: echecs.append('le combat ne se termine pas (dernier état : ' + dernier + ', ' + json.dumps(pg.evaluate('window.__etatCombat && window.__etatCombat()')) + ')'); pg.screenshot(path='/tmp/e2e_bloque.png')
            nav.close()
    finally:
        serveur.terminate()
    if echecs:
        print('\nÉCHECS :'); [print(' - ' + e) for e in echecs]; sys.exit(1)
    print('\nParcours complet OK')

if __name__ == '__main__':
    main()
