/* 29.11 · 📈 HC HQ · GRAFİK EKRANI (HCT) — 1. aşama: izleme listesi · Binance + OKX arama · mum grafiği · SMA200 · HC Bant + ışık · MACD paneli · durum sütunu.
   Göstergeler açılır/kapanır (cx-hct-g). Ağır göstergeler (SAVAŞ · HC ALL · WAR FINAL · FR&FG · Kolay G/Ç · APZ · Ana hatlar) 2. aşamada Mac'ten gelir.
   Cloudflare KULLANMAZ: liste ve mumlar tarayıcıdan doğrudan Binance / OKX herkese açık API'sinden. Yatırım tavsiyesi değildir. */
(function () {
  if (window.HCT) return;
  const $ = (q, e) => (e || document).querySelector(q);
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const LS = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (_) { return null; } };
  const GOST = [
    ['mr', 'HC mum rengi', 'ana grafik', 1], ['sma', 'SMA 50 · 100 · 200', 'ana grafik', 1], ['bant', 'HC Bant + ışık', 'ana grafik', 1], ['macd', 'MACD', 'alt panel', 1],
    ['ana', 'Ana hatlar', 'ana grafik', 1], ['savas', 'God Mode SAVAŞ', 'ana grafik', 1], ['war', 'HC WAR FINAL', 'işaret', 1], ['all', 'HC ALL', 'işaret + tablo', 1],
    ['fg', 'HC FR & FG', 'alt panel', 1], ['kolay', 'Kolay G/Ç', 'alt panel', 1], ['apz', 'God Mode APZ', 'alt panel', 1], ['oi', 'Açık pozisyon (vadeli · son 30 gün)', 'alt panel', 1]];
  const G = Object.assign({ mr: true, sma: true, bant: true, macd: true, ana: true, savas: true, war: true, all: true, fg: true, kolay: true, apz: true, oi: false }, LS('cx-hct-g2') || {});   /* 03.12 · açık pozisyon paneli başta KAPALI */   /* 29.11 · başlangıçta HEPSİ açık (eski seçimler sıfırlandı) */
  let ALLT = false, GAC = false;   /* GAC: telefonda alt göstergeler açık mı (sayfa yenilenene kadar korunur) */   /* HC ALL tablosu başlangıçta KAPALI (Türker) */
  let S = { sym: LS('cx-hct-s') || ((window.__YZ && [...window.__YZ][0]) || 'BTCUSDT'), tf: LS('cx-hct-tf') || '1d', menu: false, ara: false, q: '', liste: null, tic: {}, ch: null, kur: false };
  const st = document.createElement('style'); st.id = 'hct-css'; st.textContent = `
#grafikK{padding:0;overflow:visible}#grafikK .hct{display:flex;flex-direction:column;min-height:72vh}
#grafikK .hct-ust{display:grid;grid-template-columns:minmax(0,1fr);gap:8px;padding:10px 12px;border-bottom:1px solid var(--line)}
#grafikK .hct-ust .hct-ara{max-width:none;flex:none}
#grafikK .hct-cs{display:grid;grid-template-columns:38px minmax(0,1fr) auto auto 40px;align-items:center;gap:10px;min-height:44px}
#grafikK .hct-cs .hct-st{min-width:38px;height:38px;font-size:16px;padding:0}#grafikK .hct-ad{min-width:0}#grafikK .hct-ad b{display:block;font:700 18px var(--mono,ui-monospace,monospace);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#grafikK .hct-ad small{font-size:11px;color:var(--ink3,#888)}
#grafikK .hct-fy{text-align:right;min-width:96px;display:flex;flex-direction:column;align-items:flex-end}#grafikK .hct-fy .hct-f{font:700 17px var(--mono,ui-monospace,monospace)}#grafikK .hct-fy .hct-d{font:600 12.5px var(--mono,ui-monospace,monospace)}
#grafikK .hct-oz{display:grid;grid-template-columns:46px minmax(0,1fr);gap:6px 12px;align-items:center;border:1px solid var(--line);border-radius:12px;padding:8px 10px;margin:0}
#grafikK .hct-oz:empty{display:none}#grafikK .hct-ust>.gpo,#grafikK .hct-ust>.cpd{grid-column:1/-1;margin:0}#grafikK .hct-oz .gpd{grid-row:span 2;background:none;border:0;padding:0;cursor:pointer}#grafikK .hct-oz .cpb{display:block;width:100%}
#grafikK .oz-du{cursor:default}#grafikK .oz-du .u{display:flex;justify-content:space-between;font-size:10px;color:var(--ink3,#888);margin-bottom:3px}#grafikK .oz-du .t{position:relative;height:7px;border-radius:4px;background:linear-gradient(90deg,#c4434d,#d9a43a 35%,#8c94a0 50%,#6fbf73 65%,#1fa37a)}#grafikK .oz-du .t i{position:absolute;top:-4px;width:4px;height:15px;margin-left:-2px;border-radius:2px;background:var(--ink)}#grafikK .oz-du .t em{position:absolute;top:8px;margin-left:-4px;font:normal 9px system-ui;color:var(--ink3,#888)}
#grafikK .oz-bt{grid-column:1/-1;display:flex;align-items:center;gap:12px;font-size:12px;border-top:1px solid var(--line);padding-top:6px;margin-top:2px}#grafikK .oz-bt span{color:var(--ink3,#888)}
#grafikK .hct-tbr{display:grid;grid-template-columns:auto repeat(3,minmax(0,1fr)) 40px 40px;gap:6px;align-items:center}
#grafikK .hct-is{display:flex;gap:5px;padding:4px 6px;border:1px solid var(--line2);border-radius:9px;background:transparent;cursor:pointer}#grafikK .hct-is[hidden]{display:none}#grafikK .hct-is span{display:flex;flex-direction:column;align-items:center;line-height:1.05}#grafikK .hct-is b{font-size:13px}#grafikK .hct-is small{font:600 8.5px var(--mono,ui-monospace,monospace);color:var(--ink3,#888)}
#grafikK .hct-isp{grid-column:1/-1;border:1px solid var(--line2);border-radius:10px;padding:6px 10px;font-size:12.5px}#grafikK .hct-isp[hidden]{display:none}#grafikK .hct-isp div{display:flex;gap:8px;align-items:center;padding:5px 0;border-top:1px solid var(--line)}#grafikK .hct-isp div:first-of-type{border-top:0}#grafikK .hct-isp span{flex:1}#grafikK .hct-isp em{font-style:normal;font-size:11px;color:var(--ink3,#888)}
#grafikK .hct-ab{width:40px;height:38px;padding:0;font-size:16px}#grafikK .hct-bl{display:flex;align-items:center;gap:7px;white-space:nowrap}#grafikK .hct-bl span{display:flex;flex-direction:column;align-items:center;line-height:1.05}#grafikK .hct-bl b{font-size:14px}#grafikK .hct-bl small{font:600 10px var(--mono,ui-monospace,monospace);color:var(--ink3,#888)}#grafikK #hctMB{font-size:15px;padding:0}
@media(max-width:999px){#grafikK .hct-ust .hct-ara{display:none}#grafikK .hct-ust.ara-ac .hct-ara{display:flex}#grafikK .hct-ust.fv-ac .hct-ara{display:block;height:0;border:0;padding:0;margin:0}#grafikK .hct-ust.fv-ac .hct-ara>span,#grafikK .hct-ust.fv-ac #hctQ{display:none}#grafikK .hct-ust{gap:7px;padding:8px 10px}#grafikK .hct-tbr .hct-b{min-height:34px}#grafikK .hct-oz{padding:6px 9px}}
#grafikK .oz-pu .u{display:flex;justify-content:space-between;font-size:10px;color:var(--ink3,#888);margin-bottom:3px}#grafikK .oz-pu .t{position:relative;height:7px;border-radius:4px;background:linear-gradient(90deg,#c4434d,#8c94a0 50%,#1fa37a)}#grafikK .oz-pu .t i{position:absolute;top:-4px;width:4px;height:15px;margin-left:-2px;border-radius:2px;background:var(--ink)}#grafikK .hct-tbr .hct-b{min-width:0;padding-left:2px;padding-right:2px;white-space:nowrap}
#grafikK .hct-ust>*{min-width:0}#grafikK .hct-ust .hct-ara{width:100%;box-sizing:border-box}
@media(min-width:1000px){#grafikK .hct-ab{display:none}#grafikK .hct-cs{grid-template-columns:38px minmax(0,1fr) auto auto}#grafikK .hct-ust{grid-template-columns:minmax(220px,320px) minmax(0,1fr) auto;align-items:center}#grafikK .hct-oz{grid-column:1/-1;grid-row:2;grid-template-columns:46px minmax(0,1fr) minmax(0,1fr)}#grafikK .hct-tbr{grid-column:3;grid-row:1}#grafikK .hct-oz .gpd{grid-row:auto}#grafikK .oz-bt{grid-column:auto;border:0;padding:0;margin:0}#grafikK .hct-tbr{grid-template-columns:auto repeat(3,48px) 42px 42px}}
#grafikK .hct-ara{display:flex;align-items:center;gap:6px;border:1px solid var(--line2);border-radius:9px;padding:0 10px;min-height:36px;flex:1 1 200px;max-width:320px;position:relative}
#grafikK .hct-ara input{background:transparent;border:0;outline:0;color:var(--ink);font:600 15px var(--mono,ui-monospace,monospace);width:100%}
#grafikK .hct-f{font:700 17px var(--mono,ui-monospace,monospace)}#grafikK .hct-d{font:600 13px var(--mono,ui-monospace,monospace)}
#grafikK .hct-b{border:1px solid var(--line2);background:transparent;color:var(--ink2);border-radius:8px;padding:6px 11px;font-weight:700;font-size:12.5px;min-height:34px;cursor:pointer}
#grafikK .hct-b.on{background:var(--ink);color:var(--bg);border-color:var(--ink)}
#grafikK .hct-g{display:flex;flex-wrap:wrap;flex:1;min-height:0}
#grafikK .hct-iz{flex:1 1 190px;max-width:100%;box-sizing:border-box;border-right:1px solid var(--line);padding:8px 6px;max-height:82vh;overflow:auto}
#grafikK .hct-iz h4,#grafikK .hct-yan h4{margin:2px 6px 8px;font:700 11px inherit;letter-spacing:.1em;color:var(--ink3,#888)}
#grafikK .hct-z{display:grid;grid-template-columns:1.3fr 1fr .6fr;gap:4px;align-items:center;width:100%;padding:8px;border-radius:8px;border:1px solid transparent;background:transparent;color:var(--ink);cursor:pointer;text-align:left;min-height:42px;font:600 12.5px var(--mono,ui-monospace,monospace)}
#grafikK .hct-z.sec{border-color:var(--line2);background:rgba(127,127,127,.08)}#grafikK .hct-z i{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:6px;vertical-align:1px}
#grafikK .hct-z span:nth-child(n+2){text-align:right}
#grafikK .hct-orta{flex:999 1 560px;min-width:0;position:relative;display:flex;flex-direction:column}
#grafikK .hct-cizim{position:relative;flex:1;height:var(--hct-h,620px);min-height:520px}
#grafikK .hct-lej{position:absolute;left:10px;right:90px;top:6px;z-index:3;display:flex;overflow:hidden;white-space:nowrap;gap:12px;flex-wrap:nowrap;font:600 11px var(--mono,ui-monospace,monospace);color:var(--ink3,#888);pointer-events:none}
#grafikK .hct-yan{flex:1 1 260px;max-width:100%;box-sizing:border-box;border-left:1px solid var(--line);padding:10px;display:flex;flex-direction:column;gap:10px}
#grafikK .hct-k{border:1px solid var(--line);border-radius:12px;padding:10px}
#grafikK .hct-k small{color:var(--ink3,#888)}
#grafikK .hct-pop{position:absolute;z-index:20;background:var(--card,#111);border:1px solid var(--line2);border-radius:12px;box-shadow:0 18px 40px rgba(0,0,0,.45);overflow:auto}
#grafikK .hct-pop.ara{left:0;top:40px;width:min(420px,92vw);max-height:60vh}#grafikK .hct-pop.men{right:10px;top:50px;width:290px;padding:10px}
#grafikK .hct-r{display:flex;align-items:center;gap:8px;width:100%;padding:9px 12px;border:0;border-bottom:1px solid var(--line);background:transparent;color:var(--ink);cursor:pointer;text-align:left;min-height:44px}
#grafikK .hct-r b{font:600 13px var(--mono,ui-monospace,monospace);min-width:90px}#grafikK .hct-r em{font:700 10px inherit;font-style:normal;border:1px solid var(--line2);border-radius:4px;padding:1px 5px;color:var(--ink2)}
#grafikK .hct-m label{display:flex;gap:10px;align-items:center;padding:7px 2px;border-bottom:1px solid var(--line);font-size:13px}#grafikK .hct-m label.yok{opacity:.45}
#grafikK .hct-m input{width:16px;height:16px}
#grafikK .hct-fit{position:absolute;right:86px;z-index:4;width:34px;height:34px;border-radius:50%;border:1px solid rgba(127,127,127,.2);background:rgba(20,22,27,.75);color:#a7adb8;font-size:15px;cursor:pointer;opacity:.85}#grafikK .hct-fit:hover{opacity:1}#grafikK .hct-dm{display:grid;grid-template-columns:auto 1fr auto;gap:2px 8px;align-items:center;font-size:12px;padding:6px 4px;border-top:1px solid var(--line)}#grafikK .hct-dm .l{color:#3fbf95;font:700 11px ui-monospace,Menlo,monospace}#grafikK .hct-dm .s{color:#d9666e;font:700 11px ui-monospace,Menlo,monospace}#grafikK .hct-dm .m{grid-column:1/3;color:var(--ink3,#888);font:500 11px ui-monospace,Menlo,monospace}#grafikK .hct-dm b{grid-row:1/3;grid-column:3;font:700 12.5px ui-monospace,Menlo,monospace}#grafikK .hct-zs{position:absolute;left:0;z-index:5;height:30px;display:flex;align-items:center;justify-content:space-between;padding:0 10px;background:rgba(20,23,28,.94);border-top:1px solid rgba(160,170,190,.22);border-bottom:1px solid rgba(160,170,190,.12);font:500 10.5px ui-monospace,Menlo,monospace;color:#a7adb8;cursor:ew-resize;touch-action:none;user-select:none;-webkit-user-select:none}#grafikK .hct-zs .t{display:flex;align-items:center;gap:6px;color:#e6e9ef}#grafikK .hct-zs .t i{font-style:normal;opacity:.6}#grafikK .hct-zs .t b{width:30px;height:4px;border-radius:2px;background:#8c94a0}#grafikK .hct-zs .rf{flex:none;width:26px;height:22px;margin-right:8px;border-radius:7px;border:1px solid rgba(160,170,190,.4);background:rgba(255,255,255,.04);color:#e6e9ef;font-size:13px;line-height:1;cursor:pointer;padding:0}#grafikK .hct-zs .a{flex:1}#grafikK .hct-zs.ilk{background:rgba(63,191,149,.25)}#grafikK .hct-zs.on{background:rgba(30,40,36,.96);border-top-color:#3fbf95}#grafikK .hct-zs.on .t b{background:#3fbf95}#grafikK .hct-ko{position:absolute;right:0;top:0;z-index:4;touch-action:pan-y;background:transparent}#grafikK .hct-ko2{position:absolute;right:0;z-index:4;touch-action:pan-y;background:transparent}@media(max-width:700px){#grafikK .hct-kz{background:#3fbf95!important;color:#04110c!important;font-size:9px!important;min-width:0!important;padding:1px 2px!important;border-radius:0 0 4px 4px!important;font-weight:700!important;text-align:center}}#grafikK .hct-ip{position:absolute;left:50%;transform:translateX(-50%);z-index:5;cursor:pointer;padding:4px 12px;border-radius:12px;background:rgba(20,22,27,.85);color:#c9ced8;font:500 11.5px -apple-system,system-ui,sans-serif;white-space:nowrap}#grafikK .hct-ga{position:absolute;left:50%;transform:translateX(-50%);z-index:5;height:30px;padding:0 16px;border-radius:15px;border:1px solid rgba(160,170,190,.4);background:rgba(20,22,27,.92);color:#e6e9ef;font:600 12.5px -apple-system,system-ui,sans-serif;white-space:nowrap}#grafikK .hct-kl{position:absolute;right:10px;top:34px;z-index:5;width:34px;height:30px;border-radius:9px;border:1px solid rgba(160,170,190,.45);background:rgba(20,22,27,.92);font-size:14px;line-height:1}#grafikK .hct-kl.acik{border-color:#3fbf95;background:#123326}#grafikK .hct-mr{position:absolute;left:10px;top:44px;z-index:4;pointer-events:none;max-width:calc(100% - 110px);display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;padding:6px 10px;border-radius:10px;background:rgba(14,16,20,.88);border:1px solid rgba(127,127,127,.2);font:500 11.5px/1.35 -apple-system,system-ui,sans-serif;color:#c9ced8}#grafikK .hct-mr i{width:10px;height:10px;border-radius:3px;flex:none}#grafikK .hct-mr b{color:#eef0f4;font-weight:600}#grafikK .hct-mr small{color:#7c8390}#grafikK .hct-kp{position:absolute;z-index:3;pointer-events:none;display:flex;align-items:center;gap:5px;height:18px;padding:0 8px 0 6px;border-radius:9px;font:500 10.5px/1 -apple-system,system-ui,sans-serif;color:#e6e9ef;white-space:nowrap;border:1px solid;box-sizing:border-box}#grafikK .hct-kp b{width:6px;height:6px;border-radius:2px;flex:none}
/* 30.11 · Türker: gündüz modunda grafikteki beyaz yazılar kayboluyordu → koyu yazı, açık zemin */
html[data-theme=light] #grafikK .hct-kp{color:#14161b}html[data-theme=light] #grafikK .hct-kp.kanit{color:#141008}html[data-theme=light] #grafikK .hct-kp.kanit.zayif{color:#3a2c05}html[data-theme=light] #grafikK .hct-kp.demo{color:#fff}
html[data-theme=light] #grafikK .hct-kp.kapi{color:#2a2f38;background:rgba(140,148,160,.22)}
html[data-theme=light] #grafikK .hct-pl{color:#2a2f38;background:rgba(255,255,255,.88);border-color:rgba(0,0,0,.12)}
html[data-theme=light] #grafikK .hct-mr{color:#2a2f38;background:rgba(255,255,255,.94);border-color:rgba(0,0,0,.12)}html[data-theme=light] #grafikK .hct-mr b{color:#111}
html[data-theme=light] #grafikK .hct-zs .t{color:#14161b}html[data-theme=light] #grafikK .hct-kz{color:#14161b;background:#e4e7ec}
html[data-theme=light] #grafikK .hct-fit,html[data-theme=light] #grafikK .hct-ip,html[data-theme=light] #grafikK .hct-ga{color:#2a2f38;background:rgba(255,255,255,.9)}#grafikK .hct-kp.fr{background:rgba(226,184,74,.16);border-color:rgba(226,184,74,.75)}#grafikK .hct-kp.fr b{background:#e2b84a}#grafikK .hct-kp.war{background:rgba(90,169,255,.16);border-color:rgba(90,169,255,.75)}#grafikK .hct-kp.war b{background:#5aa9ff}#grafikK .hct-kp.all{background:rgba(180,140,255,.16);border-color:rgba(180,140,255,.75)}#grafikK .hct-kp.all b{background:#b48cff}#grafikK .hct-kp.kanit{background:#e2b84a;border-color:#e2b84a;color:#141008;font-weight:700;height:20px}#grafikK .hct-kp.kanit b{display:none}#grafikK .hct-kp.kanit.zayif{background:rgba(226,184,74,.25);color:#e6e9ef}#grafikK .hct-kp.demo{background:#6f5cff;border-color:#9b8cff;color:#fff;font-weight:600}#grafikK .hct-kp.demo b{display:none}#grafikK .hct-kp.kapi{background:rgba(140,148,160,.18);border-color:rgba(160,170,190,.6);color:#d6dae2;letter-spacing:.04em;font-size:10px}#grafikK .hct-kp.kapi b{background:#8c94a0}#grafikK .hct-kp.l{box-shadow:inset 0 -2px 0 rgba(63,191,149,.9)}#grafikK .hct-kp.s{box-shadow:inset 0 2px 0 rgba(217,102,110,.9)}#grafikK .hct-tbo{display:flex;gap:6px;align-items:center;font:600 12px ui-monospace,Menlo,monospace;margin:6px 0 4px}#grafikK .hct-tbo span{color:#555}#grafikK .hct-tb details{border-top:1px solid var(--line)}#grafikK .hct-tb summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:8px;padding:8px 2px;font-size:12.5px;font-weight:600}#grafikK .hct-tb summary::-webkit-details-marker{display:none}#grafikK .hct-tb summary i{width:7px;height:7px;border-radius:50%;flex:none}#grafikK .hct-tb summary span{flex:1}#grafikK .hct-tb summary em{font:600 10.5px ui-monospace,Menlo,monospace;font-style:normal}#grafikK .hct-tb summary::after{content:'▾';color:#7c8390;font-size:11px}#grafikK .hct-tb details[open] summary::after{content:'▴'}#grafikK .hct-tbl{display:grid;gap:1px;padding:0 0 8px}#grafikK .hct-tbl div{display:flex;justify-content:space-between;gap:10px;font-size:12px;padding:4px 6px;border-radius:6px;background:rgba(127,127,127,.05)}#grafikK .hct-tbl span{color:var(--ink3,#888)}#grafikK .hct-tbl b{font:600 12px ui-monospace,Menlo,monospace;text-align:right}#grafikK .hct-pl{position:absolute;left:8px;z-index:3;pointer-events:none;display:flex;align-items:center;gap:6px;font:500 10.5px/1 ui-monospace,Menlo,monospace;letter-spacing:.04em;color:#a7adb8;background:rgba(20,22,27,.72);border:1px solid rgba(127,127,127,.14);border-radius:999px;padding:3px 8px 3px 7px}#grafikK .hct-pl b{width:6px;height:6px;border-radius:50%;background:#7c8390}#grafikK .hct-pl.up b{background:#3fbf95}#grafikK .hct-pl.dn b{background:#d9666e}#grafikK .hct-pl em{font-style:normal;font-size:9.5px;padding:1px 5px;border-radius:999px;background:rgba(127,127,127,.12)}#grafikK .hct-pl.up em{color:#3fbf95;background:rgba(63,191,149,.12)}#grafikK .hct-pl.dn em{color:#d9666e;background:rgba(217,102,110,.12)}#grafikK .hct-pl.ince{padding:0 6px;font-size:9px;background:transparent;border:0}#grafikK .hct-pl.ince b{display:none}#grafikK .hct-kz{position:absolute;right:0;z-index:4;pointer-events:none;font:600 11px/1.3 ui-monospace,Menlo,monospace;color:#d6dae2;background:#2a2f38;padding:2px 6px;border-radius:0 0 5px 5px;min-width:64px;letter-spacing:.03em;text-align:center}#grafikK .hct-kz{position:absolute;right:0;z-index:4;pointer-events:none;font:600 11px/1.3 ui-monospace,Menlo,monospace;color:#d6dae2;background:#2a2f38;padding:2px 6px;border-radius:0 0 5px 5px;min-width:64px;letter-spacing:.03em;text-align:center}
#grafikK .hct-bos{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:var(--ink3,#888);font-size:13px}
@media(max-width:700px){#grafikK .hct-iz{max-height:none;display:flex;gap:6px;overflow-x:auto;padding:5px 8px!important;border-right:0;border-bottom:1px solid var(--line)}#grafikK .hct-iz h4,#grafikK .hct-iz .hct-not{display:none}#grafikK .hct-z{flex:0 0 auto;width:auto;grid-template-columns:auto auto}#grafikK .hct-z span:nth-child(3){display:none}#grafikK .hct-cizim{min-height:440px}#grafikK .hct-yan{border-left:0}}`;
  st.textContent += `#grafikK .hct-fy .hct-f{font:600 22px var(--mono,ui-monospace,monospace);letter-spacing:-.3px;white-space:nowrap}#grafikK .hct-sb{font-size:.62em;color:var(--ink3,#888);margin-right:1px}#grafikK .hct-pr{font:600 9px var(--mono,ui-monospace,monospace);color:var(--ink3,#888);margin-left:4px;vertical-align:middle}
#grafikK .hct-fy .hct-d{display:inline-block;margin-top:3px;border-radius:999px;padding:1px 8px;font:600 12px var(--mono,ui-monospace,monospace)}#grafikK .hct-d.u{background:rgba(63,191,149,.16);color:var(--up,#18c08a)}#grafikK .hct-d.n{background:rgba(240,97,109,.16);color:var(--down,#e2524a)}
#grafikK #hctBo{display:none!important}#grafikK #hctMB,#grafikK .hct-tbr #hctMB{font:600 11px system-ui!important;letter-spacing:0;white-space:nowrap;padding:4px 8px!important}
@media(max-width:999px){#grafikK .hct-fy .hct-f{font-size:20px}}

/* 30.11 · Türker: telefonda grafik yukarı — 3 ince satır (coin ‹ › · durum: etiket + 5 ışık + 30g + Durum ▾ · bant + zaman + Göstergeler) */
#grafikK .hct-xx{width:30px;height:30px;padding:0;font-size:14px}#grafikK .hct-xx[hidden]{display:none}#grafikK .hct-cs:has(.hct-xx:not([hidden])){grid-template-columns:30px 32px minmax(0,1fr) auto 30px 34px 30px}
#grafikK .hct-nv{width:30px;height:30px;padding:0;font-size:17px;line-height:1}#grafikK .hct-nv[hidden]{display:inline-block;visibility:hidden}
#grafikK .hct-fv{display:none;color:#e2b84a!important;border-color:#e2b84a!important;font-weight:700;white-space:nowrap}#grafikK .hct-dr{display:flex;align-items:center;gap:8px;min-width:0}#grafikK .hct-dr #hctEt{margin:0;flex:0 1 auto;min-width:0}#grafikK .hct-dr #hctEt{flex:1 1 auto}#grafikK .hct-dr .het{width:100%;padding:5px 10px;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#grafikK .hct-dr .hct-is{margin-left:auto;border:1px solid var(--line2);border-radius:10px;padding:3px 7px;flex:0 0 auto}
#grafikK .hct-dr #hctEt .het-p{position:absolute;left:10px;right:10px;z-index:7;background:var(--panel2,#11161d);box-shadow:0 10px 30px rgba(0,0,0,.35)}
#grafikK .hct-dr .hct-is{margin:0}#grafikK .hct-gpn{margin-left:auto;display:inline-flex;flex-direction:column;align-items:center;line-height:1}#grafikK .hct-gpn b{font:700 14px var(--mono,ui-monospace,monospace)}#grafikK .hct-gpn small{font:600 8px var(--mono,ui-monospace,monospace);color:var(--ink3,#888)}
#grafikK .hct-db{padding:5px 9px;font-size:12px;white-space:nowrap}#grafikK .hct-ust{position:relative}
@media(max-width:999px){#grafikK .hct-ust{gap:6px;padding:6px 10px}#grafikK .hct-cs{grid-template-columns:30px 32px minmax(0,1fr) auto 30px 34px 40px;gap:5px;min-height:36px}#grafikK .hct-fv{display:inline-flex!important;width:40px;height:32px;padding:0;font-size:12px;align-items:center;justify-content:center}#grafikK .hct-cs .hct-st{min-width:32px;height:32px;font-size:15px}
  #grafikK .hct-ad b{font-size:17px}#grafikK .hct-ab{width:34px;height:32px;font-size:14px}
  #grafikK .hct-tbr{display:flex!important;gap:6px}#grafikK .hct-tbr .hct-b{min-height:30px!important;padding:4px 9px}#grafikK .hct-tbr [data-tf="4h"]{margin-left:auto}
  #grafikK .hct-iz{display:none!important}}
@media(min-width:1000px){#grafikK .hct-cs{grid-template-columns:30px 38px minmax(0,1fr) auto 30px}#grafikK .hct-db{display:none}#grafikK .hct-gpn{display:none}}
`;
  document.head.appendChild(st);
  { const e2 = document.createElement('style'); e2.textContent = `#hctEt{margin:8px 0 2px}#hctEt:empty{display:none}.het{display:block;width:100%;border-radius:999px;padding:7px 12px;font:700 12.5px system-ui;letter-spacing:.2px;text-align:center;border:1px solid;cursor:pointer}
.het.g{background:#123d2c;color:#5fe0a8;border-color:#3fbf95}.het.gy{background:#26351a;color:#b9e07a;border-color:#8fbf4a}.het.r{background:#3d1519;color:#ff8a93;border-color:#f0616d}.het.y{background:#3a2f12;color:#f5c35b;border-color:#d9a43a;opacity:.85}.het.o{background:#3d2512;color:#ffa860;border-color:#e07b2e;opacity:.85}.het.b{background:#142738;color:#7cc0ff;border-color:#3d8bd9;opacity:.85}.het.gr{background:#1b1f26;color:#9aa4b0;border-color:#3a414b;opacity:.85}
html[data-theme=light] .het.g{background:#dff5ea;color:#0f6b47}html[data-theme=light] .het.gy{background:#eaf5d8;color:#4b6b12}html[data-theme=light] .het.r{background:#fde3e5;color:#9b1c26}html[data-theme=light] .het.y{background:#fbf0d3;color:#7a5a08}html[data-theme=light] .het.o{background:#fde9d9;color:#8a4210}html[data-theme=light] .het.b{background:#e0eefb;color:#174f86}html[data-theme=light] .het.gr{background:#eef0f3;color:#4d5562}
.het-p{border:1px solid var(--line2);border-radius:10px;padding:8px 10px;margin-top:6px;font-size:13px;line-height:1.5}.het-p small{display:block;color:var(--ink3,#888);margin-top:4px}.het-p .et-pl{display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:8px;font-size:12.5px}.het-p .et-pl i{font-style:normal;color:var(--ink3,#888)}.het-p .et-q{font-size:12.5px;margin-top:4px}.het-p .et-q.warn{color:#e0a23a}.het-p .et-q.up{color:#3fbf95}.het-p .et-k{font-size:12px;margin-top:8px}`; document.head.appendChild(e2);
    document.addEventListener('click', e => { const b = e.target.closest('#hctEt .het'); if (!b) return; const p = b.nextElementSibling; if (p) p.hidden = !p.hidden; }); }

  const D = () => window.CXD || {};
  let UDJ = null, UDY = null, UDGV = null;   /* 30.11 · USDT.D: seri + göstergeler (usdtd.json) */
  const tarandi = s => !!((D().sp || {})[s]);
  const yildiz = () => { try { return [...(window.__YZ || [])]; } catch (_) { return []; } };
  const GVG = {}, GVK = {};   /* 30.11 · 🌙 gece deposu: gv/<kova>.json (Mac her gece bütün coinlerin 1D göstergeleri) */
  const gvAl = s => (s === 'USDT.D' ? (UDGV || (udYukle(), null)) : null) || ((D().gv || {})[s]) || ((((window.SNL && SNL.veri && SNL.veri()) || {}).gv) || {})[s] || GVG[s];
  function gvgYukle(s) { const b = [...s].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 16; if (GVK[b]) return GVK[b];
    GVK[b] = (async () => { try { const r = await fetch('gv/' + b + '.json?g=' + new Date().toISOString().slice(0, 13), { cache: 'no-store' }); if (!r.ok) return 0;
      const P = await r.json(); let J = P; if (P.c) { if (typeof CX === 'undefined') return 0; const a = CX.oku(); if (!a) return 0; J = await CX.coz(P, a); }
      Object.entries((J && J.d) || {}).forEach(([k, v]) => { if (!GVG[k]) GVG[k] = v; }); return 1; } catch (_) { GVK[b] = null; return 0; } })();
    return GVK[b]; }   /* 29.11 · gösterge dizileri: HQ verisi ya da (daha sık) sanal paket */
  const puan = s => { const x = ((D().cp || {}).L || {})[s]; return x ? x[0] : null; };
  const isik = s => { const b = ((D().sp || {})[s] || {}).b || []; return { d: b[3], h: b[5], w: b[6] }; };
  const renk = v => v === 1 ? 'var(--up,#18c08a)' : v === -1 ? 'var(--down,#e2524a)' : 'var(--line2,#555)';
  const px = v => v == null || !isFinite(v) ? '—' : v >= 100 ? v.toLocaleString('tr-TR', { maximumFractionDigits: 2 }) : v >= 1 ? v.toLocaleString('tr-TR', { maximumFractionDigits: 4 }) : v.toLocaleString('tr-TR', { maximumSignificantDigits: 4 });
  const yz = v => v == null || !isFinite(v) ? '' : (v >= 0 ? '+' : '−') + '%' + Math.abs(v).toLocaleString('tr-TR', { maximumFractionDigits: 1 });

  async function getJ(u, ms) { const ac = new AbortController(), z = setTimeout(() => ac.abort(), ms || 8000); try { const r = await fetch(u, { signal: ac.signal, cache: 'no-store' }); clearTimeout(z); return r.ok ? await r.json() : null; } catch (_) { clearTimeout(z); return null; } }
  /* Binance (spot + vadeli) + OKX (spot + swap) USDT çiftleri → {s, b:[borsalar], f, d} · 10 dk önbellek */
  async function listeYukle() {
    if (S.liste && Date.now() - S.listeT < 600e3) return S.liste;
    if (window.PZK) { const X = D(), ad = PZAD(); S.liste = Object.entries(X.mum || {}).map(([s, L]) => { const a = L[L.length - 1], b = L[L.length - 2]; return { s, b: [ad], f: a ? a[4] : null, d: a && b ? (a[4] / b[4] - 1) * 100 : null }; }).sort((a, b) => a.s.localeCompare(b.s)); S.listeT = Date.now(); S.liste.forEach(x => { S.tic[x.s] = x; }); return S.liste; }
    const M = {};
    const ek = (s, b, f, d) => { if (!/^[A-Z0-9]{1,20}USDT$/.test(s) || /(UP|DOWN|BULL|BEAR)USDT$/.test(s)) return; const x = M[s] || (M[s] = { s, b: [], f: null, d: null }); if (!x.b.includes(b)) x.b.push(b); if (x.f == null && isFinite(f)) { x.f = f; x.d = d; } };
    const [bf, bs, os, ow] = await Promise.all([getJ('https://fapi.binance.com/fapi/v1/ticker/24hr'), getJ('https://api.binance.com/api/v3/ticker/24hr?type=MINI'), getJ('https://www.okx.com/api/v5/market/tickers?instType=SPOT'), getJ('https://www.okx.com/api/v5/market/tickers?instType=SWAP')]);
    (bf || []).forEach(t => ek(t.symbol, 'BİNANCE', +t.lastPrice, +t.priceChangePercent));
    (bs || []).forEach(t => ek(t.symbol, 'BİNANCE', +t.lastPrice, (+t.lastPrice / +t.openPrice - 1) * 100));
    [os, ow].forEach(j => ((j || {}).data || []).forEach(t => { const m = /^([A-Z0-9]+)-USDT(-SWAP)?$/.exec(t.instId || ''); if (m) ek(m[1] + 'USDT', 'OKX', +t.last, (+t.last / +t.sodUtc0 - 1) * 100); }));
    { const U = udSeri(); if (U.length > 2) M['USDT.D'] = { s: 'USDT.D', b: ['CMC'], f: U[U.length - 1][1], d: (U[U.length - 1][1] / U[U.length - 2][1] - 1) * 100 }; }   /* 30.11 · USDT.D */
    S.liste = Object.values(M).sort((a, b) => (tarandi(b.s) - tarandi(a.s)) || a.s.localeCompare(b.s)); S.listeT = Date.now();
    S.liste.forEach(x => { S.tic[x.s] = x; });
    return S.liste;
  }
  /* 30.11 · USDT.D: Mac'ten günlük seri (CMC: USDT piyasa değeri ÷ toplam) → mum (açılış = önceki kapanış) · haftalık birleştirme · 4H yok */

  function udSeri() { if (UDJ) return UDJ; udYukle(); const L = D().usdtd; return Array.isArray(L) && L.length > 30 ? L : []; }
  function udYukle() { if (UDY) return UDY; UDY = getJ('usdtd.json?s=' + new Date().toISOString().slice(0, 13), 8000).then(j => { if (j && Array.isArray(j.L) && j.L.length > 30) { UDJ = j.L; UDGV = j.gv || null; S.liste = null; if (S.ara) araCiz(); if (S.sym === 'USDT.D') ciz(false); } else UDY = null; }).catch(() => { UDY = null; }); return UDY; }   /* 30.11 · ayrı açık dosya (HQ verisini beklemez) */
  function udMum(tf) { const L = udSeri(); if (L.length < 30) return null; let k = L.map((r, i) => { const o = i ? L[i - 1][1] : r[1]; return { time: r[0], open: o, high: Math.max(o, r[1]), low: Math.min(o, r[1]), close: r[1] }; });
    if (tf === '1w') { const W = {}; k.forEach(q => { const w = q.time - ((new Date(q.time * 1000).getUTCDay() + 6) % 7) * 86400; const x = W[w]; if (!x) W[w] = { time: w, open: q.open, high: q.high, low: q.low, close: q.close }; else { x.high = Math.max(x.high, q.high); x.low = Math.min(x.low, q.low); x.close = q.close; } }); k = Object.values(W).sort((a, b) => a.time - b.time); }
    return { k, kay: 'CMC · günlük' + (tf === '4h' ? ' (4H verisi yok)' : '') }; }
  /* 30.11 · hızlı açılış: son mumlar bellekte (2 dk) + son coinin günlük mumları cihazda → grafik beklemeden çizilir, sonra tazelenir */
  const MC = {};
  function mcAl(sym, tf) { const x = MC[sym + '|' + tf]; if (x) return x; if (tf === '1d') { try { const o = JSON.parse(localStorage.getItem('cx-hct-mc') || 'null'); if (o && o.s === sym && Date.now() - o.t < 6 * 3600e3) return { r: o.r, t: o.t }; } catch (_) { } } return null; }
  function mcKoy(sym, tf, r) { MC[sym + '|' + tf] = { r, t: Date.now() }; if (tf === '1d') { try { localStorage.setItem('cx-hct-mc', JSON.stringify({ s: sym, t: Date.now(), r: { k: r.k.slice(-300), kay: r.kay } })); } catch (_) { } } }
  async function mumH(sym, tf, taze) { if (!taze) { const c_ = mcAl(sym, tf); if (c_ && Date.now() - c_.t < 120e3) return c_.r; } const r = await mum(sym, tf, taze); if (r) mcKoy(sym, tf, r); return r; }
  /* mumlar: Binance (spot → vadeli) olmazsa OKX */
  const PZAD = () => ({ bist: 'BIST', nasdaq: 'NASDAQ', emtia: 'Emtia' })[(document.documentElement.dataset.pz || '').toLowerCase()] || 'Borsa';
  function pzMum(sym, tf) {   /* 01.12 · BIST/NASDAQ/Emtia: mumlar Mac'ten (pazar verisi D.mum 1D · detay m4 4H) — Binance yok */
    const X = D(), M1 = ((X.mum || {})[sym] || []).map(q => ({ time: q[0], open: q[1], high: q[2], low: q[3], close: q[4] }));
    let k = M1;
    if (tf === '4h') k = (((X.detay || {})[sym] || {}).m4 || []).map(q => ({ time: q[0], open: q[1], high: q[2], low: q[3], close: q[4] }));
    else if (tf === '1w') { const W = {}; M1.forEach(q => { const d = new Date(q.time * 1000), g = (d.getUTCDay() + 6) % 7, wk = q.time - g * 86400 - (q.time % 86400); const w = W[wk]; if (!w) W[wk] = { time: wk, open: q.open, high: q.high, low: q.low, close: q.close }; else { w.high = Math.max(w.high, q.high); w.low = Math.min(w.low, q.low); w.close = q.close; } }); k = Object.values(W).sort((a, b) => a.time - b.time); }
    return k.length > 10 ? { k, kay: PZAD() } : null; }
  async function mum(sym, tf, taze) {
    if (window.PZK) return pzMum(sym, tf);
    if (sym === 'USDT.D') return udMum(tf);
    const ar = tf === '4h' ? '4h' : tf === '1w' ? '1w' : '1d';
    let k = null;
    if (taze) { for (const u of [`https://api.binance.com/api/v3/klines?symbol=${sym}&interval=${ar}&limit=500`, `https://fapi.binance.com/fapi/v1/klines?symbol=${sym}&interval=${ar}&limit=500`]) { const j = await getJ(u); if (Array.isArray(j) && j.length > 30) { k = j.map(q => ({ time: Math.floor(q[0] / 1000), open: +q[1], high: +q[2], low: +q[3], close: +q[4] })); break; } } }
    if (!k) k = window.HCG ? await HCG.mum(sym, ar === '1w' ? 400 : 500, ar) : null;
    if (k && k.length > 30) return { k, kay: 'Binance' };
    const bar = ar === '4h' ? '4H' : ar === '1w' ? '1Wutc' : '1Dutc', id = sym.replace(/USDT$/, '') + '-USDT';
    let A = [];
    for (let i = 0, son = ''; i < 2; i++) {
      const j = await getJ(`https://www.okx.com/api/v5/market/history-candles?instId=${id}&bar=${bar}&limit=100${son ? '&after=' + son : ''}`);
      const d = (j || {}).data || []; if (!d.length) break; A = A.concat(d); son = d[d.length - 1][0];
    }
    const j0 = await getJ(`https://www.okx.com/api/v5/market/candles?instId=${id}&bar=${bar}&limit=300`);
    const tum = {}; ((j0 || {}).data || []).concat(A).forEach(q => { tum[q[0]] = q; });
    k = Object.values(tum).map(q => ({ time: Math.floor(+q[0] / 1000), open: +q[1], high: +q[2], low: +q[3], close: +q[4] })).sort((a, b) => a.time - b.time);
    return k.length > 30 ? { k, kay: 'OKX' } : null;
  }
  const sma = (c, n) => c.map((_, i) => { if (i < n - 1) return null; let t = 0; for (let j = i - n + 1; j <= i; j++) t += c[j]; return t / n; });
  const ema = (c, n) => { const a = 2 / (n + 1); let e = null; return c.map(v => (e = e == null ? v : e + a * (v - e))); };

  const OIC = {};
  async function oiAl(sym, tf) { const k = sym + '|' + tf; if (OIC[k] !== undefined || oiAl[k]) return; oiAl[k] = 1;
    try { const r = await fetch(`https://fapi.binance.com/futures/data/openInterestHist?symbol=${sym}&period=${tf === '4h' ? '4h' : '1d'}&limit=500`); const j = r.ok ? await r.json() : null;
      OIC[k] = Array.isArray(j) ? j.map(x => ({ time: Math.floor(+x.timestamp / 1000), value: +x.sumOpenInterestValue })).filter(x => isFinite(x.value)) : []; }
    catch (_) { OIC[k] = []; } oiAl[k] = 0; if (S.sym === sym && S.tf === tf) try { ciz(); } catch (_) {} }
  function boy() { const y = $('#hctC'); if (!y) return; const top_ = y.getBoundingClientRect().top + scrollY, alt = innerWidth < 700 ? 90 : 18; const nP = ['macd', 'savas', 'fg', 'kolay', 'apz', 'oi'].filter(x => G[x]).length, h = innerWidth < 700 ? Math.max(280, Math.round((innerHeight - top_ - (alt + 14)) * .80))   /* 30.11 · Türker: biraz kısa → ⟲ − ＋ şeridi ilk ekranda menünün üstünde */ + nP * 49 + 28 :   /* telefon (iPhone 13 Pro Max dahil): mum alanı = grafiğin üstünden alttaki menü çubuğuna kadar GÖRÜNEN ekran */ Math.max(520, innerHeight - top_ - alt - 10) + nP * 65 + 28;   /* 29.11 Mac de telefonla AYNI düzen: mum alanı = görünen ekran, göstergeler altta */   /* 29.11 telefonda: mum alanı ≈ ekran, alt göstergeler onun ALTINDA (sayfa kayar) */   /* 29.11 · telefonda mum grafiği basıktı → grafik ekran boyu kadar, sayfa kayar */ y.style.setProperty('--hct-h', h + 'px'); y.style.height = h + 'px'; y.style.flex = '0 0 auto'; }   /* 29.11 · grafik + bütün alt paneller ilk bakışta ekrana sığsın */
  addEventListener('resize', () => { clearTimeout(boy.z); boy.z = setTimeout(boy, 150); });
  /* 29.11 · 1) HER COİN İÇİN GÖSTERGE: listede olmayan coin açılınca Mac'ten iste → gelince grafik kendiliğinden yenilenir */
  const GVI = {};
  function gvIste(s) { if (window.PZK || !s || !/USDT$/.test(s) || (GVI[s] && Date.now() - GVI[s] < 600000)) return; GVI[s] = Date.now();
    try { if (window.cxIslem) Promise.resolve(window.cxIslem('sanal-ayar', { grafik: s })).catch(() => { }); } catch (_) { }
    let n = 0; const bak = async () => { n++; try { if (window.SNL && SNL.yukle) await SNL.yukle(); } catch (_) { }
      if (gvAl(s)) { if (S.sym === s) ciz(false); return; } if (n < 16) setTimeout(bak, 12000); }; setTimeout(bak, 9000); }
  async function ciz(taze) {
    const yer = $('#hctC'); if (!yer) return; boy();
    if (S.ch) { try { S.ch.remove(); } catch (_) { } S.ch = null; }
    yer.querySelectorAll('.hct-bos').forEach(e => e.remove());
    const bos = document.createElement('div'); bos.className = 'hct-bos'; bos.textContent = 'Mumlar yükleniyor…'; yer.appendChild(bos);
    if (!window.HCG || !(await HCG.yukle())) { bos.textContent = 'Grafik kütüphanesi yüklenemedi.'; return; }
    const c0_ = !taze && mcAl(S.sym, S.tf), r = c0_ ? c0_.r : await mumH(S.sym, S.tf, taze);   /* 30.11 · önbellekte varsa beklemeden çiz */
    if (c0_ && Date.now() - c0_.t >= 120e3) { const s0 = S.sym, t0 = S.tf; mumH(s0, t0, false).then(r2 => { if (r2 && S.sym === s0 && S.tf === t0 && r2.k[r2.k.length - 1].close !== c0_.r.k[c0_.r.k.length - 1].close) ciz(false); }).catch(() => { }); }
    if (!gvAl(S.sym) && /USDT$/.test(S.sym)) { const s0 = S.sym, gp_ = gvgYukle(s0); try { await Promise.race([gp_, new Promise(z => setTimeout(z, 600))]); } catch (_) { } if (!gvAl(s0)) gp_.then(() => { if (S.sym === s0 && gvAl(s0)) ciz(false); }).catch(() => { }); }   /* önce gece deposu — en çok 0,6 sn bekle, gelince yeniden çiz */
    { const g_ = gvAl(S.sym); if (!g_ || (S.tf !== '1d' && g_ === GVG[S.sym] && !(S.tf === '4h' ? g_.h4 : g_.w))) gvIste(S.sym); }   /* yoksa (ya da 4H/1W gerekiyorsa) Mac'ten iste */
    if (!r) { bos.textContent = 'Bu coin için mum verisi alınamadı (Binance / OKX).'; return; }
    bos.remove();
    const L = window.LightweightCharts, k = r.k, c = k.map(q => q.close), T = k.map(q => q.time);
    const ink = HCG.renk('--ink', '#ddd'), ln = HCG.renk('--line', '#222'), up = '#3fbf95', dn = '#d9666e';   /* 29.11 · görsel yenileme: yumuşak yeşil/kırmızı (Türker: 'mükemmel görsel düzen') */
    const ch = L.createChart(yer, { autoSize: true, layout: { background: { color: 'transparent' }, textColor: '#7c8390', fontSize: 11, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', attributionLogo: false, panes: { separatorColor: 'rgba(127,127,127,.12)', separatorHoverColor: 'rgba(127,127,127,.12)', enableResize: false } },
      grid: { vertLines: { visible: false }, horzLines: { color: 'rgba(127,127,127,.05)' } }, rightPriceScale: { borderVisible: false }, timeScale: { borderVisible: false, rightOffset: 2, barSpacing: 9 }, crosshair: { mode: 1, vertLine: { color: 'rgba(160,170,190,.35)', style: 3, labelBackgroundColor: '#2a2f38' }, horzLine: { color: 'rgba(160,170,190,.35)', style: 3, labelBackgroundColor: '#2a2f38' } } });
    S.ch = ch;
    const HP = [], PN = [], bitS = x => x ? (x[x.length - 1] === '1' ? 1 : 0) : null;   /* alt panel yükseklikleri — HEPSİ eklendikten sonra uygulanır */
    const sf_ = c[c.length - 1], hs_ = sf_ >= 1000 ? 2 : sf_ >= 1 ? 4 : Math.min(8, 2 + Math.ceil(-Math.log10(sf_)) + 2);   /* 29.11 · fiyat ekseni ve etiket hassasiyeti (0,03922 → 0,04 olmasın) */
    const mumS = ch.addSeries(L.CandlestickSeries, { upColor: up, downColor: dn, wickUpColor: 'rgba(63,191,149,.75)', wickDownColor: 'rgba(217,102,110,.75)', borderVisible: false, lastValueVisible: true, priceLineVisible: true, priceLineStyle: 2, priceFormat: { type: 'price', precision: hs_, minMove: Math.pow(10, -hs_) } });
    if (innerWidth < 700) { const kf = v => { const a_ = Math.abs(v); return a_ >= 1e6 ? (v / 1e6).toFixed(2).replace('.', ',') + 'M' : a_ >= 1000 ? (v / 1000).toFixed(a_ >= 1e5 ? 1 : 2).replace('.', ',') + 'K' : a_ >= 1 ? v.toFixed(a_ >= 100 ? 1 : 2).replace('.', ',') : a_ ? (+v.toPrecision(3)).toString().replace('.', ',') : '0'; };
      ch.applyOptions({ layout: { fontSize: 9.5 }, localization: { priceFormatter: kf } }); }   /* 29.11 · telefonda fiyat sütunu dar: kısa biçim (60,45K · 0,0394) + küçük yazı */
    ch.applyOptions({ rightPriceScale: { visible: true, borderVisible: false, scaleMargins: { top: 0.1, bottom: 0.08 } } });
    mumS.setData(k);
    const lej = [], MM = [];
    /* 29.11 · 🚪 KAPI: gün → açık(1)/kapalı(0) (D.kapi_yil, son 1 yıl) */
    const KY = {}; try { ((D().kapi_yil) || []).forEach(r_ => { KY[Math.floor(r_[0] / 86400)] = r_[1] ? 1 : 0; }); } catch (_) { }
    const bantDurum = k_ => { const B = HCG.bant(k_), cc = k_.map(q => q.close), D_ = new Array(k_.length).fill(0); let dur = 0;
      for (let i = 6; i < k_.length; i++) { const m = B.nb[i], w = B.nwa[i]; if (m != null && w) { const z = cc[i] > m + .25 * w ? 1 : cc[i] < m - .25 * w ? -1 : 0;
          if (z && z !== dur) { if (!dur) dur = z; else { const m5 = B.nb[i - 5]; if (m5 != null && Math.sign(m - m5) === z) dur = z; } } } D_[i] = dur; } return D_; };
    const KAPI = t_ => { const v = KY[Math.floor(t_ / 86400)]; return v == null ? null : v; };
    const FGR = (v, a) => v >= 70 ? `rgba(226,184,74,${a})` : v >= 55 ? `rgba(63,191,149,${a})` : v > 45 ? `rgba(140,148,160,${a})` : v > 30 ? `rgba(217,102,110,${a * .7})` : `rgba(217,102,110,${a})`;   /* HC FR&FG bölge renkleri: ≥70 açgözlülük altın · 55–70 yeşil · 45–55 gri · 30–45 açık kırmızı · ≤30 korku kırmızı */
    if (G.bant) {
      const B = HCG.bant(k), ust = [], alt = [], orta = [];
      /* 30.11 · Türker: LOUNGE ile aynı trend bandı — PARÇA PARÇA: kapanış ortanın üstündeyse yeşil, altındaysa mor (dolgu SVG katmanı bntCiz) */
      const BR_ = i => c[i] >= B.nb[i] ? 'rgba(63,191,149,' : 'rgba(155,123,255,';
      B.nb.forEach((m, i) => { if (m == null || !B.nwa[i]) return; const w = B.nwa[i]; ust.push({ time: T[i], value: m + w, color: BR_(i) + '.35)' }); alt.push({ time: T[i], value: m - w, color: BR_(i) + '.35)' }); orta.push({ time: T[i], value: m, color: BR_(i) + '.85)' }); });
      const o = { lineWidth: 1, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false };
      ch.addSeries(L.LineSeries, o).setData(ust); ch.addSeries(L.LineSeries, o).setData(alt);
      ch.addSeries(L.LineSeries, { lineWidth: 1, lineStyle: 2, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false }).setData(orta);
      S.bntP = { T, nb: B.nb, nwa: B.nwa, c };
      /* yeşil/kırmızı ışık: kapanış ortanın ±¼ genişlik ötesi + orta 5 mumda aynı yön (strateji_plan.bant_onay ile aynı) */
      let dur = 0; const M = [];
      for (let i = 6; i < k.length; i++) { const m = B.nb[i], w = B.nwa[i]; if (m == null || !w) continue; const z = c[i] > m + .25 * w ? 1 : c[i] < m - .25 * w ? -1 : 0; if (!z || z === dur) continue; if (!dur) { dur = z; continue; } const m5 = B.nb[i - 5]; if (m5 == null || Math.sign(m - m5) !== z) continue; dur = z; M.push({ time: T[i], position: z > 0 ? 'belowBar' : 'aboveBar', color: z > 0 ? up : dn, shape: z > 0 ? 'arrowUp' : 'arrowDown', size: 0.5 }); }
      M.forEach(m => { m.pr = 1; MM.push(m); });   /* 29.11 · tüm ana grafik etiketleri tek listede, MUMUN üstü/altı */
      try { const IS = ch.addSeries(L.HistogramSeries, { priceScaleId: 'isik', priceLineVisible: false, lastValueVisible: false, base: 0 }); IS.priceScale().applyOptions({ scaleMargins: { top: 0, bottom: 0 } }); const ts_ = {}; M.forEach(m => { ts_[m.time] = m.color === up ? 'rgba(63,191,149,.30)' : 'rgba(217,102,110,.30)'; }); IS.setData(T.map(t_ => ({ time: t_, value: ts_[t_] ? 1 : 0, color: ts_[t_] || 'rgba(0,0,0,0)' }))); } catch (_) { }   /* 29.11 · yeşil/kırmızı ışık şeridi (grafiğin boyu, saydam) */
      lej.push(`<span style="color:${dur > 0 ? up : dur < 0 ? dn : ink}">▮ HC Bant ${dur > 0 ? 'yeşil' : dur < 0 ? 'kırmızı' : ''}</span>`);
    }
    if (G.sma) {   /* 29.11 · Türker: SMA 50 sarı · 100 mavi · 200 siyah (koyu zeminde görünsün diye siyahın altında gri kenar) */
      const ekle = (n, renk, kal, kenar) => { const s_ = sma(c, n), d = s_.map((v, i) => v == null ? null : { time: T[i], value: v }).filter(Boolean); if (!d.length) return false;
        if (kenar) ch.addSeries(L.LineSeries, { color: kenar, lineWidth: kal + 2, lineStyle: 1, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false }).setData(d);   /* 30.11 · Türker: SMA'lar NOKTALI */
        ch.addSeries(L.LineSeries, { color: renk, lineWidth: kal, lineStyle: 1, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false }).setData(d); return true; };
      const a50 = ekle(50, '#f2d544', 2), a100 = ekle(100, '#3d6bff', 2), a200 = ekle(200, '#000000', 3, 'rgba(150,158,172,.55)');
      lej.push(`<span style="color:#f2d544">┈ SMA50</span>${a100 ? '<span style="color:#3d6bff">┈ SMA100</span>' : ''}${a200 ? '<span style="color:#b8bec9">┈ SMA200 (siyah)</span>' : ''}`); }
    /* 29.11 · SAVAŞ: mum başına nokta YERİNE ana grafiğin hemen altında ince şerit (pane) + yalnız dönüş günlerinde 'SVŞ' oku (Türker onayı) */
    const GST = S.tf === '4h' ? 14400 : S.tf === '1w' ? 604800 : 86400, tAt = (X, i) => (window.PZK && T.length >= X.n) ? T[T.length - X.n + i] : X.t0 + i * GST, gvTf = x => !x ? null : S.tf === '1d' ? x : S.tf === '4h' ? x.h4 : x.w;   /* 29.11 · 4H/1W de aynı göstergeler (Mac grafik_veri h4/w) */
    const V0 = gvTf(gvAl(S.sym)), V0d = !!V0; let pq = 1;
    const TEL = innerWidth < 700, GA = true;   /* 29.11 son karar: telefonda aç/kapat YOK — mumlar ekranı doldurur, göstergeler altta (kaydırarak) */   /* 29.11 · telefonda alt göstergeler başta KAPALI (▾ Göstergeleri aç) — Türker */
    const PH = innerWidth < 700 ? 48 : 64;
    /* 29.11 · DURUM SÜTUNLARI (SAVAŞ · FR&FG · KOLAY G/Ç · APZ) — HEPSİ AYNI: ölçek 0–1 sabit + aynı kenar boşlukları → sütunlar birebir aynı boy (Türker) */
    const DOPT = { priceLineVisible: false, lastValueVisible: false, title: '', autoscaleInfoProvider: () => ({ priceRange: { minValue: 0, maxValue: 1 } }) };
    const dSabit = s_ => { try { s_.priceScale().applyOptions({ scaleMargins: { top: 0.42, bottom: 0.1 } }); } catch (_) { } };   /* 29.11 · bütün alt paneller AYNI boyda (Türker: Kolay G/Ç · APZ gibi); sıra MACD → SAVAŞ → FR&FG → Kolay → APZ */
    if (G.macd && GA) {
      const e1 = ema(c, 12), e2 = ema(c, 26), ml = e1.map((v, i) => v - e2[i]), sg = ema(ml, 9);
      ch.addSeries(L.HistogramSeries, { priceLineVisible: false, lastValueVisible: false, title: '' }, (PN[pq] = (S.gv0 = gvTf(gvAl(S.sym)), S.gv0 && S.gv0.macd ? ['MACD', bitS(S.gv0.macd)] : ['MACD', null]), pq)).setData(ml.map((v, i) => ({ time: T[i], value: v - sg[i], color: v - sg[i] >= 0 ? 'rgba(63,191,149,.6)' : 'rgba(217,102,110,.6)' })));
      ch.addSeries(L.LineSeries, { color: '#5aa9ff', lineWidth: 1.5, priceLineVisible: false, lastValueVisible: false }, pq).setData(ml.map((v, i) => ({ time: T[i], value: v })));
      ch.addSeries(L.LineSeries, { color: '#f0a04b', lineWidth: 1, priceLineVisible: false, lastValueVisible: false }, pq).setData(sg.map((v, i) => ({ time: T[i], value: v })));
      HP[pq] = PH; pq++;
    }
    const bosP = (ad, ix) => { try { const s_ = ch.addSeries(L.HistogramSeries, DOPT, ix); dSabit(s_); PN[ix] = [ad + ' · veri yok', null]; s_.setData(T.map(t_ => ({ time: t_, value: 1, color: 'rgba(140,148,160,.10)' }))); HP[ix] = PH; } catch (_) { } };   /* 01.12 · Türker: göstergesi olmayan coinde de alt paneller AYNI düzende (boş) */
    if (V0d && G.savas && V0.sv && GA) { const ss = ch.addSeries(L.HistogramSeries, DOPT, pq); dSabit(ss); PN[pq] = ['SAVAŞ', bitS(V0.sv)]; ss.setData([...V0.sv].map((c_, i) => ({ time: tAt(V0, i), value: 1, color: c_ === '1' ? 'rgba(63,191,149,.55)' : 'rgba(217,102,110,.55)' }))); HP[pq] = PH; pq++; }
    else if (G.savas && GA) { bosP('SAVAŞ', pq); pq++; }
    /* 29.11 · 2. aşama: Mac'te hesaplanan diziler (D.gv · yalnız 1D · LOKİ / İLK GİRİŞ ile aynı hesap) */
    const V = gvTf(gvAl(S.sym)), V1 = !!V;
    let pn = pq; S.gv = V1 ? V : null;
    /* 🕯 HC MUM RENGİ — 4H · 1D · 1W AYNI kural (29.11 senkron): oy = SAVAŞ + bant ışığı + fiyat>SMA50 + HC ALL. Mac göstergesi yoksa (Vx yok) ya da HC ALL bu zaman diliminde yoksa
       eksik oylar sayılmaz, eşikler oransal: oy/oy sayısı ≥ .75 güçlü · > 0 yükseliş … → her zaman diliminde aynı renk dili */
    const hcRenk = Vx => { try { const s50 = sma(c, 50), BD = bantDurum(k), RK = ['#c4434d', '#e8949a', '#8c94a0', '#6fd3ad', '#1fa37a'], MR = {};
        const SVx = {}, HCx = {}; if (Vx && Vx.sv) { const hcVar = Vx.hc && Vx.hc.indexOf('1') >= 0; [...Vx.sv].forEach((b_, j) => { const t_ = tAt(Vx, j); SVx[t_] = b_ === '1' ? 1 : -1; if (hcVar) HCx[t_] = Vx.hc[j] === '1' ? 1 : -1; }); }
        k.forEach((q, i) => { if (s50[i] == null || i === k.length - 1) return; const L_ = [BD[i] || 0, c[i] > s50[i] ? 1 : -1]; if (SVx[q.time] != null) L_.push(SVx[q.time]); if (HCx[q.time] != null) L_.push(HCx[q.time]);
          const o_ = L_.reduce((a, b) => a + b, 0) / L_.length, sv_ = o_ >= .75 ? 4 : o_ > 0 ? 3 : o_ === 0 ? 2 : o_ > -.75 ? 1 : 0, ka = KAPI(q.time);
          MR[q.time] = ka === 0 ? (sv_ === 4 ? ['#ff8a3d', 'k4'] : [q.close >= q.open ? '#5b636e' : '#3b4048', 'k' + sv_]) : [RK[sv_], (ka === 1 ? 'a' : 'n') + sv_]; });
        /* 29.11 · KANITLI GİRİŞ / ÇIKIŞ MUMU (Türker onayı): giriş long camgöbeği · short mor (kapı kapalıyken İLK GİRİŞ soluk) · çıkış beyaz çerçeve · işlemde geçen süre arkada hafif şerit */
        const OV = {}, SR = {}, ix_ = {}; k.forEach((q, i) => { ix_[q.time] = i; });
        const STL = [];   /* stop yolları: [{yon, pts}] */
        const isl = (ia, ib, yon, sol, yol) => { if (yol && yol.length) STL.push({ yon, pts: yol.map((v, j) => k[ia + 1 + j] && v ? { time: k[ia + 1 + j].time, value: +v } : null).filter(Boolean) }); const ce = yon > 0 ? (sol ? '#7fb8c2' : '#22d3ee') : '#a855f7', bg = yon > 0 ? 'rgba(34,211,238,.08)' : 'rgba(168,85,247,.09)';
          OV[k[ia].time] = { color: ce, wickColor: ce, borderColor: ce }; if (ib != null && k[ib]) { const q = k[ib], m = MR[q.time]; OV[q.time] = { color: (m && m[0]) || (q.close >= q.open ? up : dn), wickColor: '#f5f5f5', borderColor: '#f5f5f5' }; }
          for (let j = ia; j <= (ib == null ? k.length - 1 : ib); j++) SR[k[j].time] = bg; };
        if (Vx && Vx.ig) Vx.ig.forEach(([gi, ci, , , , , yol]) => { const ia = ix_[tAt(Vx, gi)]; if (ia == null) return; const ib = ci == null ? null : ix_[Vx.t0 + ci * GST]; isl(ia, ib == null ? null : ib, 1, KAPI(k[ia].time) === 0, yol); });
        if (S.tf === '1d') for (let i = 61; i < k.length - 1; i++) { const q = k[i], r_ = q.close / k[i - 1].close - 1, yer_ = (q.close - q.low) / Math.max(1e-12, q.high - q.low);
          if (r_ >= 0.25 && yer_ <= 0.6 && KAPI(q.time) === 0) { let ib = null; for (let j = i + 1; j < Math.min(k.length - 1, i + 8); j++) if (k[j].high >= q.high) { ib = j; break; } if (ib == null && i + 7 < k.length - 1) ib = i + 7; isl(i, ib, -1, false, new Array((ib == null ? k.length - 1 : ib) - i).fill(q.high)); } }   /* AVCI SHORT: stop gün tepesi · 7 gün */
        S.mr = MR; mumS.applyOptions({ borderVisible: true, borderUpColor: up, borderDownColor: dn });
        mumS.setData(k.map(q => { const m = MR[q.time], o_ = OV[q.time]; return o_ ? { ...q, ...o_ } : m ? { ...q, color: m[0], wickColor: m[0], borderColor: m[0] } : q; }));
        /* 2) STOP ÇİZGİSİ işlem boyunca (basamaklı; iz stop yukarı çıktıkça) */
        STL.forEach(z => { if (z.pts.length) try { ch.addSeries(L.LineSeries, { color: z.yon > 0 ? 'rgba(34,211,238,.85)' : 'rgba(168,85,247,.85)', lineWidth: 1, lineStyle: 2, lineType: 1, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false, autoscaleInfoProvider: () => null }).setData(z.pts); } catch (_) { } });
        /* 1) SİNYALE YAKIN: sistem bu coin için şu an HAZIR / kapı bekliyor diyorsa son kapanmış mum ince camgöbeği çerçeve */
        try { const kd = ((D().sp || {})[S.sym] || {}).k; if (S.tf === '1d' && /HAZIR|KAPI_KAPALI|GIR_GEC/.test(kd || '') && k.length > 1) { const q = k[k.length - 2]; const cur = OV[q.time] || (MR[q.time] ? { color: MR[q.time][0], wickColor: MR[q.time][0] } : {}); OV[q.time] = { ...cur, borderColor: '#22d3ee' }; mumS.setData(k.map(q_ => { const m = MR[q_.time], o_ = OV[q_.time]; return o_ ? { ...q_, ...o_ } : m ? { ...q_, color: m[0], wickColor: m[0], borderColor: m[0] } : q_; }));
            MM.push({ time: q.time, position: 'belowBar', color: '#22d3ee', shape: 'circle', text: kd === 'HAZIR' ? 'HAZIR · onay bekliyor' : kd === 'GIR_GEC' ? 'fiyat kaçtı' : 'kapı bekliyor', size: 0.4, kanit: 2 }); } } catch (_) { }
        /* 3) KAPI AÇILIŞI · İLK 5 GÜN: mumların dibinde ince yeşil çizgi (testte en kârlı pencere) */
        try { let ac_ = 0; const K5 = T.map(t_ => { const v = KAPI(t_); ac_ = v === 1 ? ac_ + 1 : 0; return { time: t_, value: v === 1 && ac_ <= 5 ? 1 : 0, color: '#3fbf95' }; });
          if (K5.some(z => z.value)) { const S5 = ch.addSeries(L.HistogramSeries, { priceScaleId: 'kp5', priceLineVisible: false, lastValueVisible: false, base: 0 }); S5.priceScale().applyOptions({ scaleMargins: { top: 0.982, bottom: 0 } }); S5.setData(K5); } } catch (_) { }
        if (Object.keys(SR).length) { try { const IS2 = ch.addSeries(L.HistogramSeries, { priceScaleId: 'isl', priceLineVisible: false, lastValueVisible: false, base: 0 }); IS2.priceScale().applyOptions({ scaleMargins: { top: 0, bottom: 0 } });
            IS2.setData(T.map(t_ => ({ time: t_, value: SR[t_] ? 1 : 0, color: SR[t_] || 'rgba(0,0,0,0)' }))); } catch (_) { } }
        if (!lej.some(x => /HC mum rengi/.test(x))) lej.push('<span style="color:#a7adb8">🕯 HC mum rengi</span>'); } catch (_) { } };
    if (V1) {
      const TT = i => tAt(V, i), bit = (x, i) => x && x[i] === '1';
      /* 29.11 · 🕯 HC MUM RENGİ (Mum Rengi Testi, 2019→, iki dönem): bileşik oy = SAVAŞ + bant ışığı + fiyat>SMA50 + HC ALL (−4…+4).
         Kapı AÇIK → 5 renk (koyu yeşil … koyu kırmızı; sonraki 10 günü iki dönemde de ayırdı). Kapı KAPALI → sönük gri; oy ≥ +3 = TURUNCU aşırı ısınma
         (kapı kapalıyken 'güçlü yükseliş'ten sonra 10 gün %−7 / %−5 — en kötüsü). Kapı bilgisi yoksa (1 yıldan eski) yalnız 5 renk. Açık (canlı) mum kendi rengiyle. */
      if (G.mr !== false) hcRenk(V.kisa ? null : V);   /* 01.12 · kısa geçmişte bileşik renk YOK (oyların çoğu hesaplanamaz) */
      /* ★ KANITLI: İLK GİRİŞ işlemleri (strateji.yurut · kapı açıkken test kâr faktörü 2,9) — dolu kapsül */
      (V.ig || []).forEach(([gi, ci, gf, st, ned, gt]) => { const ka = KAPI(TT(gi)); MM.push({ time: TT(gi), position: 'belowBar', color: up, shape: 'arrowUp', text: '★ İLK GİRİŞ' + (ka === 0 ? ' · kapı kapalı' : ''), kanit: ka === 0 ? 2 : 1 });
        if (ci != null) MM.push({ time: TT(ci), position: 'aboveBar', color: gt >= 0 ? up : dn, shape: 'arrowDown', text: `★ ÇIKIŞ ${gt >= 0 ? '+' : '−'}%${Math.abs(gt * 100).toFixed(1).replace('.', ',')}`, kanit: 1 }); });
      const M = [];
      if (G.savas && V.sv) for (let i = 1; i < V.n; i++) if (V.sv[i] !== V.sv[i - 1]) { const u_ = V.sv[i] === '1'; M.push({ time: TT(i), position: u_ ? 'belowBar' : 'aboveBar', color: u_ ? up : dn, shape: u_ ? 'arrowUp' : 'arrowDown', size: 0.45, pr: 0 }); }
      if (G.war) { (V.up || []).forEach(i => M.push({ time: TT(i), position: 'belowBar', color: '#5ad1ff', shape: 'arrowUp', text: 'UP' })); (V.dn || []).forEach(i => M.push({ time: TT(i), position: 'aboveBar', color: dn, shape: 'arrowDown', text: 'DOWN' }));
        (V.tp || []).forEach(i => M.push({ time: TT(i), position: 'aboveBar', color: '#f0a04b', shape: 'square', text: 'TEPE?' })); (V.dp || []).forEach(i => M.push({ time: TT(i), position: 'belowBar', color: '#5ad1ff', shape: 'square', text: 'DİP?' })); (V.hed || []).forEach(i => M.push({ time: TT(i), position: 'belowBar', color: '#e2b84a', shape: 'circle', text: '🎯' })); }
      if (G.all) { (V.al || []).forEach(i => M.push({ time: TT(i), position: 'belowBar', color: up, shape: 'arrowUp', text: 'AL' })); (V.sw || []).forEach(i => M.push({ time: TT(i), position: 'belowBar', color: up, shape: 'square', text: 'Dip' })); (V.swt || []).forEach(i => M.push({ time: TT(i), position: 'aboveBar', color: dn, shape: 'square', text: 'Tepe' })); }
      /* 29.11 · FR&FG etiketleri artık kendi panelinde (TradingView'deki gibi) */
      /* 29.11 · düzen: aynı mumda aynı tarafta tek etiket (önem sırası), yazılar küçük */
      const PR = { 'TEPE ONAY ✓': 9, 'DİP ONAY ✓': 9, 'HC TEPE': 8, 'HC DİP': 8, 'TEPE?': 7, 'DİP?': 7, '🎯': 7, 'DOWN': 6, 'UP': 6, 'AL': 5, 'Dip': 4, 'Tepe': 4, 'Greed': 3, 'Fear': 3 };
      const TK = {}; M.forEach(m => { m.size = m.size || 0.6; const a_ = PR[m.text] ?? m.pr ?? 0, key = m.time + m.position, o_ = TK[key]; if (!o_ || a_ > (PR[o_.text] ?? o_.pr ?? 0)) TK[key] = m; delete m.pr; });
      M.length = 0; Object.values(TK).forEach(m => M.push(m));
      M.forEach(m => { if (m.text === 'TEPE ONAY ✓') m.text = 'TEPE ✓'; else if (m.text === 'DİP ONAY ✓') m.text = 'DİP ✓'; else if (m.text === 'Greed' || m.text === 'Fear') m.text = ''; });
      M.sort((a, b) => a.time - b.time);
      M.forEach(m => MM.push(m));
      if (G.ana && V.ah) { [['v_hi', '#5aa9ff'], ['v_lo', '#5aa9ff'], ['v_ho', '#9b7bff']].forEach(([a_, r_]) => { const d = (V.ah[a_] || []).map((v, i) => v == null ? null : { time: TT(i), value: v }).filter(Boolean); if (d.length) ch.addSeries(L.LineSeries, { color: r_, lineWidth: 1, lineStyle: 2, priceLineVisible: false, lastValueVisible: false, autoscaleInfoProvider: () => null }).setData(d);   /* 29.11 · uzak ana hat ölçeği bozmasın (mumlar dibe sıkışıyordu) */ }); lej.push('<span style="color:#5aa9ff">┄ Ana hatlar</span>'); }
      if (G.savas && V.sv) lej.push(`<span style="color:${bit(V.sv, V.n - 1) ? up : dn}">● SAVAŞ</span>`);
      const son = (x) => bit(x, V.n - 1) ? 'LONG ✓' : 'SHORT ✗';
      if (G.fg && V.fg) { const s_ = GA ? ch.addSeries(L.HistogramSeries, DOPT, (PN[pn] = ['FR&FG ' + V.fg[V.n - 1], V.fg[V.n - 1] >= 50 ? 1 : 0], pn)) : null; if (s_) { dSabit(s_); s_.setData(V.fg.map((v, i) => ({ time: TT(i), value: 1, color: FGR(v, .55) }))); }   /* 29.11 · Türker: tüm alt paneller Kolay G/Ç · APZ gibi eşit sütun — FR&FG rengi bölgesine göre */ if (V.fgi || V.hg || V.hf) { const FM = [], F = V.fgi || {}, e_ = (L_, pos, r_, sh, tx, sz) => (L_ || []).forEach(i => FM.push({ time: TT(i), position: pos, color: r_, shape: sh, text: tx, size: sz || 0.7 }));
          e_(F.dip, 'belowBar', 'rgba(90,209,255,.75)', 'arrowUp', 'dip ┆', 0.5); e_(F.tepe, 'aboveBar', 'rgba(255,138,138,.75)', 'arrowDown', 'tepe ┆', 0.5);
          e_(F.hc_dip, 'belowBar', '#5ad1ff', 'circle', 'HC DİP'); e_(F.hc_tepe, 'aboveBar', '#ff8a8a', 'circle', 'HC TEPE');
          e_(F.dip_onay, 'belowBar', up, 'arrowUp', 'DİP ONAY ✓', 0.9); e_(F.tepe_onay, 'aboveBar', dn, 'arrowDown', 'TEPE ONAY ✓', 0.9);
          e_(F.greed, 'aboveBar', '#e2b84a', 'circle', 'Greed', 0.5); e_(F.fear, 'belowBar', '#e2b84a', 'circle', 'Fear', 0.5);
          e_(V.hg, 'belowBar', '#3fbf95', 'arrowUp', '⚡ HC GİRİŞ', 1); e_(V.hx, 'aboveBar', '#d9666e', 'arrowDown', '❌ HC ÇIKIŞ', 1);
          (V.hf || []).forEach(([i, w]) => FM.push({ time: TT(i), position: 'belowBar', color: '#8c94a0', shape: 'arrowUp', text: '⚡ HC GİRİŞ · ' + w, size: 0.8 }));   /* 30.11 · süzgece takılan kanal girişi (TradingView'de de etiket çıkar) */
          const PR_ = t_ => /GİRİŞ|ÇIKIŞ/.test(t_) ? 9 : /ONAY/.test(t_) ? 8 : /^HC/.test(t_) ? 7 : /┆/.test(t_) ? 5 : 3, TK_ = {};
          FM.forEach(m => { const k_ = m.time + m.position; if (!TK_[k_] || PR_(m.text) > PR_(TK_[k_].text)) TK_[k_] = m; }); FM.length = 0; Object.values(TK_).forEach(m => FM.push(m));
          FM.forEach(m => MM.push(m)); } if (s_) { HP[pn] = PH; pn++; } }
      const durumP = (x, ad, eU, eD) => { const s_ = ch.addSeries(L.HistogramSeries, DOPT, (PN[pn] = [ad, bitS(x)], pn)); dSabit(s_); s_.setData([...x].map((c_, i) => ({ time: TT(i), value: 1, color: c_ === '1' ? 'rgba(63,191,149,.55)' : 'rgba(217,102,110,.55)' }))); const DM = []; for (let i = 1; i < x.length; i++) if (x[i] !== x[i - 1]) DM.push({ time: TT(i), position: 'inBar', color: 'rgba(230,234,240,.85)', shape: x[i] === '1' ? 'arrowUp' : 'arrowDown', size: 0.45, text: x[i] === '1' ? eU : eD }); try { L.createSeriesMarkers(s_, DM); } catch (_) { } HP[pn] = PH; pn++; };
      if (GA && G.kolay && V.gc) durumP(V.gc, 'KOLAY G/Ç', 'BOĞA', 'AYI');
      if (GA && G.apz && V.apz) durumP(V.apz, 'APZ HÜKÜM', 'LONG', 'SHORT');
    }
    if (V1 && V.kisa) Object.values(PN).forEach(p_ => { if (p_ && /^(SAVAŞ|APZ)/.test(String(p_[0]))) p_[0] = p_[0] + ' · ⚠ kısa geçmiş (' + V.kisa + ' mum)'; });
    if (GA) { const var_ = ad => Object.values(PN).some(p_ => p_ && String(p_[0]).startsWith(ad)); [['fg', 'FR&FG'], ['kolay', 'KOLAY G/Ç'], ['apz', 'APZ HÜKÜM']].forEach(([g_, ad]) => { if (G[g_] && !var_(ad)) { bosP(ad, pn); pn++; } }); }
    if (GA && G.oi && S.tf !== '1w') {   /* 03.12 · 📊 AÇIK POZİSYON (Binance vadeli · son 30 gün · Binance bu ucu 30 günle sınırlıyor) — fiyat↓ + açık pozisyon↑ testte 30 g ~+3 puan */
      const OD = OIC[S.sym + '|' + S.tf];
      if (OD && OD.length) { const s_ = ch.addSeries(L.LineSeries, { color: '#e0a23a', lineWidth: 2, priceLineVisible: false, lastValueVisible: true, priceFormat: { type: 'volume' } }, pn);
        const n_ = OD.length, d7 = n_ > (S.tf === '4h' ? 42 : 7) ? OD[n_ - 1].value / OD[n_ - 1 - (S.tf === '4h' ? 42 : 7)].value - 1 : null;
        PN[pn] = ['AÇIK POZİSYON' + (d7 != null ? ' · 7g ' + (d7 >= 0 ? '+' : '−') + '%' + Math.abs(d7 * 100).toFixed(1).replace('.', ',') : ''), d7 == null ? null : d7 >= 0 ? 1 : 0]; s_.setData(OD); HP[pn] = PH; pn++; }
      else { bosP(OD ? 'AÇIK POZİSYON · vadelide yok' : 'AÇIK POZİSYON · yükleniyor', pn); pn++; if (!OD) oiAl(S.sym, S.tf); } }
    if (!V1 && G.mr !== false) hcRenk(null);
    /* 29.11 · 🚪 KAPI GÖLGESİ: kapının kapalı olduğu günler mumların arkasında hafif gri · açıldığı/kapandığı gün etiket */
    if (Object.keys(KY).length) { try { const KS = ch.addSeries(L.HistogramSeries, { priceScaleId: 'kapi', priceLineVisible: false, lastValueVisible: false, base: 0 }); KS.priceScale().applyOptions({ scaleMargins: { top: 0, bottom: 0 } });
        KS.setData(T.map(t_ => ({ time: t_, value: KAPI(t_) === 0 ? 1 : 0, color: 'rgba(140,148,160,.07)' }))); let on_ = null;
        T.forEach(t_ => { const v = KAPI(t_); if (v == null) return; if (on_ != null && v !== on_) MM.push({ time: t_, position: 'aboveBar', color: v ? up : dn, shape: v ? 'arrowUp' : 'arrowDown', text: v ? 'KAPI AÇILDI' : 'KAPI KAPANDI' }); on_ = v; });
        lej.push('<span style="color:#8c94a0">▒ kapı kapalı</span>'); } catch (_) { } }
    /* 🎯 KANITLI: AVCI tükeniş dönüşü (short) — kapı kapalı + günlük +%25↑ + kapanış mumun alt %60'ı (yalnız 1D) */
    if (S.tf === '1d') for (let i = 61; i < k.length - 1; i++) { const q = k[i], o_ = k[i - 1].close, r_ = q.close / o_ - 1, yer_ = (q.close - q.low) / Math.max(1e-12, q.high - q.low);
      if (r_ >= 0.25 && yer_ <= 0.6 && KAPI(q.time) === 0) MM.push({ time: q.time, position: 'aboveBar', color: dn, shape: 'arrowDown', text: '🎯 AVCI SHORT', kanit: 1 }); }
    /* 🤖 LOKİ DEMO: bu coindeki demo işlemleri — giriş/çıkış etiketi · açık işlemde giriş/stop/hedef/tasfiye çizgileri */
    try { const DV = ((window.SNL && SNL.veri && SNL.veri()) || {}).L || [];
      DV.filter(p_ => p_.s === S.sym && !String(p_.grup || '').startsWith('lab')).forEach(p_ => { const sg = p_.yon === 'L' ? 1 : -1, i0 = (p_.sen && p_.sen.islem || [])[0] || {}, gf = p_.sen && p_.sen.ort || i0.f;
        const bar = ts_ => { let b_ = null; for (const t_ of T) { if (t_ <= ts_) b_ = t_; else break; } return b_; };
        const tg = bar(p_.ts); if (tg != null) MM.push({ time: tg, position: sg > 0 ? 'belowBar' : 'aboveBar', color: '#9b8cff', shape: sg > 0 ? 'arrowUp' : 'arrowDown', text: `🤖 ${sg > 0 ? 'LONG' : 'SHORT'} ${p_.kald || ''}x` });
        if (p_.kapanis && p_.kapanis.f && gf) { const tc = bar(p_.kapanis.ts), pc = sg * (p_.kapanis.f / gf - 1) * 100; if (tc != null) MM.push({ time: tc, position: sg > 0 ? 'aboveBar' : 'belowBar', color: pc >= 0 ? up : dn, shape: 'circle', text: `🤖 ÇIKIŞ ${pc >= 0 ? '+' : '−'}%${Math.abs(pc).toFixed(1).replace('.', ',')}` }); }
        else { const PL = (f_, ad, r_, st) => { if (f_ > 0) try { mumS.createPriceLine({ price: +f_, color: r_, lineWidth: 1, lineStyle: st, axisLabelVisible: true, title: ad }); } catch (_) { } };
          PL(gf, '🤖 giriş', '#9b8cff', 0); PL(p_.stop || (p_.plan || {}).stop, 'stop', '#d9666e', 2); PL((p_.plan || {}).hed, 'hedef', '#3fbf95', 2); PL(p_.sen && p_.sen.liq, 'tasfiye', '#ff8a3d', 1); } });
    } catch (_) { }
    /* 29.11 · ana grafik etiketleri: mumun ÜSTÜ (aleyhte/tepe) ve ALTI (lehte/dip) · aynı mumda aynı tarafta en önemli 2 etiket */
    { const PRI = m => { const t = m.text || ''; return /^🤖/.test(t) ? 14 : /^★|^🎯/.test(t) ? 13 : /^KAPI/.test(t) ? 12 : /GİRİŞ|ÇIKIŞ/.test(t) ? 10 : /ONAY|✓/.test(t) ? 9 : /^HC /.test(t) ? 8 : /TEPE\?|DİP\?|🎯/.test(t) ? 7 : /^(UP|DOWN)$/.test(t) ? 6 : t === 'AL' ? 5 : /^(Dip|Tepe)$/.test(t) ? 4 : /┆/.test(t) ? 3 : /Greed|Fear/.test(t) ? 2 : 1; };
      const GR = {}; MM.forEach(m => { delete m.pr; (GR[m.time + '|' + m.position] = GR[m.time + '|' + m.position] || []).push(m); });
      const SON = []; Object.values(GR).forEach(L_ => { L_.sort((a, b) => PRI(b) - PRI(a)); L_.slice(0, 2).forEach(m => SON.push(m)); });
      SON.sort((a, b) => a.time - b.time || (a.position < b.position ? -1 : 1));
      /* 29.11 · A TASARIMI (Türker): yazılı işaretler renkli KAPSÜL (gösterge ailesine göre renk), mumun ucunda küçük yeşil/kırmızı ok */
      const AIL = t => /^🤖/.test(t) ? 'demo' : /^★|^🎯|^HAZIR|^fiyat kaçtı|^kapı bekliyor/.test(t) ? 'kanit' : /^KAPI/.test(t) ? 'kapi' : /GİRİŞ|ÇIKIŞ|ONAY|^HC |Greed|Fear|┆/.test(t) ? 'fr' : /^(UP|DOWN)$|TEPE\?|DİP\?|🎯/.test(t) ? 'war' : /^(AL|Dip|Tepe)$/.test(t) ? 'all' : '';
      const KAP = [], OK = SON.map(m => { if (m.text && AIL(m.text)) { KAP.push({ ...m, ail: AIL(m.text), pr: PRI(m) }); return { time: m.time, position: m.position, color: m.color, shape: m.position === 'aboveBar' ? 'arrowDown' : 'arrowUp', size: 0.5 }; } return m; });
      if (OK.length) { try { L.createSeriesMarkers(mumS, OK); } catch (_) { } }
      S.kap = { L: KAP, mumS, ch, kx: Object.fromEntries(k.map(q => [q.time, q])) }; }
    if (!V1 && ['ana', 'savas', 'war', 'all', 'fg', 'kolay', 'apz'].some(x => G[x])) lej.push(`<span>${S.tf !== '1d' && gvAl(S.sym) ? 'Mac ' + S.tf.toUpperCase() + ' göstergeleri hazırlanıyor' : tarandi(S.sym) || yildiz().includes(S.sym) ? 'Mac göstergeleri hazırlanıyor (yıldızlı / demo coinler)' : (gvIste(S.sym), 'Mac göstergeleri hesaplanıyor… (birkaç saniye)')}</span>`);
    const gor = innerWidth < 700 ? (S.tf === '1w' ? 40 : 60) : (S.tf === '1w' ? 120 : 180);   /* 29.11 · telefonda başlangıçta ~60 mum (sıkışık değil) */
    const ilkGorunum = () => { try { ch.timeScale().applyOptions({ barSpacing: 9, rightOffset: 2 }); ch.timeScale().resetTimeScale();   /* şerit sürüklemesi barSpacing ayarını değiştirdiği için önce ilk değer */ if (k.length < 90) { const gen_ = Math.max(4, Math.min(28, (yer.clientWidth - 90) / (k.length + 3))); ch.timeScale().applyOptions({ barSpacing: gen_ }); ch.timeScale().scrollToRealTime(); }   /* 29.11 · az mumlu (yeni coin · 1W) grafikte mumlar ekranın sol köşesine sıkışmasın: tüm mumlar genişliğe yayılır */   /* 29.11 · tarih şeridine çift dokunmanın yaptığı görünüm (Türker: 'böyle otursun') */ ch.priceScale('right', 0).applyOptions({ autoScale: true }); } catch (_) { try { ch.priceScale('right').applyOptions({ autoScale: true }); } catch (e) { } } };
    ilkGorunum();
    /* 29.11 · alt paneller TAM eşit boy: oranı ver, çizildikten sonra GERÇEK boyu ölç, sapma varsa oranı düzelt (en çok 4 tur) */
    const uygulaHP = (tur = 0) => { try { const P_ = ch.panes(); if (!P_.length) return; const H_ = yer.clientHeight || 700, alt_ = HP.reduce((x, y) => x + (y || 0), 0), ana_ = Math.max(200, H_ - alt_ - 30);
        if (!tur) P_.forEach((p_, i) => { try { p_.setStretchFactor(i === 0 ? ana_ : (HP[i] || PH)); } catch (_) { } });
        else { let bozuk = false; P_.forEach((p_, i) => { if (!i) return; const h = p_.getHeight(), hd = HP[i] || PH; if (h > 0 && Math.abs(h - hd) > 1) { bozuk = true; try { p_.setStretchFactor(Math.max(0.001, p_.getStretchFactor() * hd / h)); } catch (_) { } } }); if (!bozuk) { yerlestir(); return; } }
        if (tur < 10) requestAnimationFrame(() => requestAnimationFrame(() => uygulaHP(tur + 1))); } catch (_) { } };
    uygulaHP();
    try { const h0_ = () => ch.panes()[0].getHeight(); requestAnimationFrame(() => { try { mumS.priceScale().applyOptions({ scaleMargins: { top: 0.1, bottom: Math.min(.3, 46 / Math.max(200, h0_())) } }); } catch (_) { } }); } catch (_) { }
    /* ⟲ ilk görünüm: mum grafiğinin sağ alt köşesi (alt panellerin hemen üstü) */
    let fb = yer.querySelector('.hct-fit'); if (!fb) { fb = document.createElement('button'); fb.className = 'hct-fit'; fb.type = 'button'; fb.title = 'Grafiği ilk görünüme döndür'; fb.setAttribute('aria-label', 'Grafiği ilk görünüme döndür'); fb.textContent = '⟲'; yer.appendChild(fb); }
    fb.onclick = () => { ilkGorunum(); uygulaHP(0); }; fb.style.display = 'none';   /* 29.11 · ⟲ düğmesi KALDIRILDI (Türker) → yakınlaştırma şeridine çift dokun */
    const yerlestir = () => { try { const P_ = ch.panes(), h0 = P_[0].getHeight(); fb.style.top = Math.max(40, h0 - 80) + 'px'; { const zs_ = yer.querySelector('.hct-zs'); if (zs_) { let w_ = 60; try { w_ = ch.priceScale('right').width(); } catch (_) { } zs_.style.top = (h0 - 32) + 'px'; zs_.style.right = w_ + 'px'; } } { const ko_ = yer.querySelector('.hct-ko'); if (ko_) { let w_ = 60; try { w_ = ch.priceScale('right').width(); } catch (_) { } ko_.style.width = w_ + 'px'; ko_.style.height = h0 + 'px'; } } { let k2 = yer.querySelector('.hct-ko2'); if (!k2) { k2 = document.createElement('div'); k2.className = 'hct-ko2'; yer.appendChild(k2); }   /* 03.12 · alt panellerin fiyat sütunu HER ZAMAN kilitli: kaydırma sayfayı kaydırır, panel ölçeği değişmez */
        let w_ = 60; try { w_ = ch.priceScale('right').width(); } catch (_) { } const H_ = yer.getBoundingClientRect().height; k2.style.top = (h0 + 1) + 'px'; k2.style.width = w_ + 'px'; k2.style.height = Math.max(0, H_ - h0 - 1) + 'px'; k2.style.display = P_.length > 1 ? '' : 'none'; } 
      /* 29.11 · panel adları: sol üstte sade kapsül (eski büyük renkli kutular yerine) */
      yer.querySelectorAll('.hct-pl').forEach(e => e.remove()); let y_ = h0 + 1;
      const yb = yer.getBoundingClientRect();
      for (let i = 1; i < P_.length; i++) { const h = P_[i].getHeight(), n_ = PN[i]; try { const el = P_[i].getHTMLElement && P_[i].getHTMLElement(); if (el) y_ = Math.round(el.getBoundingClientRect().top - yb.top); } catch (_) { }   /* 29.11 · etiket panelin GERÇEK yerinde (kayma düzeltmesi) */
        if (n_ && h >= 9) { const e = document.createElement('div'); e.className = 'hct-pl' + (h < 16 ? ' ince' : '') + (n_[1] === 1 ? ' up' : n_[1] === 0 ? ' dn' : '');
          e.innerHTML = `<b></b>${esc(n_[0])}` + (n_[1] == null || h < 16 ? '' : `<em>${n_[1] ? 'LONG' : 'SHORT'}</em>`); e.style.top = (h < 16 ? y_ - 1 : y_ + 4) + 'px'; yer.appendChild(e); } y_ += h + 1; }
      kapCiz();
    } catch (_) { fb.style.bottom = '12px'; } };
    /* 29.11 · 📱 TELEFON: ▾ Göstergeleri aç / ▴ kapat (mum alanı alt göstergelerin yerine kadar uzar) + 🔒 fiyat ekseni kilidi (dikey kaydırma sayfayı kaydırsın, istemeden yakınlaşmasın) */
    {
      yer.querySelectorAll('.hct-ga').forEach(e => e.remove());
      yer.querySelectorAll('.hct-ip').forEach(e => e.remove());   /* 29.11 · '↓ göstergeler aşağıda' KALDIRILDI (Türker) */
      if (TEL) { let kb = yer.querySelector('.hct-kl'); if (!kb) { kb = document.createElement('button'); kb.type = 'button'; kb.className = 'hct-kl'; yer.appendChild(kb); }
      let ko = yer.querySelector('.hct-ko'); if (!ko) { ko = document.createElement('div'); ko.className = 'hct-ko'; yer.appendChild(ko); }   /* kilit örtüsü: fiyat sütununun üstünde, dokunuşu grafiğe vermez → sayfa kayar */
      const kilit = v => { S.kilit = v; kb.textContent = v ? '🔒' : '🔓'; kb.classList.toggle('acik', !v); yer.classList.toggle('kilit-acik', !v); ko.style.display = v ? '' : 'none';
        try { yer.querySelectorAll('table tr').forEach(tr_ => { const td_ = tr_.lastElementChild; if (td_ && tr_.children.length > 1) td_.style.pointerEvents = v ? 'none' : ''; }); } catch (_) { }   /* fiyat sütunu hücreleri dokunuşu almaz */
        try { ch.applyOptions({ handleScroll: { vertTouchDrag: !v }, handleScale: { axisPressedMouseMove: { time: true, price: !v }, axisDoubleClickReset: { time: true, price: !v } } }); } catch (_) { }
        clearTimeout(S.klZ); if (!v) S.klZ = setTimeout(() => kilit(true), 30000); };
      kb.onclick = e => { e.stopPropagation(); kilit(!S.kilit); };
      kilit(true); }
    }
    /* 29.11 · ◂▬▸ YAKINLAŞTIRMA ŞERİDİ (Türker): mumların hemen altında; sağa sürükle → mumlar genişler, sola → daralır; içinde görünen tarih aralığı + mum sayısı */
    let zs = yer.querySelector('.hct-zs'); if (!zs) { zs = document.createElement('div'); zs.className = 'hct-zs'; zs.innerHTML = '<button type="button" class="rf" aria-label="Grafiği ilk görünüme döndür" title="İlk görünüm">⟲</button><span class="a">—</span><span class="t"><i>◂</i><b></b><i>▸</i></span><span class="b">—</span>'; yer.appendChild(zs); }
    { const rf = zs.querySelector('.rf'); if (rf) { rf.onpointerdown = e => e.stopPropagation(); rf.onclick = e => { e.stopPropagation(); ilkGorunum(); try { ch.panes().forEach(p_ => { try { p_.priceScale && p_.priceScale('right').applyOptions({ autoScale: true }); } catch (_) { } }); mumS.priceScale().applyOptions({ autoScale: true }); } catch (_) { } uygulaHP(0); zs.classList.add('ilk'); setTimeout(() => zs.classList.remove('ilk'), 500); }; } }   /* 29.11 · ⟲ şeritte: yakınlaştırma + fiyat ölçeği ilk haline */
    const AY = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'], tf_ = t_ => { const d = new Date(t_ * 1000); return d.getDate() + ' ' + AY[d.getMonth()] + (S.tf === '4h' ? ' ' + String(d.getHours()).padStart(2, '0') + ':00' : ''); };
    const zsYaz = () => { try { const r_ = ch.timeScale().getVisibleLogicalRange(); if (!r_) return; const a_ = Math.max(0, Math.ceil(r_.from)), b_ = Math.min(k.length - 1, Math.floor(r_.to)); if (b_ < a_) return;
        zs.querySelector('.a').textContent = tf_(k[a_].time); zs.querySelector('.b').textContent = tf_(k[b_].time) + ' · ' + (b_ - a_ + 1) + ' mum'; } catch (_) { } };
    { let bx = null, bs0 = 9; zs.onpointerdown = e => { bx = e.clientX; bs0 = ch.timeScale().options().barSpacing || 9; try { zs.setPointerCapture(e.pointerId); } catch (_) { } zs.classList.add('on'); e.preventDefault(); };
      zs.onpointermove = e => { if (bx == null) return; const bs = Math.min(40, Math.max(1.2, bs0 * Math.pow(1.008, e.clientX - bx))); try { ch.timeScale().applyOptions({ barSpacing: bs }); } catch (_) { } };
      zs.onpointerup = zs.onpointercancel = () => { bx = null; zs.classList.remove('on'); };
      let son_ = 0; zs.addEventListener('pointerup', e => { const t_ = Date.now(); if (t_ - son_ < 350) { ilkGorunum(); uygulaHP(0); son_ = 0; zs.classList.add('ilk'); setTimeout(() => zs.classList.remove('ilk'), 500); } else son_ = t_; }); zs.title = 'Sağa/sola sürükle: yakınlaş/uzaklaş · çift dokun: ilk görünüm'; }   /* çift dokunuş → ilk görünüm */
    try { ch.timeScale().subscribeVisibleLogicalRangeChange(() => requestAnimationFrame(zsYaz)); } catch (_) { } setTimeout(zsYaz, 50);
    const kapCiz = () => { try { const KP = S.kap; yer.querySelectorAll('.hct-kp').forEach(e => e.remove()); if (!KP || !KP.L.length) return;
        const P0 = ch.panes()[0].getHeight(), W0 = yer.clientWidth - 70, ts = ch.timeScale(), bs = (ts.options().barSpacing || 6);
        const min_ = bs < 5 ? 9 : bs < 8 ? 7 : 0, sira = [...KP.L].sort((a, b) => b.pr - a.pr), dolu = [];
        const AD = { 'TEPE ONAY ✓': 'TEPE ONAY', 'DİP ONAY ✓': 'DİP ONAY', 'TEPE ✓': 'TEPE ONAY', 'DİP ✓': 'DİP ONAY' };
        for (const m of sira) { if (m.pr < min_) continue; const x = ts.timeToCoordinate(m.time), q = KP.kx[m.time]; if (x == null || !q || x < 4 || x > W0) continue;
          const ust = m.position === 'aboveBar', y0 = mumS.priceToCoordinate(ust ? q.high : q.low); if (y0 == null) continue;
          const t = AD[m.text] || m.text, w = t.length * 6.2 + 24, h = 18;
          let y = null; for (let r = 0; r < 3; r++) { const yy = ust ? y0 - 14 - h - r * (h + 3) : y0 + 14 + r * (h + 3); if (yy < 2 || yy + h > P0 - 2) break;
            if (!dolu.some(d => Math.abs(d.x - x) < (d.w + w) / 2 + 2 && Math.abs(d.y - yy) < h)) { y = yy; break; } }
          if (y == null) continue; dolu.push({ x, y, w });
          const e = document.createElement('div'); e.className = 'hct-kp ' + m.ail + (m.kanit === 2 ? ' zayif' : '') + (m.color === up || /GİRİŞ|DİP|UP|^AL$/.test(t) ? ' l' : ' s'); e.style.left = Math.round(x - w / 2) + 'px'; e.style.top = Math.round(y) + 'px';
          e.innerHTML = '<b></b>' + esc(t.replace(/^[⚡❌]\s*/, '')); yer.appendChild(e); } } catch (_) { } };
    try { ch.timeScale().subscribeVisibleLogicalRangeChange(() => requestAnimationFrame(kapCiz)); } catch (_) { }
    /* 30.11 · trend bandı dolgusu (parça parça renk) — mum panelinin üstünde SVG, kaydırma/yakınlaştırmada yeniden çizilir */
    const bntCiz = () => { try { let sv = yer.querySelector('svg.hct-bnt'); const P = G.bant && S.bntP; if (!P) { if (sv) sv.remove(); return; }
      const pn = ch.panes && ch.panes()[0], el = pn && pn.getHTMLElement && pn.getHTMLElement(); if (!el) return;
      const yb = yer.getBoundingClientRect(), r = el.getBoundingClientRect(), pw = r.width - (ch.priceScale('right', 0).width ? ch.priceScale('right', 0).width() : 0);
      if (!sv) { sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('class', 'hct-bnt'); sv.style.cssText = 'position:absolute;pointer-events:none;z-index:1;overflow:hidden'; yer.appendChild(sv); }
      sv.style.left = (r.left - yb.left) + 'px'; sv.style.top = (r.top - yb.top) + 'px'; sv.setAttribute('width', Math.max(0, pw)); sv.setAttribute('height', r.height);
      const ts = ch.timeScale(), Q = [];
      P.nb.forEach((m, i) => { const w = P.nwa[i]; if (m == null || !w) return; const x = ts.timeToCoordinate(P.T[i]); if (x == null) return; const yu = mumS.priceToCoordinate(m + w), ya = mumS.priceToCoordinate(Math.max(m - w, 1e-12)); if (yu == null || ya == null) return; Q.push([x, yu, ya, P.c[i] >= m ? '63,191,149' : '155,123,255']); });
      let h = ''; for (let a = 0; a < Q.length - 1;) { let b = a + 1; while (b < Q.length - 1 && Q[b + 1][3] === Q[a + 1][3]) b++; const S_ = Q.slice(a, b + 1);
        h += `<polygon points="${S_.map(z => z[0].toFixed(1) + ',' + z[1].toFixed(1)).join(' ')} ${S_.slice().reverse().map(z => z[0].toFixed(1) + ',' + z[2].toFixed(1)).join(' ')}" fill="rgba(${Q[a + 1][3]},.13)"/>`; a = b; }
      sv.innerHTML = h; } catch (_) { } };
    try { ch.timeScale().subscribeVisibleLogicalRangeChange(() => requestAnimationFrame(bntCiz)); ch.subscribeCrosshairMove(() => requestAnimationFrame(bntCiz)); } catch (_) { } setTimeout(bntCiz, 80); setTimeout(bntCiz, 600);
    /* 🕯 HC mum rengi: imleç/dokunuş → o rengin geçmişte getirdiği (Mum Rengi Testi · sonraki 10 gün ortanca % · yükselen % · 2019-22 / 2023-26) */
    let mrK = yer.querySelector('.hct-mr'); if (!mrK) { mrK = document.createElement('div'); mrK.className = 'hct-mr'; yer.appendChild(mrK); } mrK.style.display = 'none';
    const MRI = { a: ['güçlü düşüş', 'düşüş', 'nötr', 'yükseliş', 'güçlü yükseliş'], ist: {
      a0: [-0.69, -5.47, 48, 31], a1: [-0.40, -4.37, 48, 35], a2: [0.84, -6.73, 52, 29], a3: [1.51, -2.27, 54, 44], a4: [1.06, -0.57, 52, 49],
      k0: [-1.98, -1.52, 44, 45], k1: [-2.11, -1.41, 44, 45], k2: [-5.36, -3.40, 39, 38], k3: [-2.87, -2.99, 43, 40], k4: [-7.01, -4.99, 35, 36],
      n0: [-1.91, -1.81, 44, 44], n1: [-1.69, -2.09, 45, 43], n2: [-2.37, -4.76, 45, 34], n3: [-0.41, -2.64, 49, 42], n4: [-2.39, -2.60, 45, 44] } };
    const yz = v => (v >= 0 ? '+' : '−') + '%' + Math.abs(v).toFixed(1).replace('.', ',');
    try { ch.subscribeCrosshairMove(pr => { const m = pr && pr.time != null && S.mr && S.mr[pr.time]; if (!m || !pr.point || pr.point.y > ch.panes()[0].getHeight()) { mrK.style.display = 'none'; return; }
        const r_ = m[1][0], lv = +m[1][1], x_ = MRI.ist[m[1]] || [], baslik = r_ === 'k' ? (lv === 4 ? '🟠 aşırı ısınma · kapı kapalı' : 'kapı kapalı · ' + MRI.a[lv]) : MRI.a[lv] + (r_ === 'a' ? ' · kapı açık' : '');
        mrK.innerHTML = `<i style="background:${m[0]}"></i><b>${baslik}</b><span>geçmişte sonraki 10 gün: ortanca ${yz(x_[0])} / ${yz(x_[1])} · yükselen %${x_[2]} / %${x_[3]} <small>(2019-22 / 2023-26 · taban −%1,7 / −%2,2)</small></span>`; mrK.style.display = ''; }); } catch (_) { }
    yerlestir(); requestAnimationFrame(yerlestir); setTimeout(yerlestir, 300); setTimeout(yerlestir, 900); try { (S.ro && S.ro.disconnect()); S.ro = new ResizeObserver(() => requestAnimationFrame(yerlestir)); S.ro.observe(yer); } catch (_) { }
    /* 29.11 · CANLI: sayfa görünürken 10 sn'de bir yalnız son mum (Binance spot → vadeli, olmazsa OKX) + kapanışa kalan süre */
    let kz = yer.querySelector('.hct-kz'); if (!kz) { kz = document.createElement('div'); kz.className = 'hct-kz'; yer.appendChild(kz); }
    const ADIM = S.tf === '4h' ? 14400 : S.tf === '1w' ? 604800 : 86400, AR = S.tf === '4h' ? '4h' : S.tf === '1w' ? '1w' : '1d', SY = S.sym, TF = S.tf;
    const kzCiz = () => { try { const sm = k[k.length - 1], kal = Math.max(0, sm.time + ADIM - Date.now() / 1000);
        const g = Math.floor(kal / 86400), sa = Math.floor(kal % 86400 / 3600), dk = Math.floor(kal % 3600 / 60), sn = Math.floor(kal % 60);
        kz.textContent = g ? g + 'g ' + String(sa).padStart(2, '0') + ':' + String(dk).padStart(2, '0') : String(sa).padStart(2, '0') + ':' + String(dk).padStart(2, '0') + (TEL ? '' : ':' + String(sn).padStart(2, '0'));
        const y = mumS.priceToCoordinate(sm.close); if (y == null) { kz.style.display = 'none'; return; } kz.style.display = ''; kz.style.top = (y + (TEL ? 8 : 11)) + 'px'; if (TEL) { try { kz.style.width = (ch.priceScale('right').width() - 2) + 'px'; } catch (_) { } } } catch (_) { } };
    let canliYol = null;
    const canli = async () => { if (window.PZK || SY === 'USDT.D' || document.hidden || S.sym !== SY || S.tf !== TF || !document.body.contains(yer)) return; let q = null;
      try { const yollar = r.kay === 'OKX' ? [] : (canliYol ? [canliYol] : [`https://api.binance.com/api/v3/klines?symbol=${SY}&interval=${AR}&limit=2`, `https://fapi.binance.com/fapi/v1/klines?symbol=${SY}&interval=${AR}&limit=2`]);
        for (const u of yollar) { const j = await getJ(u, 5000); if (Array.isArray(j) && j.length) { canliYol = u; q = j.map(x => ({ time: Math.floor(x[0] / 1000), open: +x[1], high: +x[2], low: +x[3], close: +x[4] })); break; } }
        if (!q) { const bar = AR === '4h' ? '4H' : AR === '1w' ? '1Wutc' : '1Dutc'; const j = await getJ(`https://www.okx.com/api/v5/market/candles?instId=${SY.replace(/USDT$/, '')}-USDT&bar=${bar}&limit=2`, 5000); const d = (j || {}).data || []; if (d.length) q = d.map(x => ({ time: Math.floor(+x[0] / 1000), open: +x[1], high: +x[2], low: +x[3], close: +x[4] })).sort((a, b) => a.time - b.time); }
      } catch (_) { }
      if (!q || S.sym !== SY || S.tf !== TF) return;
      q.forEach(m => { const sm = k[k.length - 1]; if (m.time < sm.time) return; try { mumS.update(m); } catch (_) { return; } if (m.time === sm.time) k[k.length - 1] = m; else k.push(m); });
      const f = k[k.length - 1].close; if (S.tic[SY]) { const o = S.tic[SY]; o.d = (1 + o.d / 100) * f / (o.f || f) * 100 - 100; o.f = f; try { ust(); } catch (_) { } } kzCiz(); };
    clearInterval(S.kzI); clearInterval(S.cnI); kzCiz(); S.kzI = setInterval(kzCiz, 1000); S.cnI = setInterval(canli, 10000); setTimeout(canli, 1500);
    try { ch.timeScale().subscribeVisibleLogicalRangeChange(kzCiz); ch.subscribeCrosshairMove(kzCiz); } catch (_) { }
    $('#hctL').innerHTML = `<span>${S.sym === 'USDT.D' ? 'USDT.D (Tether payı %)' : esc(S.sym.replace(/USDT$/, '')) + (window.PZK ? '' : '/USDT')} · ${r.kay} · ${S.tf.toUpperCase()}</span>` + lej.join('');
    const son = c[c.length - 1], onc = c[c.length - 2];
    if (!S.tic[S.sym]) S.tic[S.sym] = { s: S.sym, f: son, d: (son / onc - 1) * 100, b: [r.kay.toUpperCase().replace('BINANCE', 'BİNANCE')] };
    ust(); yan();
  }
  function ust() {
    const t = S.tic[S.sym] || {};
    const sb = $('#hctSt'); if (sb) { const on = yildiz().includes(S.sym); sb.dataset.yz = S.sym; sb.textContent = on ? '★' : '☆'; sb.classList.toggle('on', on); sb.setAttribute('aria-label', on ? 'İzleme listesinden çıkar' : 'İzleme listesine ekle'); }
    const ad_ = $('#hctAd'); if (ad_) ad_.textContent = S.sym.replace(/USDT$/, ''); const bo_ = $('#hctBo'); if (bo_) { const x_ = (S.liste || []).find(q => q.s === S.sym); bo_.textContent = (x_ && x_.b.length ? x_.b.join(' + ').replace('BİNANCE', 'Binance') : 'USDT'); const L_ = liste_(), i_ = L_.indexOf(S.sym); if (i_ >= 0) bo_.textContent += ` · ${i_ + 1}/${L_.length} ${S.lst && S.lst.length > 1 && S.lst.includes(S.sym) ? (S.lst.every(x => yildiz().includes(x)) ? 'favori' : 'arama') : 'yıldızlı'}`; else bo_.textContent += ' · favorilerde değil'; }
    { const L_ = liste_(), i_ = L_.indexOf(S.sym), ad = k => k == null ? '' : String(k).replace(/USDT$/, ''); if (yildiz().includes(S.sym)) S.favSon = S.sym; { const x_ = $('#hctX'); if (x_) x_.hidden = yildiz().includes(S.sym) || !yildiz().length; }
      const pv = $('#hctPv'), nx = $('#hctNx'); if (pv && nx) { const ok = L_.length > 1 || (L_.length >= 1 && i_ < 0); pv.hidden = nx.hidden = !ok; if (ok) { const a = L_[((i_ < 0 ? 0 : i_) - 1 + L_.length) % L_.length], b = L_[((i_ < 0 ? -1 : i_) + 1) % L_.length]; pv.title = 'Önceki: ' + ad(a); nx.title = 'Sonraki: ' + ad(b); } } }
    { const g = $('#hctGp'); if (g) { let h = null; try { h = window.gpHesap && gpHesap(S.sym); } catch (_) { } g.innerHTML = h && h.p != null ? `<b style="color:${h.p >= 55 ? 'var(--up,#18c08a)' : h.p >= 40 ? '#d9a43a' : 'var(--down,#e2524a)'}">${Math.round(h.p)}</b><small>30g</small>` : ''; } }
    { const pr = S.sym === 'USDT.D' ? '%' : (S.sym.match(/(USDT|USDC|FDUSD|TRY|BTC|ETH)$/) || [''])[0], sb = pr === 'TRY' ? '₺' : /USD/.test(pr) && pr !== '%' ? '$' : '';   /* 30.11 · Türker seçimi B: büyük fiyat + parite + renkli rozet */
      $('#hctF').innerHTML = `<small class="hct-sb">${sb}</small>${px(t.f)}<small class="hct-pr">${pr}</small>`; }
    { const fv_ = $('#hctFv'); if (fv_) fv_.innerHTML = '★<small style="font-size:10px;margin-left:1px">' + yildiz().length + '</small>'; }
    const d = $('#hctD'), up_ = (t.d || 0) >= 0; d.textContent = t.d == null ? '' : (up_ ? '▲ ' : '▼ ') + String(yz(t.d)).replace(/^[+−-]/, ''); d.className = 'hct-d ' + (t.d == null ? '' : up_ ? 'u' : 'n'); d.style.color = '';
    document.querySelectorAll('#grafikK [data-tf]').forEach(b => b.classList.toggle('on', b.dataset.tf === S.tf));
    const n = GOST.filter(g => g[3] && G[g[0]]).length; { const mb = $('#hctMB'); mb.innerHTML = (matchMedia('(max-width:999px)').matches ? 'Göstergeler ' : '') + (S.menu ? '▴' : '▾'); mb.title = `Göstergeler · ${n} açık`; mb.setAttribute('aria-label', `Göstergeler · ${n} açık`); mb.classList.toggle('on', !!S.menu); }
  }
  function izCiz() {
    const L = yildiz(), el = $('#hctI'); if (!el) return;
    el.innerHTML = '<h4>⭐ İZLEME LİSTEM · ' + L.length + '</h4>' + (L.length ? L.map(s => { const t = S.tic[s] || {}, p = puan(s), I = isik(s), r = I.d === 1 && I.h === 1 ? 1 : I.d === -1 && I.h === -1 ? -1 : 0;
      return `<button class="hct-z${s === S.sym ? ' sec' : ''}" data-hs="${esc(s)}"><span><i style="background:${renk(r)}"></i>${esc(s.replace(/USDT$/, ''))}</span><span style="color:${(t.d || 0) >= 0 ? 'var(--up,#18c08a)' : 'var(--down,#e2524a)'}">${yz(t.d)}</span><span style="color:${p == null ? 'inherit' : p <= 30 ? 'var(--down,#e2524a)' : p >= 70 ? 'var(--up,#18c08a)' : 'var(--ink3,#888)'}">${p == null ? '' : p}</span></button>`; }).join('') : '<div class="hct-not" style="font-size:12px;color:var(--ink3,#888);padding:6px">Henüz yıldızlı coin yok — coin kartında ☆ ile ekle.</div>')
      + '<div class="hct-not" style="font-size:10.5px;color:var(--ink3,#888);padding:8px 6px 0;line-height:1.4">nokta = 1D+4H bant ışığı · sağ = coin puanı</div>';
  }
  /* 29.11 · 📋 GÖSTERGE TABLOLARI (HC FR&FG · HC ALL · GOD MODE · BEYİN · WAR FINAL — Mac kartından, 1D) */
  const TBA = {};
  /* 29.11 · 3) 🤖 BU COİNDE LOKİ'NİN DEMO İŞLEMLERİ (açık + kapanan, lab hariç) */
  function demoKart(s) { const V_ = (window.SNL && SNL.veri && SNL.veri()) || {}; const L = (V_.L || []).filter(p => p.s === s && !String(p.grup || '').startsWith('lab'));
    if (!L.length) return '<div class="hct-k"><small>🤖 LOKİ DEMO · BU COİN</small><div style="font-size:12px;color:var(--ink3,#888);margin-top:6px">LOKİ bu coinde henüz demo işlem açmadı.</div></div>';
    const AY = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'], tr = t => { const d = new Date(t * 1000); return d.getDate() + ' ' + AY[d.getMonth()]; };
    const fz = v => v == null ? '—' : (+v).toPrecision(4).replace('.', ',');
    const sat = L.slice().sort((a, b) => b.ts - a.ts).slice(0, 12).map(p => { const sg = p.yon === 'L' ? 1 : -1, g = (p.sen && p.sen.ort) || ((p.sen && p.sen.islem || [])[0] || {}).f, kp = p.kapanis, f1 = kp ? kp.f : p.f, pc = g && f1 ? sg * (f1 / g - 1) * 100 : null;
      return `<div class="hct-dm"><span class="${sg > 0 ? 'l' : 's'}">${sg > 0 ? 'LONG' : 'SHORT'} ${p.kald || ''}x</span><span>${tr(p.ts)}${kp ? ' → ' + tr(kp.ts) : ' · açık'}</span><span class="m">${fz(g)} → ${fz(f1)}</span><b style="color:${pc == null ? 'inherit' : pc >= 0 ? '#3fbf95' : '#d9666e'}">${pc == null ? '—' : (pc >= 0 ? '+' : '−') + '%' + Math.abs(pc).toFixed(1).replace('.', ',')}</b></div>`; }).join('');
    const kap = L.filter(p => p.kapanis), kz = kap.filter(p => { const g = (p.sen && p.sen.ort) || ((p.sen && p.sen.islem || [])[0] || {}).f; return g && (p.yon === 'L' ? 1 : -1) * (p.kapanis.f / g - 1) > 0; }).length;
    return `<div class="hct-k"><small>🤖 LOKİ DEMO · BU COİN</small><div style="font-size:11.5px;color:var(--ink3,#888);margin:4px 0 6px">${L.length} işlem · ${L.length - kap.length} açık${kap.length ? ' · kapananların ' + kz + '/' + kap.length + "'ü kârda" : ''} · fiyat değişimi kaldıraçsız</div>${sat}</div>`; }
  function tabloKart(s) {
    const tb = (gvAl(s) || {}).tb; if (!tb || !tb.length) return '';
    const yonT = L => { const a = L.filter(x => x[2] === 1).length, b = L.filter(x => x[2] === 0).length; return a > b ? 1 : b > a ? 0 : null; };
    const R = v => v === 1 ? '#3fbf95' : v === 0 ? '#d9666e' : '#7c8390', Y = v => v === 1 ? 'LONG' : v === 0 ? 'SHORT' : 'NÖTR';
    const oz = tb.map(([ad, L]) => yonT(L)), nL = oz.filter(x => x === 1).length, nS = oz.filter(x => x === 0).length;
    return `<div class="hct-k hct-tb"><small>GÖSTERGE TABLOLARI · 1D</small>
      <div class="hct-tbo"><b style="color:#3fbf95">${nL} LONG</b><span>·</span><b style="color:#d9666e">${nS} SHORT</b><span>·</span><b style="color:#7c8390">${tb.length - nL - nS} nötr</b></div>
      ${tb.map(([ad, L], i) => `<details data-tba="${esc(ad)}"${TBA[ad] ? ' open' : ''}><summary><i style="background:${R(oz[i])}"></i><span>${esc(ad)}</span><em style="color:${R(oz[i])}">${Y(oz[i])}</em></summary>
        <div class="hct-tbl">${L.map(([a, v, y]) => `<div><span>${esc(a)}</span><b style="color:${y == null ? 'var(--ink2,#ccc)' : R(y)}">${esc(String(v))}</b></div>`).join('')}</div></details>`).join('')}
      <div style="font-size:10.5px;color:var(--ink3,#888);margin-top:6px;line-height:1.4">Bilgi amaçlı · test edilmiş kural değil. Demo işlemlerde kaydediliyor, Ar-Ge işe yarayıp yaramadığını ölçüyor.</div></div>`;
  }
  function yan() {
    const s = S.sym, p = puan(s), I = isik(s), X = ((D().cp || {}).L || {})[s], ad = window.CP_AD || {};
    const det = (window.__DET || {})[s] || ((D().detay || {})[s]);
    if (!det && tarandi(s) && window.__detayYukle && S.dtIs !== s) { S.dtIs = s; window.__detayYukle().then(() => { if (S.sym === s) yan(); }).catch(() => { }); }
    const ok = f => { try { return f() || ''; } catch (_) { return ''; } };
    const nd = X ? X[1].map(q => `<div style="display:flex;justify-content:space-between;font-size:12px;padding:3px 0;border-top:1px solid var(--line)"><span>${esc(ad[q[0]] || q[0])}</span><b>${q[1] > 0 ? '+' : ''}${q[1]}</b></div>`).join('') : '';
    const V = S.gv, b = x => V && x && x[V.n - 1] === '1', sat = (a, x) => `<div style="border:1px solid var(--line);border-radius:8px;padding:5px 7px;font-size:12px">${a} <b style="color:${b(x) ? 'var(--up,#18c08a)' : 'var(--down,#e2524a)'}">${b(x) ? '✓' : '✗'}</b></div>`;
    /* 30.11 · Türker: coinin özeti grafiğin ÜSTÜNDE (halka · coin puanı · duygu · HC Bant 4H·D·W) — Durum sütunundan taşındı */
    { const C_ = D().cp; const p = puan(s) != null ? puan(s) : (C_ ? 50 + (C_.pz || 0) : null);   /* 30.11 · cpBar ile aynı kaynak (listede yoksa 50 + piyasa) */
      { const et = $('#hctEt'); if (et) { if (!tarandi(s) || !window.HQETIKET) et.innerHTML = tarandi(s) ? '' : s === 'USDT.D' ? `<div class="het gr">piyasa göstergesi · USDT payı · yükselirse nakite kaçış</div>` : `<div class="het gr">taramada değil</div>`;   /* 30.11 · coin kartındaki KARAR ETİKETİ (aynı hesap) */
        else { let x; try { x = window.HQETIKET(s); } catch (_) { x = null; } et.innerHTML = x ? `<button type="button" class="het ${x[0]}">${esc(x[1])}</button><div class="het-p" hidden><b>Neden bu etiket?</b> ${esc(x[2])}<small>${esc(x[3])}</small>${x[4] || ''}<small>Yatırım tavsiyesi değildir.</small></div>` : ''; } } }
      const oz = $('#hctOz'); if (oz) { if (!tarandi(s)) oz.innerHTML = `<div style="grid-column:1/-1;font-size:12px;color:var(--ink3,#888)">Sistemin taramasında değil: puan, 30 gün ihtimali ve duygu yok · ☆ ile yıldızlarsan taramaya girer.</div>`;
      else { const fg = det && det.fg && isFinite(det.fg.deger) ? +det.fg.deger : null, pf = (((D().piyasa || {}).fg) || {}).deger, ad_ = v => v <= 30 ? 'aşırı korku' : v < 45 ? 'korku' : v <= 55 ? 'nötr' : v < 70 ? 'açgözlü' : 'aşırı açgözlü', gc = v => v < 50 ? 100 - Math.round(v) : Math.round(v);
        oz.innerHTML = ok(() => window.gpDaire && gpDaire(s)) + `<div class="oz-pu" title="Coin puanı · neden? → Durum › Puan neden"><div class="u"><span>SHORT</span><span>coin puanı <b style="color:${p == null ? 'var(--ink3,#888)' : p <= 20 ? 'var(--down,#e2524a)' : p >= 80 ? 'var(--up,#18c08a)' : 'var(--ink)'}">${p == null ? '—' : p}</b></span><span>LONG</span></div><div class="t">${p == null ? '' : `<i style="left:${Math.max(2, Math.min(98, p))}%"></i>`}</div></div>`
          + `<div class="oz-du" title="Coinin duygusu · ▲ piyasanın duygusu"><div class="u"><span>KORKU</span><span>duygu <b style="color:${fg == null ? 'var(--ink3,#888)' : fg < 45 ? 'var(--down,#e2524a)' : fg > 55 ? 'var(--up,#18c08a)' : 'var(--ink)'}">${fg == null ? '—' : ad_(fg) + ' ' + gc(fg)}</b></span><span>AÇGÖZLÜ</span></div><div class="t">${fg == null ? '' : `<i style="left:${Math.max(2, Math.min(98, fg))}%"></i>`}${isFinite(pf) ? `<em style="left:${Math.max(2, Math.min(98, pf))}%" title="piyasa">▲</em>` : ''}</div></div>`
          ; }
      const bl = $('#hctBL'); if (bl) bl.innerHTML = [['4H', I.h], ['D', I.d], ['W', I.w]].map(([a, v]) => `<span title="HC Bant ${a}"><b style="color:${renk(v)}">●</b><small>${a}</small></span>`).join(''); } }
    /* 30.11 · Türker: 5 gösterge tablosu ışığı coin adı ile fiyat arasında (dokun → ayrıntı) · geri dönüş: web/_yedek_hc_trade_v46_GERI_DONUS.js */
    { const bt = $('#hctIs'), bp = $('#hctIsP'), tb = (gvAl(s) || {}).tb;
      if (bt) { if (!tb || !tb.length) { bt.hidden = true; if (bp) bp.hidden = true; }
        else { const yT = L => { const a = L.filter(x => x[2] === 1).length, b = L.filter(x => x[2] === 0).length; return a > b ? 1 : b > a ? 0 : null; },
          Rr = v => v === 1 ? '#3fbf95' : v === 0 ? '#d9666e' : '#7c8390', Yy = v => v === 1 ? 'LONG' : v === 0 ? 'SHORT' : 'nötr',
          ks = a => { const u = String(a).toUpperCase(); return /ALL/.test(u) ? 'ALL' : /FR|FG/.test(u) ? 'FG' : /WAR/.test(u) ? 'WAR' : /SAVA/.test(u) ? 'SVŞ' : /APZ/.test(u) ? 'APZ' : u.replace(/^HC\s*/, '').slice(0, 3); };
          const oz = tb.map(([a, L]) => yT(L)); bt.hidden = false;
          bt.innerHTML = tb.map(([a], i) => `<span title="${esc(a)}"><b style="color:${Rr(oz[i])}">●</b><small>${esc(ks(a))}</small></span>`).join('');
          if (bp) bp.innerHTML = tb.map(([a, L], i) => `<div><b style="color:${Rr(oz[i])}">●</b><span>${esc(a)}</span><em>${L.length} satır · ${L.filter(x => x[2] === 1).length}↑ ${L.filter(x => x[2] === 0).length}↓</em><b style="min-width:48px;text-align:right;color:${Rr(oz[i])}">${Yy(oz[i])}</b></div>`).join(''); } } }
    $('#hctY').innerHTML = `<h4>DURUM · ${esc(s.replace(/USDT$/, ''))}</h4>
      ${det ? ok(() => window.gelBar && gelBar(s, det, 0)) : ''}
      ${ok(() => window.REHBER_KUTU ? REHBER_KUTU(s) : '')}
      ${V ? `<div class="hct-k"><small>HC FR &amp; FG</small><div style="font:700 22px var(--mono,monospace);color:#e2b84a">${V.fg ? V.fg[V.n - 1] : '—'}</div></div>
        <div class="hct-k"><button class="hct-b" data-allt="1" style="width:100%;display:flex;justify-content:space-between"><span>HC ALL tablosu</span><span>${ALLT ? 'kapat ▴' : 'aç ▾'}</span></button>
        ${ALLT ? `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-top:8px">${sat('MUM', V.sv)}${sat('MACD', V.macd)}${sat('HİST', V.hist)}${sat('G/Ç', V.gc)}${sat('APZ', V.apz)}${sat('HC ALL', V.hc)}</div><div style="font-size:11px;color:var(--ink3,#888);margin-top:6px">İLK GİRİŞ zorunlu onayları: MUM · MACD · HİST · G/Ç · APZ</div>` : ''}</div>` : ''}
      ${ok(() => tabloKart(s))}
      ${ok(() => demoKart(s))}
      ${nd ? `<details class="hct-k"><summary style="cursor:pointer;font-size:12.5px;font-weight:700">Puan neden ${p}?</summary><div style="margin-top:6px">${nd}</div></details>` : ''}
      ${tarandi(s) ? `<button class="hct-b" data-kart="${esc(s)}" style="width:100%">🧭 Coin kartını aç (strateji · rapor · LOKİ)</button>` : ''}
      <small>Geçmiş istatistik ve sistem kuralları · yatırım tavsiyesi değildir.</small>`;
  }
  async function araCiz() {
    const p = $('#hctA'); if (!S.ara || !S.fv) { const u_ = $('#grafikK .hct-ust'); u_ && u_.classList.remove('fv-ac'); } if (!S.ara) { p.hidden = true; S.fv = false; return; } p.hidden = false;
    if (S.fv) return favCiz(p);
    if (!S.liste) { p.innerHTML = '<div style="padding:14px;font-size:13px">Binance + OKX listesi alınıyor…</div>'; await listeYukle(); if (!S.ara) return; }
    /* 30.11 · Türker: arama listesinde Ada göre / Değişim % (24 sa; 2. dokunuş ters) sıralaması + ‹ Geri */
    const SR = S.sr || 'ad', q = S.q.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    const q2 = q.replace(/USDT$/, '') || q, ad_ = x => x.s.replace(/USDT$/, '').replace('.', '');
    let L = (S.liste || []).filter(x => !q || ad_(x).startsWith(q2) || ad_(x).includes(q2) || (q === 'USDT' && x.s === 'USDT.D'));
    if (SR === 'ad') L = L.slice().sort((a, b) => a.s.localeCompare(b.s));
    if (q) L = L.slice().sort((a, b) => (b.s === 'USDT.D') - (a.s === 'USDT.D') || (ad_(b) === q2) - (ad_(a) === q2) || (ad_(b).startsWith(q2)) - (ad_(a).startsWith(q2)));   /* 30.11 · tam eşleşen / başlayan üstte */
    else L = L.slice().sort((a, b) => { const x = isFinite(a.d) ? a.d : null, y = isFinite(b.d) ? b.d : null; if (x == null && y == null) return a.s.localeCompare(b.s); if (x == null) return 1; if (y == null) return -1; return SR === 'up' ? y - x : x - y; });
    L = L.slice(0, 60);
    const dt = SR === 'up' ? 'Değişim % ↓ yükselen' : SR === 'dn' ? 'Değişim % ↑ düşen' : 'Değişim %';
    const st = 'flex:1;min-height:34px;border-radius:8px;font-size:12.5px;';
    p.innerHTML = `<div style="display:flex;align-items:center;gap:8px;padding:8px 10px;border-bottom:1px solid var(--line)"><button class="hct-b" data-ak="1" style="min-height:32px;padding:2px 10px;font-weight:700" aria-label="Geri">‹ Geri</button><span style="flex:1;text-align:right;font:700 11px inherit;letter-spacing:.1em;color:var(--ink3,#888)">BİNANCE + OKX · ${(S.liste || []).length} COİN</span></div>
      <div style="display:flex;gap:8px;padding:8px 10px;border-bottom:1px solid var(--line)"><button class="hct-b" data-sr="ad" style="${st}${SR === 'ad' ? 'border-color:var(--cyan,#22d3ee);color:var(--cyan,#22d3ee)' : ''}">Ada göre sırala</button><button class="hct-b" data-sr="dg" style="${st}${SR !== 'ad' ? 'border-color:var(--cyan,#22d3ee);color:var(--cyan,#22d3ee)' : ''}">${dt}</button></div>
      <div style="padding:5px 12px;font-size:11px;color:var(--ink3,#888)">${SR === 'ad' ? 'Alfabetik (A → Z)' : SR === 'up' ? 'Son 24 saatte en çok yükselenler üstte · tekrar dokun → en çok düşenler' : 'Son 24 saatte en çok düşenler üstte · tekrar dokun → en çok yükselenler'}</div>`
      + (udSeri().length > 30 || UDY ? `<div style="display:flex;gap:6px;align-items:center;padding:8px 10px;border-bottom:1px solid var(--line)"><span style="font:700 10.5px inherit;letter-spacing:.08em;color:var(--ink3,#888)">PİYASA</span><button class="hct-b" data-hss="USDT.D" style="min-height:30px;padding:2px 10px;font-weight:700" title="Tether'in toplam kripto piyasa değerindeki payı (%) · yükselmesi genelde nakite kaçış">USDT.D</button></div>` : '')
      + (() => { const SN = (LS('cx-hct-son') || []).slice(0, 3); return !q && SN.length ? `<div style="display:flex;gap:6px;align-items:center;padding:8px 10px;border-bottom:1px solid var(--line)"><span style="font:700 10.5px inherit;letter-spacing:.08em;color:var(--ink3,#888)">SON ARAMALAR</span>${SN.map(x => `<button class="hct-b" data-hss="${esc(x)}" style="min-height:30px;padding:2px 10px;font-weight:700">${esc(x.replace(/USDT$/, ''))}</button>`).join('')}</div>` : ''; })()
      + (L.map(x => `<button class="hct-r" data-hs="${esc(x.s)}"><b>${esc(x.s.replace(/USDT$/, ''))}</b><span style="flex:1;font-size:12px;color:var(--ink3,#888)">${px(x.f)}</span><span style="font:600 12px var(--mono,ui-monospace,monospace);min-width:58px;text-align:right;color:${!isFinite(x.d) ? 'var(--ink3,#888)' : x.d >= 0 ? 'var(--up,#18c08a)' : 'var(--down,#e2524a)'}">${isFinite(x.d) ? yz(x.d) : '—'}</span>${x.b.map(b => `<em>${b}</em>`).join('')}<span style="font-size:11px;width:72px;text-align:right;color:${tarandi(x.s) ? 'var(--up,#18c08a)' : 'var(--ink3,#888)'}">${tarandi(x.s) ? '● hazır' : '◌ mumlar'}</span></button>`).join('') || '<div style="padding:14px;font-size:13px">Sonuç yok.</div>')
      + '<div style="padding:8px 12px;font-size:11px;color:var(--ink3,#888)">● hazır = sistem tarıyor (puan, ışık, kart) · ◌ = yalnız mumlar ve hızlı göstergeler</div>';
  }
  /* 30.11 · ★ FAVORİLERİM (Türker seçimi): fiyat · 24 sa · karar etiketi · 4H·D·W bant ışığı · sırala (sıram / değişim / etiket) */
  function favCiz(p) {
    const Y = yildiz(), FS = S.fs || LS('cx-hct-fs') || 'sira', sp = s => ((((window.SPX && SPX.SP) || D().sp || {})[s]) || {}).b || [];
    if (!S.liste) listeYukle().then(() => { if (S.fv && S.ara) araCiz(); }).catch(() => { });
    const et = s => { try { const E = window.HQETIKET && tarandi(s) ? window.HQETIKET(s) : null; return E ? [E[0], E[1]] : null; } catch (_) { return null; } };
    const ON = { g: 0, gy: 1, r: 2, o: 3, y: 4, b: 5, gr: 6 };
    let L = Y.map((s, i) => ({ s, i, t: S.tic[s] || {}, e: et(s), b: sp(s) }));
    if (FS === 'dg') L.sort((a, b) => (isFinite(b.t.d) ? b.t.d : -1e9) - (isFinite(a.t.d) ? a.t.d : -1e9));
    else if (FS === 'et') L.sort((a, b) => ((a.e ? ON[a.e[0]] ?? 7 : 8) - (b.e ? ON[b.e[0]] ?? 7 : 8)) || a.i - b.i);
    const st = 'flex:1;min-height:34px;border-radius:8px;font-size:12.5px;', sec_ = k => k === FS ? 'border-color:var(--cyan,#22d3ee);color:var(--cyan,#22d3ee)' : '';
    const nok = v => `<i style="width:8px;height:8px;border-radius:50%;display:inline-block;background:${v === 1 ? 'var(--up,#3fbf95)' : v === 0 ? 'var(--down,#d9666e)' : 'var(--line,#333)'}"></i>`;
    p.innerHTML = `<div style="display:flex;align-items:center;gap:8px;padding:8px 10px;border-bottom:1px solid var(--line)"><button class="hct-b" data-ak="1" style="min-height:32px;padding:2px 10px;font-weight:700">‹ Geri</button><span style="flex:1;text-align:right;font:700 11px inherit;letter-spacing:.1em;color:var(--ink3,#888)">FAVORİLERİN · ${Y.length}</span></div>
      <div style="display:flex;gap:6px;padding:8px 10px;border-bottom:1px solid var(--line)"><button class="hct-b" data-fs="sira" style="${st}${sec_('sira')}">Sıram</button><button class="hct-b" data-fs="dg" style="${st}${sec_('dg')}">Değişim %</button><button class="hct-b" data-fs="et" style="${st}${sec_('et')}">Etikete göre</button></div>`
      + (L.length ? L.map(x => `<button class="hct-r" data-hs="${esc(x.s)}" style="${x.s === S.sym ? 'background:rgba(120,140,200,.12)' : ''}"><b style="min-width:70px">${esc(x.s.replace(/USDT$/, ''))}</b><span style="flex:1;min-width:0;text-align:left"><span style="font-size:12px">${x.t.f != null ? px(x.t.f) : '—'} <span style="font:600 12px var(--mono,ui-monospace,monospace);color:${!isFinite(x.t.d) ? 'var(--ink3,#888)' : x.t.d >= 0 ? 'var(--up,#18c08a)' : 'var(--down,#e2524a)'}">${isFinite(x.t.d) ? yz(x.t.d) : ''}</span></span>${x.e ? `<br><span class="het ${x.e[0]}" style="display:inline-block;width:auto;margin-top:3px;padding:1px 8px;font-size:11px">${esc(x.e[1])}</span>` : ''}</span><span style="display:flex;gap:3px" title="Trend bandı 4H · D · W">${nok(x.b[5])}${nok(x.b[3])}${nok(x.b[6])}</span></button>`).join('')
        : '<div style="padding:14px;font-size:13px">Henüz favorin yok — bir coinde ☆ yıldıza dokun.</div>')
      + '<div style="padding:8px 12px;font-size:11px;color:var(--ink3,#888)">Noktalar: trend bandı 4H · D · W · dokun → grafik, ‹ › bu sırayla gezer</div>';
  }
  function menuCiz() {
    const p = $('#hctM'); p.hidden = !S.menu; if (!S.menu) return;
    p.innerHTML = '<div style="font:700 11px inherit;letter-spacing:.12em;color:var(--ink3,#888);margin-bottom:6px">GÖSTERGELER · AÇ / KAPAT</div>' + GOST.map(([k, ad, yer, var_]) =>
      `<label class="${var_ ? '' : 'yok'}"><input type="checkbox" data-g="${k}" ${G[k] && var_ ? 'checked' : ''} ${var_ ? '' : 'disabled'}><span style="flex:1">${ad}</span><small style="color:var(--ink3,#888)">${var_ ? yer : '2. aşama'}</small></label>`).join('')
      + '<div style="font-size:11.5px;color:var(--ink3,#888);margin-top:8px;line-height:1.45">Seçimlerin bu cihazda hatırlanır. Tablolar grafiğe çizilmez → sağdaki durum sütununa gelir.</div>';
  }
  /* 29.11 · 4) HIZLI COİN GEÇİŞİ: izleme listesinde sonraki/önceki — Mac ← → · telefon coin adının üstünde sağa/sola kaydır */
  function liste_() { return S.lst && S.lst.length > 1 && S.lst.includes(S.sym) ? S.lst : yildiz(); }
  function sonEkle(x) { const L = (LS('cx-hct-son') || []).filter(q => q !== x); L.unshift(x); LS('cx-hct-son', L.slice(0, 3)); }   /* 30.11 · aramadan açıldıysa arama sırası, yoksa yıldızlılar */
  function gec(y) { const L = liste_(); if (!L.length) return; const i = L.indexOf(S.sym); if (i < 0) S.lst = null; sec(i < 0 ? (y > 0 ? L[0] : L[L.length - 1]) : L[(i + y + L.length) % L.length]); }
  function sec(s) { { const u_ = document.querySelector('#grafikK .hct-ust'); u_ && u_.classList.remove('ara-ac'); } S.fv = false; S.sym = s; LS('cx-hct-s', s); S.ara = false; S.q = ''; const i = $('#hctQ'); if (i) i.value = ''; araCiz(); izCiz(); ciz(); }
  function kur() {
    const sec_ = $('#grafikK'); if (!sec_ || S.kur) return; S.kur = true;
    { const y_ = yildiz(); if (y_.length) S.sym = y_[0]; S.tf = '1d'; }   /* 30.11 · Türker: grafik her açılışta favorilerdeki İLK coinin GÜNLÜK grafiğiyle başlar */
    sec_.innerHTML = `<div class="hct">
      <div class="hct-ust"><div class="hct-ara"><span aria-hidden="true">🔍</span><input id="hctQ" placeholder="Binance + OKX · coin ara" aria-label="Coin ara" autocomplete="off"><div id="hctA" class="hct-pop ara" hidden></div></div>
        <div class="hct-cs"><button class="hct-b hct-nv" id="hctPv" aria-label="Önceki coin">‹</button><button class="hct-b hct-st" id="hctSt" data-yz="" aria-label="İzleme listesine ekle">☆</button><div class="hct-ad"><b id="hctAd"></b><small id="hctBo"></small></div><div class="hct-fy"><span class="hct-f" id="hctF">—</span><span class="hct-d" id="hctD"></span></div><button class="hct-b hct-nv" id="hctNx" aria-label="Sonraki coin">›</button><button class="hct-b hct-ab" id="hctAB" aria-label="Coin ara">🔍</button><button class="hct-b hct-fv" id="hctFv" aria-label="Favorilerim" title="Favorilerim">★</button><button class="hct-b hct-xx" id="hctX" aria-label="Favorilerime dön" title="Favorilerime dön" hidden>✕</button></div>
        <div class="hct-dr"><div id="hctEt"></div><button class="hct-is" id="hctIs" aria-label="Gösterge tabloları" hidden></button></div>
        <div class="hct-isp" id="hctIsP" hidden></div><div class="cm-bas hct-oz" id="hctOz"></div>
        <div class="hct-tbr"><span class="hct-bl" id="hctBL" title="HC Bant ışığı 4H · D · W"></span><button class="hct-b" data-tf="4h">4H</button><button class="hct-b" data-tf="1d">1D</button><button class="hct-b" data-tf="1w">1W</button><button class="hct-b" id="hctMB" aria-haspopup="true" aria-label="Göstergeler">▾</button><button class="hct-b" id="hctRf" aria-label="Grafiği yenile" title="Yalnız grafiği yenile">↻</button></div></div>
      <div class="hct-g"><nav class="hct-iz" id="hctI" aria-label="İzleme listesi"></nav>
        <div class="hct-orta"><div id="hctM" class="hct-pop men hct-m" hidden></div><div class="hct-cizim" id="hctC"><div class="hct-lej" id="hctL"></div></div></div>
        <aside class="hct-yan" id="hctY"></aside></div></div>`;
    sec_.addEventListener('click', e => {
      const t = e.target;
      if (t.closest('#hctSt')) { setTimeout(() => { izCiz(); ust(); }, 60); return; }
      const hss = t.closest('[data-hss]'); if (hss) { S.lst = null; sonEkle(hss.dataset.hss); sec(hss.dataset.hss); return; }
      if (t.closest('#hctX')) { S.lst = null; const Y_ = yildiz(); sec(Y_.includes(S.favSon) ? S.favSon : (Y_[0] || 'BTCUSDT')); return; }
      const hs = t.closest('[data-hs]'); if (hs && S.fv) { const fl = [...document.querySelectorAll('#hctA [data-hs]')].map(b => b.dataset.hs); S.lst = (S.fs || 'sira') === 'sira' ? null : fl; S.lstAd = null; sec(hs.dataset.hs); return; } if (hs && hs.closest('#hctA')) sonEkle(hs.dataset.hs); if (hs) { S.lst = hs.closest('#hctA') ? [...document.querySelectorAll('#hctA [data-hs]')].map(b => b.dataset.hs) : null; S.lstAd = S.lst ? 'arama' : null; sec(hs.dataset.hs); return; }
      const tf = t.closest('[data-tf]'); if (tf) { S.tf = tf.dataset.tf; LS('cx-hct-tf', S.tf); ciz(); return; }
      if (t.closest('#hctRf')) { const b_ = $('#hctRf'); b_.disabled = true; b_.style.opacity = '.5'; (async () => { try { S.liste = null; if (window.SNL && SNL.yukle) await SNL.yukle(); await ciz(true); listeYukle().then(() => { izCiz(); ust(); }); } finally { b_.disabled = false; b_.style.opacity = ''; } })(); return; }
      if (t.closest('#hctMB')) { S.menu = !S.menu; menuCiz(); ust(); return; }
      if (t.closest('#hctPv')) { gec(-1); return; } if (t.closest('#hctNx')) { gec(1); return; }
      if (t.closest('#hctDB')) { const u_ = t.closest('.hct-ust'), a_ = !u_.classList.contains('dac'); u_.classList.toggle('dac', a_); const b_ = t.closest('#hctDB'); b_.textContent = 'Durum ' + (a_ ? '▴' : '▾'); b_.setAttribute('aria-expanded', a_); return; }
      if (t.closest('#hctIs')) { const bp = $('#hctIsP'); if (bp) bp.hidden = !bp.hidden; return; }
      if (t.closest('#hctFv')) { S.fv = !(S.ara && S.fv); S.ara = S.fv; { const u_ = t.closest('.hct-ust'); u_.classList.remove('ara-ac'); u_.classList.toggle('fv-ac', S.fv); } araCiz(); return; }
      { const fs_ = t.closest('[data-fs]'); if (fs_) { S.fs = fs_.dataset.fs; LS('cx-hct-fs', S.fs); araCiz(); return; } }
      if (t.closest('#hctAB')) { S.fv = false; const u_ = t.closest('.hct-ust'); const ac_ = !u_.classList.contains('ara-ac'); u_.classList.toggle('ara-ac', ac_); if (ac_) { const q_ = $('#hctQ'); setTimeout(() => q_ && q_.focus(), 30); } else { S.ara = false; araCiz(); } return; }
      if (t.closest('[data-ak]')) { S.ara = false; araCiz(); { const u_ = $('#grafikK .hct-ust'); u_ && u_.classList.remove('ara-ac'); } return; }
      { const r_ = t.closest('[data-sr]'); if (r_) { S.sr = r_.dataset.sr === 'ad' ? 'ad' : (S.sr === 'up' ? 'dn' : 'up'); araCiz(); return; } }
      if (t.closest('[data-allt]')) { ALLT = !ALLT; yan(); return; }
      { const sm = t.closest('[data-tba] > summary'); if (sm) { const d_ = sm.parentNode; setTimeout(() => { TBA[d_.dataset.tba] = d_.open; }, 0); } }
      const kr = t.closest('[data-kart]'); if (kr) { try { window.__coinAc(kr.dataset.kart, 'strateji'); } catch (_) { } return; }
      if (!t.closest('.hct-pop') && !t.closest('#hctQ')) { if (S.menu) { S.menu = false; menuCiz(); } if (S.ara) { S.ara = false; araCiz(); } }
    });
    sec_.addEventListener('change', e => { const g = e.target.closest('[data-g]'); if (g) { G[g.dataset.g] = g.checked; LS('cx-hct-g2', G); ciz(); } });
    ust();
    addEventListener('keydown', e => { const g_ = $('#grafikK'); if (!g_ || !g_.offsetParent || e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName || '') || (e.target || {}).isContentEditable) return;
      if (document.querySelector('#cmodal.on, #cmodal[open], .hct-pop:not([hidden])')) return; if (e.key === 'ArrowRight') { gec(1); e.preventDefault(); } else if (e.key === 'ArrowLeft') { gec(-1); e.preventDefault(); } });
    { const ad_ = $('#hctAd'), f_ = $('#hctF'); [ad_, f_].forEach(el => { if (!el) return; let x0 = null, y0 = null; el.style.touchAction = 'pan-y';
        el.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
        el.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) gec(dx < 0 ? 1 : -1); }, { passive: true }); }); }
    try { new MutationObserver(() => izCiz()).observe($('#hctSt'), { childList: true, characterData: true, subtree: true }); } catch (_) { }   /* ☆ HQ'nun yıldız işleyicisi (data-yz) değiştirince liste tazelenir */
    const q = $('#hctQ');
    q.addEventListener('focus', () => { S.fv = false; S.ara = true; araCiz(); });
    q.addEventListener('input', () => { S.q = q.value; S.ara = true; araCiz(); });
    q.addEventListener('keydown', e => { if (e.key === 'Enter') { const b = $('#hctA [data-hs]'); if (b) sec(b.dataset.hs); } if (e.key === 'Escape') { S.ara = false; araCiz(); q.blur(); } });
  }
  addEventListener('cxfiyat', () => { const C = window.CXF || {}; const F = C.F || {}, DG = C.DG || {}; Object.keys(S.tic).forEach(k => { if (F[k] && k !== S.sym) { S.tic[k].f = F[k]; if (isFinite(DG[k])) S.tic[k].d = DG[k]; } }); if (S.fv && S.ara) araCiz(); });   /* 30.11 · canlı fiyat (HQ ortak 12 sn) → favori listesi */
  window.HCT = {
    async ac() { kur(); if (window.PZK) { const M_ = D().mum || {}; if (!M_[S.sym]) S.sym = yildiz().find(s => M_[s]) || Object.keys(M_)[0] || S.sym; } izCiz(); ciz(); try { if (window.SNL && SNL.yukle) { const o_ = gvAl(S.sym); await SNL.yukle(); if (!o_ && gvAl(S.sym)) ciz(); } } catch (_) { } try { await listeYukle(); izCiz(); ust(); } catch (_) { } },
    git(s) { if (!S.kur) kur(); sec(s); },
    async on() { try { if (!window.HCG || !(await HCG.yukle())) return; const y_ = yildiz(), s_ = y_[0] || S.sym || 'BTCUSDT'; await mumH(s_, '1d', false); if (/USDT$/.test(s_)) gvgYukle(s_).catch(() => { }); } catch (_) { } },   /* 30.11 · HQ açılınca arka planda: kütüphane + ilk coinin mumları */
    async tb(s) { let t = (gvAl(s) || {}).tb; if (!t) { try { await gvgYukle(s); } catch (_) { } t = (gvAl(s) || {}).tb; } return t || null; }   /* 30.11 · HQ coin kartı 5 ışık */
  };
})();
