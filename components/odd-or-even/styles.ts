// Scoped styles for the School TV cricket broadcast (all classes prefixed oe-).
export const OE_CSS = `
.oe-tv{position:relative;overflow:hidden;border:3px solid #111;border-radius:14px;color:#fff;
  font-family:var(--f-oswald),'Oswald','Arial Narrow',sans-serif;padding:42px 10px 0;
  background:repeating-linear-gradient(180deg,#2b6e2f 0 36px,#276829 36px 72px);box-shadow:0 6px 0 rgba(0,0,0,.35)}
.oe-tv::after{content:"";position:absolute;inset:0;pointer-events:none;z-index:30;
  background:repeating-linear-gradient(180deg,rgba(0,0,0,.13) 0 1px,transparent 1px 3px)}
.oe-bug{position:absolute;right:10px;top:10px;display:flex;gap:5px;font-weight:700;font-size:14px;letter-spacing:1px;z-index:20}
.oe-bug .lg{background:#f7f7f2;color:var(--tv-navy);padding:0 6px;border-radius:3px}
.oe-bug .lv{background:var(--tv-red);color:#fff;padding:0 6px;border-radius:3px}
.oe-bug .lv i{font-style:normal;animation:oeBlink 1.2s steps(2,start) infinite}
.oe-chan{position:absolute;left:10px;top:12px;font-weight:700;font-size:13px;letter-spacing:1px;color:var(--tv-gold);z-index:20}
.oe-strip{display:inline-flex;align-items:stretch;font-weight:700;text-transform:uppercase;box-shadow:0 3px 0 rgba(0,0,0,.4);font-size:13px;letter-spacing:.5px}
.oe-strip>*{padding:2px 8px;display:flex;align-items:center}
.oe-n{background:var(--tv-navy);color:#fff}.oe-g{background:var(--tv-gold);color:var(--tv-navy)}
.oe-w{background:#f7f7f2;color:var(--tv-navy)}.oe-r{background:var(--tv-red);color:#fff}
.oe-btn{border:0;font-family:inherit;font-weight:700;letter-spacing:1px;text-transform:uppercase;padding:10px 14px;font-size:17px;
  box-shadow:0 3px 0 rgba(0,0,0,.5);touch-action:manipulation;user-select:none;-webkit-user-select:none;border-radius:2px}
.oe-btn:active:not(:disabled){transform:translateY(2px);box-shadow:0 1px 0 rgba(0,0,0,.5)}
.oe-btn:disabled{opacity:.55;cursor:default}
.oe-hands{position:relative;display:flex;justify-content:space-around;align-items:flex-end;height:150px}
.oe-pop{position:absolute;left:0;right:0;top:36px;text-align:center;z-index:10;pointer-events:none;animation:oePop 1.1s ease-out both}
.oe-pop.stay{animation:oePopIn .4s ease-out both}
.oe-pop span{display:inline-block;font-size:32px;font-weight:700;padding:0 14px;box-shadow:0 4px 0 rgba(0,0,0,.45)}
.oe-names{display:flex;justify-content:space-between;gap:6px;position:relative;z-index:2;margin-top:2px}
.oe-card{margin-top:12px;box-shadow:0 4px 0 rgba(0,0,0,.35)}
.oe-card .hd{display:flex;justify-content:space-between;gap:8px;padding:4px 10px;font-weight:700;font-size:14px;letter-spacing:.5px;text-transform:uppercase}
.oe-card .sc{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:4px 10px}
.oe-big{font-size:40px;font-weight:700;line-height:1}
.oe-big small{font-size:16px;font-weight:600;margin-left:6px}
.oe-need{font-size:14px;font-weight:600;text-align:right;line-height:1.25;text-transform:uppercase}
.oe-over{display:flex;gap:5px;padding:4px 10px;font-weight:700;align-items:center;font-size:14px;flex-wrap:wrap}
.oe-chip{min-width:22px;text-align:center;padding:0 5px}
.oe-chip.dim{opacity:.4;background:transparent;color:#fff}
.oe-nums{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin-top:12px}
.oe-nums .oe-btn{font-size:26px;padding:0;min-height:54px}
.oe-clock{height:8px;background:var(--tv-navy);margin-top:8px}
.oe-clock i{display:block;height:100%;width:100%;background:var(--tv-red);transform-origin:left}
.oe-clock i.run{animation:oeShrink 1.5s linear forwards}
.oe-clock i.idle{opacity:.35}
.oe-twists{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:10px;min-height:34px}
.oe-twists .oe-btn{font-size:14px;padding:6px 10px}
.oe-tag{font-weight:700;font-size:13px;padding:3px 8px;letter-spacing:1px;text-transform:uppercase}
.oe-tag.blink{animation:oeBlink 1s steps(2,start) infinite}
.oe-sub{text-align:center;font-family:var(--font-hand);font-weight:400;font-size:14px;line-height:1.3;color:#e4f0df;
  text-shadow:0 1px 2px #000;min-height:36px;margin:12px 4px 0;opacity:.9}
.oe-status{margin-top:2px;padding:6px 10px 7px;box-shadow:0 4px 0 rgba(0,0,0,.4);text-align:center}
.oe-status.bat{background:var(--tv-gold);color:var(--tv-navy)}
.oe-status.bowl{background:var(--tv-navy);color:#fff;border-bottom:4px solid var(--tv-gold)}
.oe-status .big{font-size:30px;font-weight:700;line-height:1.05;text-transform:uppercase;letter-spacing:1px}
.oe-status .sit{font-size:19px;font-weight:600;line-height:1.2;margin-top:2px}
.oe-status .ex{font-size:12px;opacity:.75;letter-spacing:.5px;text-transform:uppercase;margin-top:2px}
.oe-res{margin-top:10px;padding:6px 10px;text-align:center;font-size:20px;font-weight:700;line-height:1.2;background:rgba(11,31,107,.85);color:#fff;min-height:38px}
.oe-res.good{background:var(--tv-gold);color:var(--tv-navy)}
.oe-res.bad{background:var(--tv-red);color:#fff}
.oe-hint{font-size:13px;line-height:1.3;margin:6px 0;opacity:.9}
.oe-teams .tr{display:grid;grid-template-columns:56px 1fr auto;align-items:center;gap:8px;padding:5px 10px;background:#f7f7f2;color:var(--tv-navy);border-top:2px solid #dfe3ef}
.oe-teams .tr.on{background:#fff4c2}
.oe-teams .nm{font-size:22px;font-weight:700;text-transform:uppercase}
.oe-teams .st{font-size:13px;text-transform:uppercase;letter-spacing:.5px;opacity:.75}
.oe-teams .tr.on .st{opacity:1;color:var(--tv-red);font-weight:700}
.oe-teams .rs{font-size:28px;font-weight:700;line-height:1}
.oe-teams .rs small{font-size:13px;font-weight:600;margin-left:5px}
.oe-head{font-weight:700;text-transform:uppercase;line-height:1;letter-spacing:1px}
.oe-bigcard .body{padding:12px 12px 14px}
.oe-bigcard .body p{margin:8px 0}
.oe-final{text-align:center;padding:14px 8px 12px;margin-top:4px;box-shadow:0 5px 0 rgba(0,0,0,.4)}
.oe-final .oe-head{font-size:64px;animation:oePopIn .5s ease-out both}
.oe-final .mg{font-size:18px;font-weight:600;margin-top:6px}
.oe-final.win{background:var(--tv-gold);color:var(--tv-navy)}
.oe-final.loss{background:var(--tv-red);color:#fff}
.oe-final.tie{background:#f7f7f2;color:var(--tv-navy)}
.oe-ticker{display:flex;height:30px;margin:14px -10px 0;font-size:13px;font-weight:600;text-transform:uppercase;letter-spacing:.5px}
.oe-ticker .tag{background:var(--tv-red);padding:0 10px;display:flex;align-items:center}
.oe-ticker .run{flex:1;overflow:hidden;background:var(--tv-navy);display:flex;align-items:center;white-space:nowrap}
.oe-ticker .run span{display:inline-block;padding-left:100%;animation:oeMarq 22s linear infinite}
.oe-title{font-size:46px;font-weight:700;line-height:.95;text-transform:uppercase}
.oe-title span{color:var(--tv-gold)}
.oe-kicker{font-size:13px;color:#cfe3c9;letter-spacing:1px;margin-top:4px;text-transform:uppercase}
.oe-panel{background:#f7f7f2;color:var(--tv-navy);margin-top:14px;box-shadow:0 4px 0 rgba(0,0,0,.35)}
.oe-panel .hd{background:var(--tv-navy);color:#fff;padding:4px 10px;font-weight:700;font-size:14px;letter-spacing:1px;border-bottom:3px solid var(--tv-gold);text-transform:uppercase}
.oe-opt{display:flex;justify-content:space-between;align-items:baseline;gap:8px;width:100%;padding:11px 12px;border:0;border-top:2px solid #dfe3ef;
  background:transparent;font-family:inherit;text-align:left;font-size:19px;font-weight:700;color:var(--tv-navy);text-transform:uppercase;touch-action:manipulation}
.oe-opt:first-of-type{border-top:0}
.oe-opt small{font-weight:400;font-size:13px;text-transform:none;text-align:right}
.oe-opt.on{background:var(--tv-gold)}
.oe-row{display:flex;gap:8px;margin-top:12px}
.oe-row>*{flex:1}
.oe-mid{text-align:center;margin-top:14px}
.oe-tbl{width:100%;border-collapse:collapse;font-size:15px}
.oe-tbl td{padding:5px 10px;border-top:2px solid #dfe3ef;vertical-align:top}
.oe-tbl td:last-child{text-align:right;white-space:nowrap}
.oe-log{display:flex;flex-wrap:wrap;gap:3px;margin-top:3px}
.oe-log b{font-size:12px;min-width:18px;text-align:center;padding:0 3px;background:#e4e8f4}
.oe-log b.w{background:var(--tv-red);color:#fff}.oe-log b.f{background:var(--tv-gold)}
.oe-reward{background:#fff69a;color:var(--ink);font-family:var(--font-hand);padding:10px 12px;margin-top:14px;box-shadow:1px 3px 6px rgba(0,0,0,.25);transform:rotate(-1deg)}
.oe-reward b{font-family:var(--font-head);font-weight:400;font-size:24px}
@keyframes oeShrink{from{transform:scaleX(1)}to{transform:scaleX(0)}}
@keyframes oeBlink{to{visibility:hidden}}
@keyframes oeMarq{to{transform:translateX(-100%)}}
@keyframes oePop{0%{transform:scale(.4);opacity:0}22%{transform:scale(1.12);opacity:1}38%{transform:scale(1)}80%{opacity:1}100%{opacity:0;transform:translateY(-12px)}}
@keyframes oePopIn{0%{transform:scale(.4);opacity:0}60%{transform:scale(1.1);opacity:1}100%{transform:scale(1)}}
@media (prefers-reduced-motion:reduce){.oe-ticker .run span{animation:none;padding-left:10px}.oe-pop{animation:none}}
/* ---- calm match screen: a clean 90s DD score graphic ---- */
.oe-tv.calm{padding:12px 12px 14px;background:#245c27}
.oe-tv::after{display:none}
.oe-status{margin:0;padding:8px 10px;box-shadow:none;text-align:center;border-radius:2px}
.oe-status.bat{background:var(--tv-gold);color:var(--tv-navy);border:0}
.oe-status.bowl{background:var(--tv-navy);color:#fff;border:0}
.oe-status .big{font-size:28px;font-weight:700;line-height:1.05;text-transform:uppercase;letter-spacing:1px}
.oe-status .sit{font-size:18px;font-weight:600;line-height:1.2;margin-top:2px}
.oe-score{margin-top:12px;background:#f7f7f2;color:var(--tv-navy);border-radius:2px;overflow:hidden}
.oe-score .hd{display:flex;justify-content:space-between;padding:3px 10px;background:var(--tv-navy);color:#fff;font-size:13px;font-weight:600;letter-spacing:1px;text-transform:uppercase}
.oe-score .hd span:last-child{color:var(--tv-gold)}
.oe-score .tr{display:flex;align-items:center;gap:8px;padding:5px 10px;border-left:6px solid transparent;flex-wrap:wrap}
.oe-score .tr+.tr{border-top:1px solid #dfe3ef}
.oe-score .tr.you{border-left-color:var(--tv-gold)}
.oe-score .tr.cpu{border-left-color:var(--tv-navy)}
.oe-score .nm{width:42px;font-size:18px;font-weight:700;text-transform:uppercase}
.oe-score .rs{font-size:24px;font-weight:700;line-height:1;min-width:44px}
.oe-score .bl{font-size:13px;opacity:.7}
.oe-score .tr:not(.on) .rs,.oe-score .tr:not(.on) .nm{opacity:.75}
.oe-score .dots{margin-left:auto;display:flex;gap:2px}
.oe-score .dots i{font-style:normal;width:16px;height:16px;border-radius:50%;border:1.5px solid #b9c0d6;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;line-height:1}
.oe-score .dots i.r{background:var(--tv-navy);border-color:var(--tv-navy);color:#fff}
.oe-score .dots i.w{background:var(--tv-red);border-color:var(--tv-red);color:#fff}
.oe-duel{display:flex;justify-content:center;align-items:flex-end;gap:18px;margin-top:14px}
.oe-duel .vs{font-size:18px;font-weight:600;opacity:.6;align-self:center;text-transform:uppercase}
.oe-hb{display:flex;flex-direction:column;align-items:center;width:112px}
.oe-hb .badge{width:46px;height:46px;border-radius:50%;margin-top:-18px;position:relative;display:flex;align-items:center;justify-content:center;font-size:28px;font-weight:700;border:3px solid #f7f7f2}
.oe-hb .badge.you{background:var(--tv-gold);color:var(--tv-navy)}
.oe-hb .badge.cpu{background:var(--tv-navy);color:#fff}
.oe-hb .who{font-size:13px;font-weight:600;letter-spacing:1px;text-transform:uppercase;margin-top:2px;opacity:.85}
.oe-res{margin-top:10px;padding:7px 10px;text-align:center;font-size:20px;font-weight:700;line-height:1.2;background:#f7f7f2;color:var(--tv-navy);min-height:40px;border-radius:2px}
.oe-res.wait{background:transparent;color:#fff;font-size:17px;font-weight:600}
.oe-res.good{background:var(--tv-gold);color:var(--tv-navy)}
.oe-res.bad{background:var(--tv-red);color:#fff}
.oe-res.pop{animation:oeBump .35s ease-out}
@keyframes oeBump{0%{transform:scale(.85)}60%{transform:scale(1.05)}100%{transform:scale(1)}}
.oe-clock{height:6px;margin-top:12px;background:rgba(0,0,0,.3)}
.oe-clock i{background:var(--tv-gold)}
.oe-clock i.idle{opacity:.25}
.oe-nums{margin-top:8px;gap:6px}
.oe-nums .oe-num{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:66px;padding:4px 0 6px!important}
.oe-num .v{font-size:26px;line-height:1}
.oe-twists{min-height:0;margin-top:12px}
.oe-twists .oe-btn{font-size:14px;padding:8px 10px;flex:1}
.oe-btn{box-shadow:0 2px 0 rgba(0,0,0,.35)}
`;
