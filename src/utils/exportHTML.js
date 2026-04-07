import { C } from './constants'

/**
 * Generate a standalone HTML file for the trip presentation.
 *
 * @param {object} trip - The full trip data object
 * @param {object|null} routeGeoJSON - GeoJSON geometry of the calculated route
 * @returns {string} Complete HTML document as a string
 */
export function generateExportHTML(trip, routeGeoJSON) {
  const stepsJSON = JSON.stringify(trip.steps)
  const routeData = routeGeoJSON ? JSON.stringify(routeGeoJSON) : 'null'
  const firstLieu = trip.steps[0]?.lieu || 'le départ'

  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${trip.title}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;1,300&family=Jost:wght@200;300;400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css"/>
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Jost',sans-serif;background:#0a0e1a;overflow:hidden}
.root{width:100vw;height:100vh;position:relative}
#map{position:absolute;inset:0}
.map-title{position:absolute;top:3%;left:3%;z-index:20;pointer-events:none;background:rgba(10,14,26,0.85);padding:10px 16px;border-radius:5px;border-left:3px solid #5b9bd5}
.mt-label{font-size:10px;letter-spacing:0.25em;text-transform:uppercase;color:rgba(140,180,230,0.6);font-weight:200;margin-bottom:3px}
.mt-name{font-family:'Cormorant Garamond',serif;font-style:italic;font-size:clamp(20px,3vw,36px);color:#deeaff;font-weight:300;line-height:1}
.mt-date{font-size:9px;letter-spacing:0.16em;text-transform:uppercase;color:rgba(140,180,230,0.4);font-weight:200;margin-top:4px}
.km-box{position:absolute;bottom:4%;left:3%;z-index:20;pointer-events:none;background:rgba(10,14,26,0.85);padding:8px 14px;border-radius:5px}
.km-num{font-family:'Cormorant Garamond',serif;font-size:clamp(22px,3.2vw,40px);color:#5b9bd5;font-weight:300;line-height:1}
.km-label{font-size:8px;letter-spacing:0.18em;text-transform:uppercase;color:rgba(255,255,255,0.3);font-weight:200}
.legend{position:absolute;bottom:4%;right:3%;z-index:20;background:rgba(10,14,26,0.85);padding:8px 14px;border-radius:5px;display:flex;flex-direction:column;gap:6px;align-items:flex-end}
.leg-row{display:flex;align-items:center;gap:8px}
.leg-dot{width:10px;height:10px;border-radius:50%;border:1.5px solid;background:rgba(10,14,26,0.9)}
.leg-txt{font-size:8px;letter-spacing:0.12em;text-transform:uppercase;color:rgba(255,255,255,0.35);font-weight:200}
.dp{position:absolute;top:0;right:0;bottom:0;width:32%;min-width:300px;background:rgba(8,12,22,0.97);border-left:1px solid rgba(91,155,213,0.2);z-index:30;display:flex;flex-direction:column;transform:translateX(100%);transition:transform 0.4s cubic-bezier(0.4,0,0.2,1)}
.dp.open{transform:translateX(0)}
.dp-close{position:absolute;top:12px;right:14px;z-index:5;background:none;border:none;color:rgba(255,255,255,0.35);font-size:18px;cursor:pointer;font-family:inherit}
.dp-close:hover{color:#5b9bd5}
.dp-photo{position:relative;height:28%;overflow:hidden;flex-shrink:0}
.dp-photo img{width:100%;height:100%;object-fit:cover;filter:brightness(0.75)}
.dp-photo-ov{position:absolute;bottom:0;left:0;right:0;padding:20px 24px 14px;background:linear-gradient(transparent,rgba(8,12,22,0.95))}
.dp-lieu{font-family:'Cormorant Garamond',serif;font-style:italic;font-size:clamp(18px,2.4vw,28px);color:#fff;font-weight:300}
.dp-pays{font-size:10px;letter-spacing:0.16em;text-transform:uppercase;color:rgba(255,255,255,0.4);margin-top:3px;font-weight:200}
.dp-body{padding:20px 24px;flex:1;display:flex;flex-direction:column;gap:12px;overflow-y:auto}
.dp-date{font-size:10px;letter-spacing:0.18em;text-transform:uppercase;color:rgba(91,155,213,0.8);font-weight:200}
.dp-title{font-family:'Cormorant Garamond',serif;font-size:clamp(15px,1.8vw,22px);color:#deeaff;font-weight:300;line-height:1.3}
.dp-desc{font-size:12px;color:rgba(255,255,255,0.4);font-weight:200;line-height:1.8;letter-spacing:0.02em}
.dp-hotel{font-size:11px;color:#e8a838;background:rgba(232,168,56,0.08);padding:6px 10px;border-radius:4px;border:1px solid rgba(232,168,56,0.2)}
.dp-km-val{font-family:'Cormorant Garamond',serif;font-size:clamp(20px,2.4vw,28px);color:#5b9bd5;font-weight:300}
.dp-km-sub{font-size:9px;letter-spacing:0.14em;text-transform:uppercase;color:rgba(255,255,255,0.25);font-weight:200}
.dp-tags{display:flex;flex-wrap:wrap;gap:6px}
.dp-tag{font-size:10px;letter-spacing:0.08em;text-transform:uppercase;padding:3px 8px;border-radius:2px;background:rgba(91,155,213,0.1);color:rgba(91,155,213,0.7);border:0.5px solid rgba(91,155,213,0.25)}
.dp-act{margin-top:10px;border-top:1px solid rgba(91,155,213,0.3);padding-top:10px}
.dp-act-title{font-size:10px;font-weight:400;color:#5b9bd5;text-transform:uppercase;letter-spacing:0.1em;margin-bottom:6px}
.dp-act li{font-size:11px;color:#c9d8ec;padding-left:14px;position:relative;margin-bottom:4px;line-height:1.5;list-style:none}
.dp-act li::before{content:"•";position:absolute;left:0;color:#5b9bd5}
::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:rgba(91,155,213,0.2);border-radius:10px}
</style>
</head>
<body>
<div class="root">
<div id="map"></div>
<div class="map-title">
  <div class="mt-label">${trip.subtitle}</div>
  <div class="mt-name">${trip.title}</div>
  <div class="mt-date">${trip.dates} · ${trip.totalKm}</div>
</div>
<div class="km-box">
  <div class="km-num" id="km-display">— km</div>
  <div class="km-label" id="km-label">Cliquez sur une étape</div>
</div>
<div class="legend">
  <div class="leg-row"><div class="leg-dot" style="border-color:#5b9bd5"></div><div class="leg-txt">Nuitée</div></div>
  <div class="leg-row"><div class="leg-dot" style="border-color:#e8a838"></div><div class="leg-txt">Halte</div></div>
  <div class="leg-row"><div class="leg-dot" style="border-color:#7ecfa0"></div><div class="leg-txt">Visite</div></div>
</div>
<div class="dp" id="dp">
  <button class="dp-close" onclick="closePanel()">✕</button>
  <div class="dp-photo"><img id="dp-img" src="" alt=""/><div class="dp-photo-ov"><div class="dp-lieu" id="dp-lieu"></div><div class="dp-pays" id="dp-pays"></div></div></div>
  <div class="dp-body">
    <div class="dp-date" id="dp-date"></div>
    <div class="dp-title" id="dp-title"></div>
    <div class="dp-desc" id="dp-desc"></div>
    <div id="dp-hotel-wrap" style="display:none"><div class="dp-hotel" id="dp-hotel"></div></div>
    <div><div class="dp-km-val" id="dp-km"></div><div class="dp-km-sub" id="dp-kmsub"></div></div>
    <div class="dp-tags" id="dp-tags"></div>
    <div class="dp-act" id="dp-act" style="display:none"><div class="dp-act-title">Activités recommandées</div><ul id="dp-act-list"></ul></div>
  </div>
</div>
</div>
<script src="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js"><\/script>
<script>
const KEY='${trip.mapTilerKey}';
const steps=${stepsJSON};
const typeColors={nuitee:'#5b9bd5',halte:'#e8a838',visite:'#7ecfa0'};
const routeData=${routeData};

const map=new maplibregl.Map({container:'map',style:'https://api.maptiler.com/maps/dataviz-dark/style.json?key='+KEY,center:[3.8,44.2],zoom:5.5,attributionControl:false});
map.addControl(new maplibregl.NavigationControl(),'top-right');

map.on('load',function(){
  if(routeData){
    map.addSource('route',{type:'geojson',data:{type:'Feature',geometry:routeData}});
    map.addLayer({id:'route-line',type:'line',source:'route',paint:{'line-color':'#5b9bd5','line-width':2.5,'line-opacity':0.8}});
  }
  steps.forEach(function(s,i){
    var c=typeColors[s.type]||'#5b9bd5';
    var sz=s.type==='nuitee'?16:s.type==='visite'?12:9;
    var el=document.createElement('div');
    el.style.cssText='width:'+sz+'px;height:'+sz+'px;border-radius:50%;background:#0a0e1a;border:2px solid '+c+';cursor:pointer;box-shadow:0 0 8px '+c+'66;position:relative;';
    if(s.type==='nuitee'){
      var inn=document.createElement('div');
      inn.style.cssText='position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:'+(sz*0.4)+'px;height:'+(sz*0.4)+'px;border-radius:50%;background:'+c+';';
      el.appendChild(inn);
    }
    el.addEventListener('click',function(){openPanel(i);});
    new maplibregl.Marker({element:el}).setLngLat([s.lng,s.lat]).addTo(map);
    if(s.pois){
      s.pois.forEach(function(p){
        var pe=document.createElement('div');
        pe.style.cssText='width:7px;height:7px;border-radius:50%;background:'+c+';opacity:0.6;cursor:pointer;';
        pe.title=p.name;
        new maplibregl.Marker({element:pe}).setLngLat([p.lng,p.lat]).addTo(map);
      });
    }
  });
});

var kmCur=0,kmAn=null;
function animateKm(t){
  clearInterval(kmAn);var s=kmCur,d=t-s,n=40,st=0;
  document.getElementById('km-label').textContent='km depuis ${firstLieu}';
  kmAn=setInterval(function(){st++;kmCur=Math.round(s+d*(st/n));document.getElementById('km-display').textContent=kmCur.toLocaleString('fr-FR')+' km';if(st>=n)clearInterval(kmAn);},18);
}

function openPanel(i){
  var s=steps[i];
  document.getElementById('dp-img').src=s.img;
  document.getElementById('dp-lieu').textContent=s.lieu;
  document.getElementById('dp-pays').textContent=s.pays;
  document.getElementById('dp-date').textContent=s.date;
  document.getElementById('dp-title').textContent=s.title;
  document.getElementById('dp-desc').textContent=s.desc;
  document.getElementById('dp-km').textContent=s.km;
  document.getElementById('dp-kmsub').textContent=s.kmsub;
  document.getElementById('dp-tags').innerHTML=(s.tags||[]).map(function(t){return '<span class="dp-tag">'+t+'</span>';}).join('');
  var hw=document.getElementById('dp-hotel-wrap');
  if(s.hotel){hw.style.display='block';document.getElementById('dp-hotel').textContent='🏨 '+s.hotel;}else{hw.style.display='none';}
  var aw=document.getElementById('dp-act');var al=document.getElementById('dp-act-list');
  if(s.activities&&s.activities.length){aw.style.display='block';al.innerHTML=s.activities.map(function(a){return '<li>'+a+'</li>';}).join('');}else{aw.style.display='none';}
  document.getElementById('dp').classList.add('open');
  animateKm(s.kmTotal);
  map.flyTo({center:[s.lng,s.lat],zoom:s.pois&&s.pois.length?13:8,duration:1200});
}

function closePanel(){
  document.getElementById('dp').classList.remove('open');
  map.flyTo({center:[3.8,44.2],zoom:5.5,duration:1000});
  document.getElementById('km-display').textContent='— km';
  document.getElementById('km-label').textContent='Cliquez sur une étape';
}
<\/script>
</body>
</html>`
}
