// Test de non-régression XSS (S2) — local uniquement, données fictives, aucun appel à la production.
// Usage :
//   1) servir la version de référence (main) et la version corrigée, par ex. :
//        git worktree add /tmp/ref origin/main && (cd /tmp/ref && python3 -m http.server 8766)
//        python3 -m http.server 8765        # depuis la branche à tester
//   2) node tests/xss/run-xss.js            # PLAYWRIGHT=/chemin/playwright CHROME=/chemin/chrome si besoin
// Supabase (CDN) est remplacé par un faux client qui renvoie des lignes piégées (balises <img onerror>,
// URL javascript:) ; le CDN de cartes, les polices et /api/ sont bloqués. Rien ne sort de la machine.
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const fs = require('fs'), path = require('path');
const REF = process.env.REF_URL || 'http://127.0.0.1:8766/', FIX = process.env.FIX_URL || 'http://127.0.0.1:8765/';
const PAGES = [['agent.html','agent',['showTab("fouiller")','showTab("depots")','showTab("missions")','showTab("suivi")','showSuiviTab("velos")','showSuiviTab("encombrants")','showTab("histo")','showTab("sacs")']],
  ['chef.html','chef',['showChefTab("points")','showChefTab("signaux")','showChefTab("suivi")','showChefTab("missions")','showMissionSub("histo")','showChefTab("recap")']],
  ['pool.html','pool',['switchTab("signal")','switchTab("mission")']], ['proprete.html','proprete',[]], ['admin.html','admin',[]]];
(async () => {
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME, args: ['--no-sandbox'] } : {});
  let echec = false;
  for (const mode of ['xss', 'normal']) {
    const fake = fs.readFileSync(path.join(__dirname, `fake-supabase-${mode}.js`), 'utf8');
    for (const [pg, role, vues] of PAGES) {
      const res = {};
      for (const [nom, base] of [['ref', REF], ['fix', FIX]]) {
        const ctx = await browser.newContext({ viewport: { width: 1100, height: 900 } });
        await ctx.addInitScript(c => { window.__CFG = c; try { localStorage.setItem('appsac_install_off', '1'); localStorage.setItem('agent_partenaire', 'seul'); } catch (e) {} }, { role, normal: mode === 'normal' });
        await ctx.route(/cdn\.jsdelivr\.net\/npm\/@supabase/, r => r.fulfill({ contentType: 'application/javascript', body: fake }));
        await ctx.route(/fonts\.googleapis|fonts\.gstatic|unpkg\.com|nominatim|photon|openstreetmap|\/api\//, r => r.abort());
        const p = await ctx.newPage(); const errs = [];
        p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => { errs.push('DIALOG'); d.dismiss(); });
        await p.goto(base + pg); await p.waitForTimeout(2500);
        for (const v of vues) { try { await p.evaluate(v); } catch (e) {} await p.waitForTimeout(600); }
        res[nom] = await p.evaluate(() => ({
          xss: window.__xss || 0,
          onerror: document.querySelectorAll('[onerror]').length,
          urlJs: [...document.querySelectorAll('img,iframe,a')].filter(e => /^javascript:/i.test(e.getAttribute('src') || e.getAttribute('href') || '')).length,
          imgData: [...document.querySelectorAll('img')].filter(i => (i.getAttribute('src') || '').startsWith('data:image/png')).length,
          boutons: document.querySelectorAll('button').length }));
        res[nom].errs = errs.length;
        await ctx.close();
      }
      const f = res.fix, r = res.ref;
      const ok = mode === 'xss' ? (f.xss === 0 && f.onerror === 0 && f.urlJs === 0)
                                : (f.imgData === r.imgData && f.boutons === r.boutons && f.errs <= r.errs);
      if (!ok) echec = true;
      console.log(`${ok ? 'OK  ' : 'ÉCHEC'} [${mode}] ${pg}  réf=${JSON.stringify(r)}  corrigé=${JSON.stringify(f)}`);
    }
  }
  await browser.close();
  process.exit(echec ? 1 : 0);
})();
