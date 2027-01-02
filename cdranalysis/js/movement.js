(() => {
  'use strict';
  window.CDRMovementFactory = function(ctx){
    const {$,state,localDateKey,haversineKm,fmtInt,fmtDur,dtFmt,dateFmt,escapeHtml,escAttr,mapLink,incidentDateTime,showStatus,timeMins,withinNight,imeiKey,fillSelect,uniq,switchTab,setSubjectEventScope,recordsForImei}=ctx;
    let movementMap=null, movementLayer=null, movementHeatLayer=null, movementTileLayer=null, movementCanvasRenderer=null;
    let movementArrowLayer=null, movementArrowSegments=[];
    let movementTowerCounts=[];
    let movementPlaybackMarker=null, movementStartMarker=null, movementEndMarker=null, movementBounds=null;
    let movementPlaybackRows=[], movementPlaybackMarkers=[], movementPlaybackIndex=0, movementPlaybackTimer=null;
    const validCoords=p=>Number.isFinite(p?.lat)&&Number.isFinite(p?.lng)&&Math.abs(Number(p.lat))<=90&&Math.abs(Number(p.lng))<=180&&!(Number(p.lat)===0&&Number(p.lng)===0);
    const linkTowers=(a,b)=>{const gap=+b.start-+a.end,km=haversineKm(a,b);return validCoords(a)&&validCoords(b)&&Number.isFinite(gap)&&gap>=0&&gap<=12*3600000&&Number.isFinite(km)&&(km<.05||(gap>0&&km/(gap/3600000)<=250));};

  function movementDateRange(){
    const from=$('movementDateFrom')?.value||'',to=$('movementDateTo')?.value||'';
    return {from,to,valid:!from||!to||from<=to};
  }
  function movementDateMatch(r,range=movementDateRange()){
    if(!r?.dt||!Number.isFinite(+r.dt)||!range.valid)return false;
    if(!range.from&&!range.to)return true;
    const d=localDateKey(r.dt);
    return (!range.from||d>=range.from)&&(!range.to||d<=range.to);
  }

  // Keep a device query local to Movement, even when a single number is selected elsewhere.
  function selectedImei(){return imeiKey($('movementImei')?.value);}
  function subjectFor(r,imei){
    const number=String(r.cdrNo||'').trim();
    // An IMEI report may repeat the queried IMEI as the target or filename.
    return imei&&(imeiKey(number)===imei||number===r.imsi)?'':number;
  }
  function setMovementImei(imei){
    state.smsMovementFocus=null;
    $('movementImei').value=imei;
    $('movementCdr').value='';
    if(!imei){
      fillSelect('movementCdr',uniq('cdrNo'),'All subjects');
      $('movementCdr').value=$('cdrNo')?.value||'';
    }
  }
  function movementSelection(){
    const imei=selectedImei(),subject=$('movementCdr')?.value||'',range=movementDateRange();
    const base=imei?recordsForImei(imei):state.filtered;
    const records=subject?base.filter(r=>subjectFor(r,imei)===subject):base;
    const events=records.filter(r=>movementDateMatch(r,range)).sort((a,b)=>a.dt-b.dt);
    return {imei,subject,range,records,events};
  }

  function movementRows(scope=movementSelection()){
    const gap=Math.max(0,Number($('movementMergeMins')?.value??30))*60000;
    const out=[];
    for(const r of scope.events){
      const lat=r.lat==null||r.lat===''?null:Number(r.lat),lng=r.lng==null||r.lng===''?null:Number(r.lng);
      const mapped=validCoords({lat,lng});
      const cell=r.firstCellId||r.firstAddress||(mapped?[lat,lng].join(','):'');
      if(!cell&&!scope.imei)continue;
      const key=cell?[r.operator,cell].filter(Boolean).join('|'):'';
      const last=out[out.length-1],subject=subjectFor(r,scope.imei),imsi=String(r.imsi||'').trim();
      // A change of SIM or number must remain visible even at the same tower.
      const samePair=last&&last.subject===subject&&last.imsi===imsi;
      const samePosition=last&&last.lat===(mapped?lat:null)&&last.lng===(mapped?lng:null);
      if(key&&last?.key===key&&r.dt-last.end<=gap&&(!scope.imei||(samePair&&samePosition))){
        last.end=r.dt;last.events++;last.duration+=r.duration||0;
        if(r.bparty)last.contacts.add(r.bparty);
        if(subject)last.cdrs.add(subject);
        if(mapped){last.lat=lat;last.lng=lng;}
        continue;
      }
      out.push({key,cellId:r.firstCellId||'',address:r.firstAddress||'',start:r.dt,end:r.dt,
        events:1,duration:r.duration||0,contacts:new Set(r.bparty?[r.bparty]:[]),
        lat:mapped?lat:null,lng:mapped?lng:null,cdrs:new Set(subject?[subject]:[]),
        imei:scope.imei,subject,imsi});
    }
    for(let i=0;i<out.length;i++){
      const a=out[i],b=out[i+1];
      a.nextDistance=b&&(!scope.imei||linkTowers(a,b))?haversineKm(a,b):null;
      a.nextMinutes=b?Math.max(0,(b.start-a.end)/60000):null;
      a.towerRate=a.nextDistance!=null&&a.nextMinutes>0?a.nextDistance/(a.nextMinutes/60):null;
    }
    return out;
  }

  const pairLabel=x=>[x.subject||'Number unavailable',x.imsi?'IMSI '+x.imsi:'IMSI unavailable'].join(' · ');
  function renderDeviceScope(scope,rows){
    const box=$('movementDeviceSummary'),hint=$('movementScopeHint');
    $('movementClear').textContent=scope.imei?'Clear IMEI':'Clear subject/event';
    box.hidden=!scope.imei;
    box.replaceChildren();
    hint.textContent=scope.imei
      ?'This map ignores the sidebar number, IMEI and IMSI filters. Other filters still apply.'
      :'Choose an IMEI to see its tower history across mobile numbers and SIMs.';
    if(!scope.imei)return;
    const numbers=new Set(),sims=new Set(),pairs=new Map();
    const palette=['#22d3ee','#c4a2ff','#facc15','#4ade80','#f472b6','#fb923c','#93c5fd'];
    let mapped=0;
    for(const row of rows){
      if(row.subject)numbers.add(row.subject);
      if(row.imsi)sims.add(row.imsi);
      const label=pairLabel(row);
      if(!pairs.has(label))pairs.set(label,{color:palette[pairs.size%palette.length],count:0});
      const pair=pairs.get(label);
      pair.count+=row.events;row.color=pair.color;
      if(validCoords(row))mapped+=row.events;
    }
    const total=scope.events.length;
    const chips=[...pairs].map(([label,pair])=>
      `<li><i style="background:${pair.color}" aria-hidden="true"></i><span>${escapeHtml(label)}</span> <b>× ${fmtInt(pair.count)}</b></li>`).join('');
    const warning=!scope.range.valid?'':!total?'No dated events match this IMEI and the current filters. Check the dates, source file and event type.'
      :!mapped?'No usable tower coordinates. Check the timeline below or import a CDR with tower latitude and longitude.'
      :mapped<total?fmtInt(total-mapped)+(total-mapped===1?' event has':' events have')+' no usable coordinates. See the timeline below.':'';
    box.innerHTML=`<div class="imei-heading"><strong>IMEI ${scope.imei}</strong>
      <span>${fmtInt(numbers.size)} mobile number${numbers.size===1?'':'s'} · ${fmtInt(sims.size)} IMSI${sims.size===1?'':'s'} · ${fmtInt(mapped)} of ${fmtInt(total)} events mapped</span></div>
      ${chips?`<ul>${chips}</ul>`:''}${warning?`<div class="warntext">${warning}</div>`:''}`;
  }

  function addMovementTiles(){
    if(!movementMap||movementTileLayer)return;
    let tileOk=false,tileErrors=0,fallbackUsed=false;
    const wireTiles=layer=>{
      layer.on('tileload',()=>{if(tileOk)return;tileOk=true;const chip=$('tileStatusChip');if(chip){chip.textContent=fallbackUsed?'Fallback map tiles loaded':'Map tiles loaded';chip.classList.remove('warntext');chip.classList.add('goodtext');}});
      layer.on('tileerror',()=>{tileErrors++;const chip=$('tileStatusChip');if(chip){chip.textContent='Map tile loading issue…';chip.classList.add('warntext');}if(!tileOk&&!fallbackUsed&&tileErrors>=4&&!state.mapPrivacyMode){fallbackUsed=true;try{movementMap.removeLayer(movementTileLayer)}catch{}movementTileLayer=L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',{maxZoom:20,attribution:'&copy; OpenStreetMap contributors &copy; CARTO'});wireTiles(movementTileLayer);movementTileLayer.addTo(movementMap);const chip2=$('tileStatusChip');if(chip2)chip2.textContent='Trying fallback map tiles…';}});
    };
    movementTileLayer=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap contributors'});
    wireTiles(movementTileLayer);movementTileLayer.addTo(movementMap);
  }

  // Draw screen-sized chevrons on accepted chronological tower links.
  // Reproject on zoom so arrows stay readable; no new network requests.
  function redrawMovementArrows(){
    if(!movementMap||!movementArrowLayer)return;
    movementArrowLayer.clearLayers();
    if($('movementShowArrows')?.checked===false||!movementArrowSegments.length)return;
    const chevrons=[];
    for(const [from,to] of movementArrowSegments){
      const a=movementMap.latLngToLayerPoint(from),b=movementMap.latLngToLayerPoint(to);
      const dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy);
      if(length<36)continue; // Avoid covering nearby tower markers; zoom in to reveal.
      const ux=dx/length,uy=dy/length,tx=a.x+dx*.62,ty=a.y+dy*.62;
      const wing=side=>movementMap.layerPointToLatLng(L.point(tx-ux*9-side*uy*5.5,ty-uy*9+side*ux*5.5));
      chevrons.push([wing(1),movementMap.layerPointToLatLng(L.point(tx,ty)),wing(-1)]);
    }
    if(!chevrons.length)return;
    const style={pane:'movementRoutePane',interactive:false,lineCap:'round',lineJoin:'round',opacity:1};
    L.polyline(chevrons,{...style,weight:5,color:'#083344'}).addTo(movementArrowLayer);
    L.polyline(chevrons,{...style,weight:2.5,color:'#67e8f9'}).addTo(movementArrowLayer);
  }

  function redrawMovementTowerCounts(){
    const visible=$('movementShowCounts')?.checked!==false;
    for(const {marker,events,visits} of movementTowerCounts){
      marker.unbindTooltip();
      if(visible)marker.bindTooltip('<strong>'+fmtInt(events)+'</strong>',{permanent:true,direction:'bottom',offset:[0,12],opacity:1,interactive:false,className:'movement-tower-count-label'});
    }
  }

  // Ignore stale layout callbacks if a new device or range was selected.
  let mapGeneration=0;
  function renderMovementMap(rows,scope=movementSelection(),attempt=0,generation=++mapGeneration){
    if(generation!==mapGeneration)return;
    const el=$('movementMap');if(!el)return;
    el.classList.remove('no-mapped-visits');
    const rect=el.getBoundingClientRect();
    if((rect.width<80||rect.height<80)&&attempt<5){setTimeout(()=>renderMovementMap(rows,scope,attempt+1,generation),80);return;}
    stopMovementPlayback();
    if(movementPlaybackMarker&&movementMap){try{movementMap.removeLayer(movementPlaybackMarker)}catch{}}
    movementPlaybackMarkers=[];movementPlaybackMarker=null;movementPlaybackIndex=0;movementBounds=null;
    $('movementSlider').value=0;$('movementSlider').max=0;
    $('movementPlaybackLabel').textContent='No mapped visits';
    movementArrowSegments=[];movementArrowLayer=null;movementTowerCounts=[];
    state.mapPrivacyMode=!!$('mapPrivacyMode')?.checked;
    const pts=rows.map((x,i)=>({x,i})).filter(p=>validCoords(p.x));
    movementPlaybackRows=pts.map(p=>p.x);
    if($('movementMapStatus'))$('movementMapStatus').innerHTML=`<span class="metric-chip">Segments: ${fmtInt(rows.length)}</span><span class="metric-chip">Mapped: ${fmtInt(pts.length)}</span><span class="metric-chip">Without coordinates: ${fmtInt(rows.length-pts.length)}</span><span class="metric-chip" id="tileStatusChip">${state.mapPrivacyMode?'Privacy mode: external map tiles disabled':'Loading map tiles…'}</span>`;
    for(const id of ['movementSlider','movementPlayBtn','movementNextBtn','movementPrevBtn','movementFitBtn','movementStartBtn','movementEndBtn']){
      if($(id))$(id).disabled=!pts.length||typeof L==='undefined';
    }
    if(typeof L==='undefined'){el.innerHTML='<div class="map-empty">Map library is unavailable. The movement table remains usable, but the route/tower map cannot be drawn.</div>';return;}

    if(!movementMap){
      try{
        el.innerHTML='';
        movementMap=L.map(el,{preferCanvas:false,zoomControl:true,fadeAnimation:false});
        movementMap.createPane('movementRoutePane');movementMap.getPane('movementRoutePane').style.zIndex='430';movementMap.getPane('movementRoutePane').style.pointerEvents='none';
        movementMap.createPane('movementTowerPane');movementMap.getPane('movementTowerPane').style.zIndex='440';
        movementMap.createPane('movementAnchorPane');movementMap.getPane('movementAnchorPane').style.zIndex='650';
        movementCanvasRenderer=L.canvas({padding:.5});
        movementMap.setView([13.0827,80.2707],10);
        if(!state.mapPrivacyMode)addMovementTiles();

        movementLayer=L.layerGroup().addTo(movementMap);
        movementMap.on('zoomend',redrawMovementArrows);
        movementMap.invalidateSize({pan:false});
      }catch(err){
        try{movementMap?.remove()}catch{}
        movementMap=null;movementLayer=null;movementTileLayer=null;
        el.innerHTML='<div class="map-empty">Movement map could not initialize. Use Refresh after opening the Movement tab.</div>';
        if($('movementMapStatus'))$('movementMapStatus').innerHTML+=`<span class="metric-chip warntext">Map initialization error</span>`;
        return;
      }
    }else{
      movementMap.stop();
      movementMap.closePopup();
      if(!movementLayer)movementLayer=L.layerGroup().addTo(movementMap);else movementLayer.clearLayers();
      movementStartMarker=null;movementEndMarker=null;
      movementMap.invalidateSize({pan:false});
      if(state.mapPrivacyMode&&movementTileLayer){try{movementMap.removeLayer(movementTileLayer)}catch{}movementTileLayer=null;}
      else if(!state.mapPrivacyMode&&!movementTileLayer)addMovementTiles();
      const chip=$('tileStatusChip');if(chip)chip.textContent=state.mapPrivacyMode?'Privacy mode: route/towers only':'Map ready';
    }

    if(movementHeatLayer){try{movementMap.removeLayer(movementHeatLayer)}catch{}movementHeatLayer=null;}
    const heatMode=$('movementHeatMode')?.value||'off';
    if(heatMode!=='off'&&typeof L.heatLayer==='function'){
      const inc=incidentDateTime(),win=(+$('incidentWindowHours')?.value||6)*3600000;
      const source=scope.events.filter(r=>{
        if(!validCoords(r))return false;
        if(heatMode==='day')return r.dt&&window.CDRCore.sourceHour(r.dt)>=6&&window.CDRCore.sourceHour(r.dt)<20;
        if(heatMode==='night')return r.dt&&(window.CDRCore.sourceHour(r.dt)>=20||window.CDRCore.sourceHour(r.dt)<6);
        if(heatMode==='incident')return inc&&r.dt&&Math.abs(r.dt-inc)<=win;
        return true;
      });
      if(source.length)movementHeatLayer=L.heatLayer(source.map(r=>[r.lat,r.lng,.65]),{radius:24,blur:18,maxZoom:17}).addTo(movementMap);
    }

    el.classList.toggle('no-mapped-visits',!pts.length);
    if(!pts.length){
      $('movementMapStatus').innerHTML='<span class="metric-chip warntext">'+(!scope.range.valid?'Invalid date range':'No usable tower coordinates in this selection')+'</span>';
      return;
    }

    // Straight lines represent tower coordinate associations, never a road route.
    // Do not connect missing coordinates, gaps over 12h, or implausible jumps.
    let track=[],breaks=0;
    // Direction arrows across numbers require one explicitly selected equipment identifier.
    const subjects=new Set(scope.events.filter(r=>r.firstCellId||r.firstAddress).map(r=>r.cdrNo||''));
    const showSubjectDirection=!!scope.imei||!!scope.subject||(subjects.size===1&&!subjects.has(''));
    const seenDirections=new Set();
    movementArrowLayer=L.layerGroup().addTo(movementLayer);
    const flushTrack=()=>{if(track.length>1)L.polyline(track,{pane:'movementRoutePane',weight:2.5,opacity:.7,dashArray:'5,7',color:'#18d9ff',interactive:false}).addTo(movementLayer);track=[];};
    for(let i=0;i<rows.length;i++){
      const current=rows[i];
      if(!showSubjectDirection||!validCoords(current)){flushTrack();continue;}
      if(i>0){
        const previous=rows[i-1];
        if(!linkTowers(previous,current)){flushTrack();breaks++;}
        else if(+current.start>+previous.end){
          const from=[previous.lat,previous.lng],to=[current.lat,current.lng];
          const key=from.join(',')+'>'+to.join(',');
          if((from[0]!==to[0]||from[1]!==to[1])&&!seenDirections.has(key)){
            seenDirections.add(key);movementArrowSegments.push([from,to]);
          }
        }
      }
      track.push([Number(current.lat),Number(current.lng)]);
    }
    flushTrack();
    redrawMovementArrows();
    if(!showSubjectDirection&&$('movementMapStatus'))$('movementMapStatus').innerHTML+='<span class="metric-chip">Choose one number or IMEI to show the tower sequence</span>';
    if(breaks&&$('movementMapStatus'))$('movementMapStatus').innerHTML+=`<span class="metric-chip warntext">${fmtInt(breaks)} uncertain connections hidden</span>`;

    // Group repeated visits at the same tower so markers remain readable.
    const towerGroups=new Map();
    pts.forEach(({x,i},j)=>{
      const k=`${Number(x.lat).toFixed(4)},${Number(x.lng).toFixed(4)}`; // group co-located towers
      let t=towerGroups.get(k);
      if(!t)t={key:k,lat:x.lat,lng:x.lng,cellId:x.cellId,address:x.address,segments:0,events:0,first:x.start,last:x.end,contacts:new Set(),visits:[],cellEvents:new Map(),pairs:new Set()};
      const visit={x,i,j,seq:j+1};
      if(x.imei)t.pairs.add(pairLabel(x));
      t.visits.push(visit);t.segments++;t.events+=x.events||0;
      const cell=x.cellId||x.address||'Unknown cell';t.cellEvents.set(cell,(t.cellEvents.get(cell)||0)+(x.events||0));
      if(x.start<t.first)t.first=x.start;if(x.end>t.last)t.last=x.end;
      for(const n of x.contacts||[])t.contacts.add(n);
      towerGroups.set(k,t);
    });
    const repeatVisits=Math.max(0,pts.length-towerGroups.size);

    // Small radius circle markers remain readable when tower coordinates are close.
    for(const t of towerGroups.values()){
      const marker=L.circleMarker([t.lat,t.lng],{pane:'movementTowerPane',renderer:movementCanvasRenderer,radius:Math.min(7,4+Math.log2(1+t.segments)*.6),color:'#d9fbff',weight:1.2,fillColor:t.pairs.size>1?'#f8fafc':t.visits[0].x.color||'#17c9e8',fillOpacity:.95}).addTo(movementLayer);
      movementTowerCounts.push({marker,events:t.events,visits:t.segments});
      for(const v of t.visits)movementPlaybackMarkers[v.j]=marker;
      const visits=t.visits.slice(0,15).map(v=>`#${v.seq} ${escapeHtml(dtFmt(v.x.start))}${v.x.imei?'<br>'+escapeHtml(pairLabel(v.x)):''}`).join('<br>');
      const cells=[...t.cellEvents.entries()].sort((a,b)=>b[1]-a[1]);
      const breakdown=cells.length>1?`<div><b>Grouped cells:</b><br>${cells.slice(0,15).map(([id,n])=>`${escapeHtml(id)}: ${fmtInt(n)} events`).join('<br>')}${cells.length>15?'<br>+ '+fmtInt(cells.length-15)+' more cells':''}</div>`:'';
      marker.bindPopup(`<div class="movement-popup"><div class="movement-popup-title">${escapeHtml(cells.length>1?'Grouped tower location':t.cellId||'Tower')}</div><div><b>Address:</b> ${escapeHtml(t.address||'—')}</div><div><b>CDR events:</b> ${fmtInt(t.events)} • <b>Grouped visits:</b> ${fmtInt(t.segments)}</div>${breakdown}<div><b>First:</b> ${escapeHtml(dtFmt(t.first))} • <b>Last:</b> ${escapeHtml(dtFmt(t.last))}</div><div><b>Coordinates:</b> ${Number(t.lat).toFixed(5)}, ${Number(t.lng).toFixed(5)}</div><div class="movement-popup-visits">${visits}${t.visits.length>15?'<br>+ '+fmtInt(t.visits.length-15)+' more visits':''}</div></div>`);
    }
    redrawMovementTowerCounts();
    const firstPt=pts[0]?.x,lastPt=pts[pts.length-1]?.x;
    const sameEndpoint=firstPt&&lastPt&&Math.abs(firstPt.lat-lastPt.lat)<1e-7&&Math.abs(firstPt.lng-lastPt.lng)<1e-7;
    if(firstPt&&sameEndpoint){
      movementStartMarker=movementEndMarker=L.circleMarker([firstPt.lat,firstPt.lng],{pane:'movementAnchorPane',radius:11,color:'#ffffff',weight:3,fillColor:'#9b7bff',fillOpacity:1}).addTo(movementLayer);
      movementStartMarker.bindTooltip('START / END',{permanent:true,direction:'top',className:'movement-endpoint-label'});
    }else{
      if(firstPt){
        movementStartMarker=L.circleMarker([firstPt.lat,firstPt.lng],{pane:'movementAnchorPane',radius:10,color:'#ffffff',weight:3,fillColor:'#31f7a8',fillOpacity:1}).addTo(movementLayer);
        movementStartMarker.bindTooltip('START',{permanent:true,direction:'top',className:'movement-endpoint-label'});
      }
      if(lastPt){
        movementEndMarker=L.circleMarker([lastPt.lat,lastPt.lng],{pane:'movementAnchorPane',radius:10,color:'#ffffff',weight:3,fillColor:'#ff5d78',fillOpacity:1}).addTo(movementLayer);
        movementEndMarker.bindTooltip('END',{permanent:true,direction:'top',className:'movement-endpoint-label'});
      }
    }
    if($('movementMapStatus'))$('movementMapStatus').innerHTML+=`<span class="metric-chip goodtext">${fmtInt(towerGroups.size)} distinct mapped tower${towerGroups.size===1?'':'s'}</span>${repeatVisits?`<span class="metric-chip">${fmtInt(repeatVisits)} repeat visit${repeatVisits===1?'':'s'} grouped</span>`:''}`;

    if(scope.imei){
      movementStartMarker?.on('click',()=>movementPlaybackMarkers[0]?.openPopup());
      if(!sameEndpoint)movementEndMarker?.on('click',()=>movementPlaybackMarkers.at(-1)?.openPopup());
    }
    const slider=$('movementSlider');if(slider){slider.max=Math.max(0,movementPlaybackRows.length-1);slider.value=0;updateMovementPlayback(0,false,false);}
    const smsFocus=!scope.imei&&state.smsMovementFocus;
    if(smsFocus&&smsFocus.at&&movementPlaybackRows.length&&(!smsFocus.subject||smsFocus.subject===($('movementCdr')?.value||''))){
      const target=+smsFocus.at;
      let best=0,bestGap=Infinity;
      movementPlaybackRows.forEach((x,i)=>{const start=+(x.start||0),end=+(x.end||x.start||0),gap=target>=start&&target<=end?0:Math.min(Math.abs(target-start),Math.abs(target-end));if(gap<bestGap){bestGap=gap;best=i;}});
      updateMovementPlayback(best,true,true);
      if($('movementMapStatus'))$('movementMapStatus').innerHTML+=`<span class="metric-chip goodtext">SMS focus: ${escapeHtml(dtFmt(new Date(target)))} • nearest segment gap ${Math.round(bestGap/60000)} min</span>`;
    }
    const fullBounds=L.latLngBounds(pts.map(p=>[p.x.lat,p.x.lng]));movementBounds=fullBounds;
    movementMap.invalidateSize({pan:false});
    if(pts.length===1)movementMap.setView([pts[0].x.lat,pts[0].x.lng],15);else movementMap.fitBounds(fullBounds.pad(.08),{maxZoom:16,padding:[18,18]});
    requestAnimationFrame(()=>movementMap?.invalidateSize({pan:false}));
    setTimeout(()=>{if(generation!==mapGeneration)return;movementMap?.invalidateSize({pan:false});if(pts.length>1)movementMap?.fitBounds(fullBounds.pad(.08),{maxZoom:16});const f=!scope.imei&&state.smsMovementFocus;if(f&&f.at&&movementPlaybackRows.length&&(!f.subject||f.subject===($('movementCdr')?.value||''))){const target=+f.at;let best=0,gapBest=Infinity;movementPlaybackRows.forEach((x,i)=>{const a=+(x.start||0),b=+(x.end||x.start||0),g=target>=a&&target<=b?0:Math.min(Math.abs(target-a),Math.abs(target-b));if(g<gapBest){gapBest=g;best=i;}});updateMovementPlayback(best,true,true);}},220);
  }

  function fitMovementMap(){
    if(!movementMap||!movementBounds)return;
    movementMap.invalidateSize({pan:false});
    const ne=movementBounds.getNorthEast(),sw=movementBounds.getSouthWest();
    if(ne.equals(sw))movementMap.setView(ne,15);else movementMap.fitBounds(movementBounds.pad(.08),{maxZoom:16,padding:[18,18]});
  }
  function focusMovementEndpoint(which){
    const marker=which==='end'?movementEndMarker:movementStartMarker;
    if(!movementMap||!marker)return;
    const ll=marker.getLatLng();movementMap.setView(ll,Math.max(15,movementMap.getZoom()),{animate:true});
    marker.openTooltip?.();
  }

  function updateMovementPlayback(i,openPopup=true,pan=true){
    if(!movementPlaybackRows.length){$('movementPlaybackLabel').textContent='No movement selected';return;}
    movementPlaybackIndex=Math.max(0,Math.min(i,movementPlaybackRows.length-1));
    const r=movementPlaybackRows[movementPlaybackIndex];
    $('movementSlider').value=movementPlaybackIndex;
    $('movementPlaybackLabel').textContent=`#${movementPlaybackIndex+1} / ${movementPlaybackRows.length} • ${dtFmt(r.start)} • ${r.address||r.cellId||'Tower'}${r.imei?' • '+pairLabel(r):''}`;

    if(movementMap){
      const grouped=movementPlaybackMarkers[movementPlaybackIndex],ll=grouped?.getLatLng?.()||L.latLng(r.lat,r.lng);
      if(!movementPlaybackMarker){
        movementPlaybackMarker=L.circleMarker(ll,{
          pane:'movementAnchorPane',radius:11,color:'#ffffff',weight:3,
          fillColor:'#ffb454',fillOpacity:1
        }).addTo(movementMap);
        const el=movementPlaybackMarker.getElement?.();if(el)el.classList.add('movement-playback-pulse');
      }else movementPlaybackMarker.setLatLng(ll);
      const next=r.nextDistance==null?'—':r.nextDistance.toFixed(1)+' km',gap=r.nextMinutes==null?'—':Math.round(r.nextMinutes)+' min';
      movementPlaybackMarker.bindPopup(`<div class="movement-popup"><div class="movement-popup-title">Visit #${movementPlaybackIndex+1}</div>${r.imei?'<div>'+escapeHtml(pairLabel(r))+'</div>':''}<div><b>Time:</b> ${escapeHtml(dtFmt(r.start))}${r.end&&+r.end!==+r.start?' – '+escapeHtml(dtFmt(r.end)):''}</div><div><b>Cell ID:</b> ${escapeHtml(r.cellId||'—')}</div><div><b>Tower:</b> ${escapeHtml(r.address||'—')}</div><div><b>Events:</b> ${fmtInt(r.events||0)} • <b>Next:</b> ${escapeHtml(next)} • <b>Gap:</b> ${escapeHtml(gap)}</div></div>`);
      if(pan)movementMap.panTo(ll,{animate:true,duration:.22});
      if(openPopup)movementPlaybackMarker.openPopup();
    }
  }

  function playbackStepSize(){return 1;} // Never skip associations during playback.

  function stopMovementPlayback(){
    if(movementPlaybackTimer!==null){clearTimeout(movementPlaybackTimer);movementPlaybackTimer=null;}
    if($('movementPlayBtn'))$('movementPlayBtn').textContent='▶ Play';
  }

  function scheduleMovementPlayback(){
    if(movementPlaybackTimer===null)return;
    const delay=+$('movementSpeed')?.value||350;
    movementPlaybackTimer=setTimeout(()=>{
      if(movementPlaybackTimer===null)return;
      const step=playbackStepSize();
      let next=movementPlaybackIndex+step;
      if(next>=movementPlaybackRows.length){
        updateMovementPlayback(movementPlaybackRows.length-1,false,true);
        stopMovementPlayback();
        return;
      }
      updateMovementPlayback(next,false,true);
      scheduleMovementPlayback();
    },delay);
  }

  function toggleMovementPlayback(){
    if(movementPlaybackTimer!==null){stopMovementPlayback();return;}
    if(!movementPlaybackRows.length){
      const scope=movementSelection(),rows=movementRows(scope);
      renderMovementMap(rows,scope);
      if(!movementPlaybackRows.length){
        showStatus('No mapped visits for these movement filters. Check the dates and tower coordinates.','error');
        return;
      }
    }
    if(movementPlaybackIndex>=movementPlaybackRows.length-1)updateMovementPlayback(0,false,true);
    $('movementPlayBtn').textContent='⏸ Pause';
    movementPlaybackTimer=-1;
    scheduleMovementPlayback();
  }

  function shiftLocalDateKey(key,days){
    const p=String(key||'').split('-').map(Number);if(p.length!==3||p.some(x=>!Number.isFinite(x)))return key;
    return localDateKey(new Date(p[0],p[1]-1,p[2]+days));
  }
  function displayLocalDateKey(key){
    const p=String(key||'').split('-').map(Number);if(p.length!==3||p.some(x=>!Number.isFinite(x)))return key||'—';
    return dateFmt(new Date(p[0],p[1]-1,p[2]));
  }
  function nightStayAnalysis(scope=movementSelection()){
    const start=timeMins($('nightFrom')?.value||'20:00')??1200,end=timeMins($('nightTo')?.value||'06:00')??360,wrap=start>end,range=movementDateRange();
    const data=scope.imei?scope.events:scope.records;
    const groups=new Map();
    for(const r of data){
      if(!range.valid||!r.dt||(!r.firstCellId&&!r.firstAddress))continue;
      const mins=window.CDRCore.sourceMinutes(r.dt);if(!withinNight(mins,start,end))continue;
      let nightKey=localDateKey(r.dt);if(wrap&&mins<=end)nightKey=shiftLocalDateKey(nightKey,-1);
      if(!scope.imei&&((range.from&&nightKey<range.from)||(range.to&&nightKey>range.to)))continue;
      const subject=subjectFor(r,scope.imei)||'—',groupKey=subject+'|'+nightKey,towerKey=r.firstCellId||r.firstAddress;
      let g=groups.get(groupKey);if(!g)g={subject,nightKey,events:0,first:null,last:null,towers:new Map()};
      g.events++;if(!g.first||r.dt<g.first)g.first=r.dt;if(!g.last||r.dt>g.last)g.last=r.dt;
      let t=g.towers.get(towerKey);if(!t)t={key:towerKey,cellId:r.firstCellId||'',address:r.firstAddress||'',events:0,first:null,last:null};
      t.events++;if(!t.first||r.dt<t.first)t.first=r.dt;if(!t.last||r.dt>t.last)t.last=r.dt;g.towers.set(towerKey,t);groups.set(groupKey,g);
    }
    const rows=[...groups.values()].map(g=>{
      const towers=[...g.towers.values()].sort((a,b)=>b.events-a.events||(a.first?.getTime?.()||0)-(b.first?.getTime?.()||0)),main=towers[0]||{key:'',cellId:'',address:'',events:0};
      return {...g,main,distinctTowers:g.towers.size,share:g.events?100*main.events/g.events:0};
    }).sort((a,b)=>a.nightKey.localeCompare(b.nightKey)||String(a.subject).localeCompare(String(b.subject)));
    const repeats=new Map();
    for(const r of rows){const k=r.subject+'|'+r.main.key;repeats.set(k,(repeats.get(k)||0)+1);}
    for(const r of rows)r.repeatedMainNights=repeats.get(r.subject+'|'+r.main.key)||0;
    const recurring=[...rows].sort((a,b)=>b.repeatedMainNights-a.repeatedMainNights||b.main.events-a.main.events)[0]||null;
    return {rows,start,end,wrap,recurring,totalEvents:rows.reduce((s,r)=>s+r.events,0),distinctMain:new Set(rows.map(r=>r.subject+'|'+r.main.key)).size};
  }

  function renderMovement(){if(!$('movementTable'))return;
    stopMovementPlayback();
    const scope=movementSelection(),range=scope.range;
    if(scope.imei){
      const numbers=new Set(state.records.filter(r=>imeiKey(r.imei)===scope.imei).map(r=>subjectFor(r,scope.imei)).filter(Boolean));
      if(scope.subject)numbers.add(scope.subject);
      fillSelect('movementCdr',[...numbers].sort(),'All linked numbers');
    }
    const rows=movementRows(scope);
    renderDeviceScope(scope,rows);
    $('movementDateError').hidden=range.valid;
    if(!range.valid){
      renderMovementMap([],scope);
      $('movementSummary').innerHTML='';
      $('movementTable').innerHTML='';$('towerStayTable').innerHTML='';if($('nightStayTable'))$('nightStayTable').innerHTML='';if($('nightStaySummary'))$('nightStaySummary').innerHTML='';
      return;
    }
    const towers=new Set(rows.map(x=>x.key).filter(Boolean));
    const dist=rows.reduce((s,x)=>s+(x.nextDistance||0),0);
    const smsFocus=!scope.imei&&state.smsMovementFocus&&state.smsMovementFocus.subject===scope.subject?new Date(state.smsMovementFocus.at):null;
    $('movementSummary').innerHTML=`<div class="kpis"><div class="kpi"><div class="v">${fmtInt(rows.length)}</div><div class="l">Tower segments</div></div><div class="kpi"><div class="v">${fmtInt(towers.size)}</div><div class="l">Distinct towers</div></div><div class="kpi"><div class="v">${dist.toFixed(1)} km</div><div class="l">Tower-to-tower total</div><div class="s">Coordinate-derived, not actual route distance</div></div><div class="kpi"><div class="v">${rows.length?dtFmt(rows[0].start):'—'}</div><div class="l">First segment</div></div><div class="kpi"><div class="v">${rows.length?dtFmt(rows[rows.length-1].end):'—'}</div><div class="l">Last segment</div></div><div class="kpi"><div class="v">${range.from||range.to?(range.from||'Start')+' → '+(range.to||'End'):'All dates'}</div><div class="l">Movement date range</div></div>${smsFocus&&!isNaN(smsFocus)?`<div class="kpi"><div class="v">${dtFmt(smsFocus)}</div><div class="l">SMS time focus</div><div class="s">Nearest mapped tower segment highlighted</div></div>`:''}</div>`;
    $('movementTable').innerHTML=`<thead><tr><th>#</th>${scope.imei?'<th>Mobile number</th><th>IMSI</th>':''}<th>Start</th><th>End</th><th>Cell ID</th><th>Tower address</th><th>Events</th><th>Contacts</th><th>Duration</th><th>Next distance</th><th>Gap</th><th>Tower-to-tower rate</th><th>Map</th></tr></thead><tbody>${rows.slice(0,3000).map((x,i)=>`<tr><td>${i+1}</td>${scope.imei?`<td>${escapeHtml(x.subject||'—')}</td><td>${escapeHtml(x.imsi||'—')}</td>`:''}<td>${dtFmt(x.start)}</td><td>${dtFmt(x.end)}</td><td>${escapeHtml(x.cellId)}</td><td class="details">${escapeHtml(x.address)}</td><td class="num">${fmtInt(x.events)}</td><td class="num">${fmtInt(x.contacts.size)}</td><td class="num">${fmtDur(x.duration)}</td><td class="num">${x.nextDistance==null?'':x.nextDistance.toFixed(1)+' km'}</td><td class="num">${x.nextMinutes==null?'':Math.round(x.nextMinutes)+' min'}</td><td class="num ${x.towerRate>250?'warntext':''}">${x.towerRate==null?'':Math.round(x.towerRate)+' km/h'}</td><td>${mapLink(x)}</td></tr>`).join('')}</tbody>`;
    const stays=new Map();for(const x of rows){const k=x.key;if(!k)continue;let s=stays.get(k)||{cellId:x.cellId,address:x.address,segments:0,events:0,spanMs:0,first:null,last:null};s.segments++;s.events+=x.events;s.spanMs+=Math.max(0,x.end-x.start);if(!s.first||x.start<s.first)s.first=x.start;if(!s.last||x.end>s.last)s.last=x.end;stays.set(k,s);}
    const stayRows=[...stays.values()].sort((a,b)=>b.spanMs-a.spanMs||b.events-a.events);
    $('towerStayTable').innerHTML=`<thead><tr><th>Cell ID</th><th>Tower</th><th>Segments</th><th>Events</th><th>Approx. observed span</th><th>First</th><th>Last</th></tr></thead><tbody>${stayRows.slice(0,200).map(s=>`<tr><td>${escapeHtml(s.cellId)}</td><td class="details">${escapeHtml(s.address)}</td><td>${s.segments}</td><td>${s.events}</td><td>${fmtDur(Math.round(s.spanMs/1000))}</td><td>${dtFmt(s.first)}</td><td>${dtFmt(s.last)}</td></tr>`).join('')}</tbody>`;

    const night=nightStayAnalysis(scope),nightLabel=`${String(Math.floor(night.start/60)).padStart(2,'0')}:${String(night.start%60).padStart(2,'0')}–${String(Math.floor(night.end/60)).padStart(2,'0')}:${String(night.end%60).padStart(2,'0')}`;
    if($('nightStaySummary')){
      const r=night.recurring;
      $('nightStaySummary').innerHTML=`<div class="kpis"><div class="kpi"><div class="v">${fmtInt(night.rows.length)}</div><div class="l">Subject-nights analysed</div><div class="s">${escapeHtml(nightLabel)}</div></div><div class="kpi"><div class="v">${fmtInt(night.totalEvents)}</div><div class="l">Nighttime CDR events</div></div><div class="kpi"><div class="v">${fmtInt(night.distinctMain)}</div><div class="l">Distinct main night towers</div></div><div class="kpi"><div class="v">${r?fmtInt(r.repeatedMainNights):'0'}</div><div class="l">Most repeated main tower</div><div class="s">${r?escapeHtml((r.main.cellId||r.main.address||'Tower')+' • '+r.subject):'—'}</div></div></div>`;
    }
    if($('nightStayTable'))$('nightStayTable').innerHTML=night.rows.length?`<thead><tr><th>Night</th><th>Subject</th><th>Main recorded night tower</th><th>First night event</th><th>Last night event</th><th>Night events</th><th>Main tower events</th><th>Main share</th><th>Distinct towers</th><th>Repeated as main tower</th></tr></thead><tbody>${night.rows.map(n=>{const endKey=night.wrap?shiftLocalDateKey(n.nightKey,1):n.nightKey;return `<tr><td>${escapeHtml(displayLocalDateKey(n.nightKey))}${night.wrap?' → '+escapeHtml(displayLocalDateKey(endKey)):''}</td><td>${escapeHtml(n.subject)}</td><td class="details"><a href="#" class="link night-stay-filter" data-movement-device="${scope.imei}" data-subject="${escAttr(n.subject)}" data-night="${escAttr(n.nightKey)}" data-cell="${escAttr(n.main.cellId||'')}" data-tower="${escAttr(n.main.address||'')}">${escapeHtml(n.main.cellId||n.main.address||'—')}</a>${n.main.cellId&&n.main.address?`<div class="tiny">${escapeHtml(n.main.address)}</div>`:''}</td><td>${dtFmt(n.first)}</td><td>${dtFmt(n.last)}</td><td class="num">${fmtInt(n.events)}</td><td class="num">${fmtInt(n.main.events)}</td><td class="num">${n.share.toFixed(1)}%</td><td class="num">${fmtInt(n.distinctTowers)}</td><td class="num">${fmtInt(n.repeatedMainNights)} night(s)</td></tr>`}).join('')}</tbody>`:`<tbody><tr><td colspan="10" class="empty">No nighttime tower records match the current subject, filters and Movement date range.</td></tr></tbody>`;

    if(!$('movement').classList.contains('hidden'))renderMovementMap(rows,scope);
  }


    function bind(){
      $('devices')?.addEventListener('click',event=>{
        const button=event.target.closest('[data-movement-imei]');
        if(!button)return;
        const imei=imeiKey(button.dataset.movementImei);
        if(!imei)return;
        setMovementImei(imei);
        if(selectedImei()!==imei){showStatus('This IMEI is no longer loaded.','error');return;}
        switchTab('movement');
        requestAnimationFrame(()=>$('movementDeviceSummary').scrollIntoView({block:'start'}));
      });
      $('movementImei').onchange=event=>{setMovementImei(event.target.value);renderMovement();};
      $('movementCdr').onchange=event=>{
        state.smsMovementFocus=null;
        if(selectedImei())renderMovement();
        else setSubjectEventScope(event.target.value);
      };
      $('movementClear').onclick=()=>{
        if(selectedImei()){setMovementImei('');renderMovement();}
        else setSubjectEventScope('','');
      };
      $('movementMergeMins').onchange=renderMovement;
      $('movementRefreshBtn').onclick=()=>{stopMovementPlayback();renderMovement();};
      $('movementDateFrom').onchange=()=>{stopMovementPlayback();renderMovement();};
      $('movementDateTo').onchange=()=>{stopMovementPlayback();renderMovement();};
      $('movementHeatMode').onchange=renderMovement;
      if($('movementShowArrows'))$('movementShowArrows').onchange=redrawMovementArrows;
      if($('movementShowCounts'))$('movementShowCounts').onchange=redrawMovementTowerCounts;
      if($('mapPrivacyMode')){$('mapPrivacyMode').checked=!!state.mapPrivacyMode;$('mapPrivacyMode').onchange=e=>{state.mapPrivacyMode=!!e.target.checked;renderMovement();};}
      $('movementPlayBtn').onclick=toggleMovementPlayback;
      $('movementPrevBtn').onclick=()=>{stopMovementPlayback();updateMovementPlayback(movementPlaybackIndex-1,true,true);};
      $('movementNextBtn').onclick=()=>{stopMovementPlayback();updateMovementPlayback(movementPlaybackIndex+1,true,true);};
      $('movementSlider').oninput=e=>{stopMovementPlayback();updateMovementPlayback(+e.target.value,true,true);};
      $('movementSpeed').onchange=()=>{if(movementPlaybackTimer!==null){clearTimeout(movementPlaybackTimer);movementPlaybackTimer=-1;scheduleMovementPlayback();}};
      if($('movementFitBtn'))$('movementFitBtn').onclick=fitMovementMap;
      if($('movementStartBtn'))$('movementStartBtn').onclick=()=>focusMovementEndpoint('start');
      if($('movementEndBtn'))$('movementEndBtn').onclick=()=>focusMovementEndpoint('end');
    }

    function invalidateMap(){
      try{movementMap?.invalidateSize()}catch{}
    }

    return {
      movementDateRange,movementDateMatch,movementRows,renderMovementMap,fitMovementMap,focusMovementEndpoint,updateMovementPlayback,
      stopMovementPlayback,scheduleMovementPlayback,toggleMovementPlayback,shiftLocalDateKey,
      displayLocalDateKey,nightStayAnalysis,renderMovement,bind,invalidateMap
    };
  };
})();
