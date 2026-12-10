// export-tools.js — export Excel (.xlsx) ou PDF d'un tableau. Les librairies sont chargées au premier export.
(function(){
  const _cache = {};
  function charger(src){
    if(_cache[src]) return _cache[src];
    _cache[src] = new Promise((ok,ko)=>{
      const s=document.createElement('script'); s.src=src; s.onload=ok;
      s.onerror=()=>ko(new Error('Impossible de charger '+src)); document.head.appendChild(s);
    });
    return _cache[src];
  }
  const propre = v => String(v==null?'':v).replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu,'').replace(/\s+/g,' ').trim();

  // spec = { titre, colonnes:[...], lignes:[[...]], fichier:'nom_sans_extension' }
  async function exporterXLSX(spec){
    await charger('lib-xlsx.js');
    const aoa = [spec.colonnes.map(propre)].concat(spec.lignes.map(l=>l.map(propre)));
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws['!cols'] = spec.colonnes.map((c,i)=>({wch: Math.min(60, Math.max(10, ...aoa.map(r=>String(r[i]||'').length)))}));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, propre(spec.titre).substring(0,28)||'Export');
    XLSX.writeFile(wb, spec.fichier+'.xlsx');
  }
  async function exporterPDF(spec){
    await charger('lib-jspdf.js'); await charger('lib-autotable.js');
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({orientation: spec.colonnes.length>6 ? 'landscape' : 'portrait', unit:'mm', format:'a4'});
    doc.setFontSize(15); doc.text(propre(spec.titre), 14, 16);
    doc.setFontSize(9); doc.setTextColor(110);
    doc.text('AppSac — Service des Sanctions Administratives Communales, Tournai · Édité le '+new Date().toLocaleString('fr-FR'), 14, 22);
    doc.autoTable({
      startY: 27, head:[spec.colonnes.map(propre)], body: spec.lignes.map(l=>l.map(propre)),
      styles:{fontSize:8, cellPadding:1.8, overflow:'linebreak'}, headStyles:{fillColor:[25,36,56]},
      alternateRowStyles:{fillColor:[245,243,238]},
      didDrawPage:()=>{ const n=doc.internal.getNumberOfPages(); doc.setFontSize(8); doc.setTextColor(120);
        doc.text('Page '+doc.internal.getCurrentPageInfo().pageNumber, doc.internal.pageSize.getWidth()-24, doc.internal.pageSize.getHeight()-8); }
    });
    doc.save(spec.fichier+'.pdf');
  }
  window.exporterXLSX = exporterXLSX; window.exporterPDF = exporterPDF;

  // Petite fenêtre « Excel ou PDF ? »
  window.exportChoix = function(spec){
    if(!spec || !spec.lignes || !spec.lignes.length){ alert('Rien à exporter'); return; }
    let m = document.getElementById('exportChoixModal'); if(m) m.remove();
    m = document.createElement('div'); m.id='exportChoixModal';
    m.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(25,36,56,.6);display:flex;align-items:center;justify-content:center;padding:20px';
    const bt='flex:1;padding:16px 8px;border-radius:12px;border:none;font-weight:800;font-size:15px;cursor:pointer;color:#fff;font-family:inherit';
    m.innerHTML='<div style="background:#fff;border-radius:18px;padding:20px;width:100%;max-width:340px;font-family:inherit">'+
      '<div style="font-weight:800;font-size:16px;color:#192438;margin-bottom:4px">Exporter</div>'+
      '<div style="font-size:12px;color:#6b6b6b;margin-bottom:14px">'+propre(spec.titre)+' — '+spec.lignes.length+' ligne(s)</div>'+
      '<div style="display:flex;gap:10px"><button id="exX" style="'+bt+';background:#1D7A46">📊 Excel</button><button id="exP" style="'+bt+';background:#C0392B">📄 PDF</button></div>'+
      '<button id="exC" style="width:100%;margin-top:10px;padding:10px;border-radius:10px;border:1.5px solid #ddd;background:#fff;font-size:13px;font-weight:600;color:#777;cursor:pointer;font-family:inherit">Annuler</button></div>';
    document.body.appendChild(m);
    const fin=()=>m.remove();
    const run=async f=>{ try{ await f(spec); fin(); }catch(e){ console.error(e); alert('Export impossible : '+(e.message||e)); } };
    m.querySelector('#exX').onclick=()=>run(exporterXLSX);
    m.querySelector('#exP').onclick=()=>run(exporterPDF);
    m.querySelector('#exC').onclick=fin;
    m.onclick=e=>{ if(e.target===m) fin(); };
  };
})();
