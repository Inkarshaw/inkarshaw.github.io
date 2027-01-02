(() => {
  'use strict';
  window.CDRMovementFactory = function(ctx){
    const {$,state,localDateKey,haversineKm,fmtInt,fmtDur,dtFmt,dateFmt,escapeHtml,escAttr,mapLink,incidentDateTime,showStatus,timeMins,withinNight,imeiKey,fillSelect,uniq,switchTab,setSubjectEventScope,recordsForImeis}=ctx;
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

  // Device filters are local to Movement, independent of the sidebar identity fields.
  const {movementImeis,chooseMovementImeis}=window.CDRCore;
  function subjectFor(r,imei){
    const number=String(r.cdrNo||'').trim();
    // The target may contain an equipment or SIM identifier instead of a phone number.
    return imei&&(imeiKey(number)===imei||number===r.imsi)?'':number;
  }
  function setMovementImei(value){
    state.smsMovementFocus=null;
    chooseMovementImeis(value);
    $('movementCdr').value='';
    if(!$('movementImei').value){
      fillSelect('movementCdr',uniq('cdrNo'),'All subjects');
      $('movementCdr').value=$('cdrNo')?.value||'';
    }
  }
  function showDeviceMap(value){
    setMovementImei(value);
    switchTab('movement');
    requestAnimationFrame(()=>$('movementDeviceSummary').scrollIntoView({block:'start'}));
  }
  function bindComparison(){
    const dialog=$('imeiCompareDialog'),search=$('imeiCompareSearch'),list=$('imeiCompareList');
    const apply=$('imeiCompareApply'),all=$('imeiCompareAll');
    let choices=[],selected=new Set();
    function update(){
      $('imeiCompareCount').textContent=fmtInt(selected.size)+' selected';
      apply.disabled=!selected.size;
      $('imeiCompareNone').disabled=!selected.size;
      all.disabled=!list.querySelector('input:not(:checked)');
    }
    function draw(){
      const query=search.value.trim().replace(/[\s-]/g,'');
      const matches=choices.filter(x=>!query||x.imei.includes(query)||x.numbers.some(n=>n.includes(query)));
      all.textContent=query?'Select matches':'Select all';
      list.innerHTML=matches.map(x=>
        `<label class="imei-option">
          <input type="checkbox" value="${x.imei}" ${selected.has(x.imei)?'checked':''}>
          <span><strong>${x.imei}</strong><small>${escapeHtml(x.numbers.join(' · ')||'Number unavailable')}</small></span>
          <small>${fmtInt(x.count)} ${x.count===1?'event':'events'}</small>
        </label>`).join('')||`<p>${choices.length?'No matching IMEIs.':'Load CDRs with IMEIs to compare handsets.'}</p>`;
      list.scrollTop=0;
      update();
    }
    function open(){
      stopMovementPlayback();
      const items=new Map();
      for(const r of state.records){
        const imei=imeiKey(r.imei);
        if(!imei)continue;
        if(!items.has(imei))items.set(imei,{imei,numbers:new Set(),count:0});
        const entry=items.get(imei),number=subjectFor(r,imei);
        entry.count++;
        if(number)entry.numbers.add(number);
      }
      choices=[...items.values()].map(x=>({...x,numbers:[...x.numbers].sort()})).sort((a,b)=>a.imei.localeCompare(b.imei));
      selected=new Set(movementImeis().filter(id=>items.has(id)));
      search.value='';
      draw();
      dialog.showModal();
    }
    $('devicesCompare').onclick=$('movementCompare').onclick=open;
    $('movementDeviceSummary').addEventListener('click',e=>{if(e.target.closest('[data-edit-imeis]'))open();});
    list.onchange=e=>{
      if(e.target.checked)selected.add(e.target.value);
      else selected.delete(e.target.value);
      update();
    };
    search.oninput=draw;
    all.onclick=()=>{
      for(const el of list.querySelectorAll('input')){el.checked=true;selected.add(el.value);}
      update();
    };
    $('imeiCompareNone').onclick=()=>{selected.clear();draw();};
    $('imeiCompareCancel').onclick=()=>dialog.close();
    apply.onclick=()=>{
      if(!selected.size)return;
      const ids=[...selected];
      dialog.close();
      showDeviceMap(ids);
    };
    dialog.onclose=()=>{if(dialog.open)return;list.replaceChildren();choices=[];selected.clear();search.value='';};
  }

  function movementSelection(){
    const ids=movementImeis(),devices=new Set(ids),byDevice=devices.size>0,multi=devices.size>1;
    const subject=$('movementCdr')?.value||'',range=movementDateRange();
    const base=byDevice?recordsForImeis(devices):state.filtered;
    const records=subject?base.filter(r=>subjectFor(r,byDevice?imeiKey(r.imei):'')===subject):base;
    const events=records.filter(r=>movementDateMatch(r,range)).sort((a,b)=>a.dt-b.dt);
    return {devices,byDevice,multi,subject,range,records,events};
  }
  // A single chronological timeline can contain several independent routes.
  function tracksByImei(rows){
    const tracks=new Map();
    for(const row of rows){
      if(!tracks.has(row.imei))tracks.set(row.imei,[]);
      tracks.get(row.imei).push(row);
    }
    return tracks;
  }
  function movementRows(scope=movementSelection()){
    const gap=Math.max(0,Number($('movementMergeMins')?.value??30))*60000;
    const out=[],previous=new Map();
    for(const r of scope.events){
      const imei=scope.byDevice?imeiKey(r.imei):'';
      const lat=r.lat==null||r.lat===''?null:Number(r.lat),lng=r.lng==null||r.lng===''?null:Number(r.lng);
      const mapped=validCoords({lat,lng});
      const cell=r.firstCellId||r.firstAddress||(mapped?[lat,lng].join(','):'');
      if(!cell&&!imei)continue;
      const key=cell?[r.operator,cell].filter(Boolean).join('|'):'';
      const last=previous.get(imei),subject=subjectFor(r,imei),imsi=String(r.imsi||'').trim();
      // Interleaved records from a different handset cannot merge or split this visit.
      const samePair=last&&last.subject===subject&&last.imsi===imsi;
      const samePosition=last&&last.lat===(mapped?lat:null)&&last.lng===(mapped?lng:null);
      if(key&&last?.key===key&&r.dt-last.end<=gap&&(!imei||(samePair&&samePosition))){
        last.end=r.dt;last.events++;last.duration+=r.duration||0;
        if(r.bparty)last.contacts.add(r.bparty);
        if(subject)last.cdrs.add(subject);
        if(mapped){last.lat=lat;last.lng=lng;}
        continue;
      }
      const visit={key,cellId:r.firstCellId||'',address:r.firstAddress||'',start:r.dt,end:r.dt,
        events:1,duration:r.duration||0,contacts:new Set(r.bparty?[r.bparty]:[]),
        lat:mapped?lat:null,lng:mapped?lng:null,cdrs:new Set(subject?[subject]:[]),
        imei,subject,imsi,nextDistance:null,nextMinutes:null,towerRate:null};
      if(last){
        last.nextDistance=!imei||linkTowers(last,visit)?haversineKm(last,visit):null;
        last.nextMinutes=Math.max(0,(visit.start-last.end)/60000);
        if(last.nextDistance!=null&&last.nextMinutes>0)last.towerRate=last.nextDistance/(last.nextMinutes/60);
      }
      previous.set(imei,visit);
      out.push(visit);
    }
    return out;
  }

  const pairLabel=x=>[x.subject||'Number unavailable',x.imsi?'IMSI '+x.imsi:'IMSI unavailable'].join(' · ');
  const visitLabel=x=>(x.deviceNo?'IMEI '+x.imei+' · ':'')+pairLabel(x);
  const routeColor=i=>['#22d3ee','#ff8a42','#bd92ff','#4ade80','#ff709e','#facc15','#75a7ff'][i]||`hsl(${(i*137.508)%360},86%,66%)`;
  const compareButton=label=>`<button type="button" data-edit-imeis class="btn small secondary no-print" aria-haspopup="dialog">${label}</button>`;
  function renderDeviceScope(scope,rows){
    const box=$('movementDeviceSummary'),hint=$('movementScopeHint');
    $('movementClear').textContent=scope.multi?'Clear IMEIs':scope.byDevice?'Clear IMEI':'Clear subject/event';
    $('movement').classList.toggle('comparing-imeis',scope.multi);
    $('movementStartBtn').textContent=scope.multi?'First visit':'Start';
    $('movementEndBtn').textContent=scope.multi?'Last visit':'End';
    $('multiMapLegend').hidden=!scope.multi;
    box.hidden=!scope.byDevice;
    box.replaceChildren();
    hint.textContent=scope.byDevice
      ?'This map ignores the sidebar number, IMEI and IMSI filters. Other filters still apply.'
      :'Choose one IMEI or use Compare IMEIs to view several handsets together.';
    if(!scope.byDevice)return;
    const numbers=new Set(),sims=new Set(),pairs=new Map();
    const devices=new Map([...scope.devices].map((id,i)=>[id,{index:i+1,color:routeColor(i),mapped:0,total:0,pairs:new Map()}]));
    let mapped=0;
    for(const row of rows){
      if(row.subject)numbers.add(row.subject);
      if(row.imsi)sims.add(row.imsi);
      const device=devices.get(row.imei),label=pairLabel(row);
      device.total+=row.events;
      if(validCoords(row)){mapped+=row.events;device.mapped+=row.events;}
      if(scope.multi){
        row.color=device.color;row.deviceNo=device.index;
        device.pairs.set(label,(device.pairs.get(label)||0)+row.events);
      }else{
        if(!pairs.has(label))pairs.set(label,{color:routeColor(pairs.size),count:0});
        const pair=pairs.get(label);
        pair.count+=row.events;row.color=pair.color;
      }
    }
    const total=scope.events.length;
    const warning=!scope.range.valid?'':!total?'No dated events match the selection. Check the dates, source file and event type.'
      :!mapped?'No usable tower coordinates. Check the timeline below or import a CDR with tower latitude and longitude.'
      :mapped<total?fmtInt(total-mapped)+(total-mapped===1?' event has':' events have')+' no usable coordinates. See the timeline below.':'';
    const title=scope.multi?fmtInt(devices.size)+' IMEIs':'IMEI '+scope.devices.values().next().value;
    const chips=scope.multi?[...devices].map(([id,d])=>
      `<li class="device-track"><span class="track-number" style="background:${d.color}">${d.index}</span>
      <div><b>${id}</b> <small>${d.total?fmtInt(d.mapped)+' of '+fmtInt(d.total)+' mapped':'No matching events'}</small>
      ${[...d.pairs].map(([label,count])=>`<span>${escapeHtml(label)} × ${fmtInt(count)}</span>`).join('')}</div></li>`).join('')
      :[...pairs].map(([label,pair])=>
      `<li><i style="background:${pair.color}" aria-hidden="true"></i><span>${escapeHtml(label)}</span> <b>× ${fmtInt(pair.count)}</b></li>`).join('');
    box.innerHTML=`<div class="imei-heading"><strong>${title}</strong>
      <span>${fmtInt(numbers.size)} mobile number${numbers.size===1?'':'s'} · ${fmtInt(sims.size)} IMSI${sims.size===1?'':'s'} · ${fmtInt(mapped)} of ${fmtInt(total)} events mapped</span>
      ${compareButton(scope.multi?'Edit IMEIs':'Compare IMEIs')}</div>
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

  // Build each route independently. Missing coordinates break only that device's route.
  function routeParts(rows){
    const paths=[],arrows=[];
    let breaks=0;
    for(const visits of tracksByImei(rows).values()){
      const seen=new Set();
      let previous=null,line=[];
      const color=visits[0].deviceNo?visits[0].color:'#18d9ff';
      function flush(){if(line.length>1)paths.push({line,color,deviceNo:visits[0].deviceNo});line=[];}
      for(const current of visits){
        if(!validCoords(current)){flush();previous=null;continue;}
        const to=[current.lat,current.lng];
        if(previous){
          if(!linkTowers(previous,current)){flush();breaks++;}
          else if(+current.start>+previous.end){
            const from=[previous.lat,previous.lng],key=from.join(',')+'>'+to.join(',');
            if((from[0]!==to[0]||from[1]!==to[1])&&!seen.has(key)){
              seen.add(key);arrows.push({from,to,color});
            }
          }
        }
        line.push(to);previous=current;
      }
      flush();
    }
    return {paths,arrows,breaks};
  }
  // Draw screen-sized chevrons on accepted chronological links, recalculated on zoom.
  function redrawMovementArrows(){
    if(!movementMap||!movementArrowLayer)return;
    movementArrowLayer.clearLayers();
    if($('movementShowArrows')?.checked===false||!movementArrowSegments.length)return;
    const byColor=new Map();
    for(const {from,to,color} of movementArrowSegments){
      const a=movementMap.latLngToLayerPoint(from),b=movementMap.latLngToLayerPoint(to);
      const dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy);
      if(length<36)continue;
      const ux=dx/length,uy=dy/length,tx=a.x+dx*.62,ty=a.y+dy*.62;
      const wing=side=>movementMap.layerPointToLatLng(L.point(tx-ux*9-side*uy*5.5,ty-uy*9+side*ux*5.5));
      if(!byColor.has(color))byColor.set(color,[]);
      byColor.get(color).push([wing(1),movementMap.layerPointToLatLng(L.point(tx,ty)),wing(-1)]);
    }
    const style={pane:'movementRoutePane',interactive:false,lineCap:'round',lineJoin:'round',opacity:1};
    for(const [color,chevrons] of byColor){
      L.polyline(chevrons,{...style,weight:5.5,color:'#092038'}).addTo(movementArrowLayer);
      L.polyline(chevrons,{...style,weight:2.5,color}).addTo(movementArrowLayer);
    }
  }

  const towerPosition=x=>x.lat.toFixed(4)+','+x.lng.toFixed(4);
  function labelDeviceEndpoints(visits,layer){
    const positions=new Map();
    function add(row,caption){
      const key=towerPosition(row);
      if(!positions.has(key))positions.set(key,{at:[row.lat,row.lng],labels:[]});
      positions.get(key).labels.push(`<span style="color:${row.color}">${row.deviceNo} ${caption}</span>`);
    }
    for(const route of tracksByImei(visits).values()){
      const start=route[0],end=route.at(-1);
      if(towerPosition(start)===towerPosition(end))add(start,'Start / End');
      else{add(start,'Start');add(end,'End');}
    }
    for(const {at,labels} of positions.values()){
      const text=labels.slice(0,3).join('<br>')+(labels.length>3?'<br>+ '+fmtInt(labels.length-3)+' more':'');
      L.tooltip({permanent:true,direction:'top',offset:[0,-10],className:'movement-endpoint-label'})
        .setLatLng(at).setContent(text).addTo(layer);
    }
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

    const subjects=new Set(scope.byDevice?[]:scope.events.map(r=>r.cdrNo||''));
    const showRoutes=scope.byDevice||!!scope.subject||(subjects.size===1&&!subjects.has(''));
    const {paths,arrows,breaks}=routeParts(showRoutes?rows:[]);
    movementArrowLayer=L.layerGroup().addTo(movementLayer);
    movementArrowSegments=arrows;
    for(const {line,color,deviceNo} of paths){
      const style={pane:'movementRoutePane',interactive:false,dashArray:'6,6',dashOffset:deviceNo&&deviceNo%2===0?'6':'0'};
      if(scope.multi)L.polyline(line,{...style,weight:5,opacity:.75,color:'#092038'}).addTo(movementLayer);
      L.polyline(line,{...style,weight:scope.multi?3:2.5,opacity:scope.multi?1:.75,color,className:'movement-path'}).addTo(movementLayer);
    }
    redrawMovementArrows();
    if(!showRoutes)$('movementMapStatus').innerHTML+='<span class="metric-chip">Choose a number or IMEIs to show tower sequences</span>';
    if(breaks)$('movementMapStatus').innerHTML+=`<span class="metric-chip warntext">${fmtInt(breaks)} uncertain connection${breaks===1?'':'s'} hidden</span>`;


    // Group repeated visits at the same tower so markers remain readable.
    const towerGroups=new Map();
    pts.forEach(({x,i},j)=>{
      const k=towerPosition(x); // group co-located towers
      let t=towerGroups.get(k);
      if(!t)t={key:k,lat:x.lat,lng:x.lng,cellId:x.cellId,address:x.address,segments:0,events:0,first:x.start,last:x.end,contacts:new Set(),visits:[],cellEvents:new Map(),pairs:new Set(),devices:new Map()};
      const visit={x,i,j,seq:j+1};
      if(x.imei){
        t.pairs.add(pairLabel(x));
        t.devices.set(x.imei,(t.devices.get(x.imei)||0)+x.events);
      }
      t.visits.push(visit);t.segments++;t.events+=x.events||0;
      const cell=x.cellId||x.address||'Unknown cell';t.cellEvents.set(cell,(t.cellEvents.get(cell)||0)+(x.events||0));
      if(x.start<t.first)t.first=x.start;if(x.end>t.last)t.last=x.end;
      for(const n of x.contacts||[])t.contacts.add(n);
      towerGroups.set(k,t);
    });
    const repeatVisits=Math.max(0,pts.length-towerGroups.size);

    // Small radius circle markers remain readable when tower coordinates are close.
    for(const t of towerGroups.values()){
      const shared=scope.multi?t.devices.size>1:t.pairs.size>1;
      const marker=L.circleMarker([t.lat,t.lng],{pane:'movementTowerPane',renderer:movementCanvasRenderer,radius:Math.min(7,4+Math.log2(1+t.segments)*.6),color:scope.multi?'#092038':'#d9fbff',weight:scope.multi?2:1.2,fillColor:shared?'#f8fafc':t.visits[0].x.color||'#17c9e8',fillOpacity:.95}).addTo(movementLayer);
      movementTowerCounts.push({marker,events:t.events,visits:t.segments});
      for(const v of t.visits)movementPlaybackMarkers[v.j]=marker;
      const visits=t.visits.slice(0,15).map(v=>`#${v.seq} ${escapeHtml(dtFmt(v.x.start))}${v.x.imei?'<br>'+escapeHtml(visitLabel(v.x)):''}`).join('<br>');
      const devices=scope.multi&&shared?[...t.devices].map(([id,count])=>`<div>IMEI ${id} × ${fmtInt(count)}</div>`).join(''):'';
      if(devices)for(const v of t.visits)v.x.sharedDevices=devices;
      const cells=[...t.cellEvents.entries()].sort((a,b)=>b[1]-a[1]);
      const breakdown=cells.length>1?`<div><b>Grouped cells:</b><br>${cells.slice(0,15).map(([id,n])=>`${escapeHtml(id)}: ${fmtInt(n)} events`).join('<br>')}${cells.length>15?'<br>+ '+fmtInt(cells.length-15)+' more cells':''}</div>`:'';
      marker.bindPopup(`<div class="movement-popup"><div class="movement-popup-title">${escapeHtml(cells.length>1?'Grouped tower location':t.cellId||'Tower')}</div><div><b>Address:</b> ${escapeHtml(t.address||'—')}</div><div><b>CDR events:</b> ${fmtInt(t.events)} • <b>Grouped visits:</b> ${fmtInt(t.segments)}</div>${devices?'<div class="movement-popup-visits">'+devices+'</div>':''}${breakdown}<div><b>First:</b> ${escapeHtml(dtFmt(t.first))} • <b>Last:</b> ${escapeHtml(dtFmt(t.last))}</div><div><b>Coordinates:</b> ${Number(t.lat).toFixed(5)}, ${Number(t.lng).toFixed(5)}</div><div class="movement-popup-visits">${visits}${t.visits.length>15?'<br>+ '+fmtInt(t.visits.length-15)+' more visits':''}</div></div>`);
    }
    redrawMovementTowerCounts();
    const firstPt=pts[0]?.x,lastPt=pts[pts.length-1]?.x;
    const sameEndpoint=firstPt&&lastPt&&Math.abs(firstPt.lat-lastPt.lat)<1e-7&&Math.abs(firstPt.lng-lastPt.lng)<1e-7;
    if(scope.multi){
      labelDeviceEndpoints(movementPlaybackRows,movementLayer);
      movementStartMarker=movementPlaybackMarkers[0];
      movementEndMarker=movementPlaybackMarkers.at(-1);
    }else if(firstPt&&sameEndpoint){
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

    if(scope.multi){
      const shared=[...towerGroups.values()].filter(t=>t.devices.size>1).length;
      $('movementMapStatus').innerHTML+=`<span class="metric-chip">${fmtInt(shared)} shared tower location${shared===1?'':'s'}</span>`;
    }else if(scope.byDevice){
      movementStartMarker?.on('click',()=>movementPlaybackMarkers[0]?.openPopup());
      if(!sameEndpoint)movementEndMarker?.on('click',()=>movementPlaybackMarkers.at(-1)?.openPopup());
    }
    const slider=$('movementSlider');if(slider){slider.max=Math.max(0,movementPlaybackRows.length-1);slider.value=0;updateMovementPlayback(0,false,false);}
    const smsFocus=!scope.byDevice&&state.smsMovementFocus;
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
    setTimeout(()=>{if(generation!==mapGeneration)return;movementMap?.invalidateSize({pan:false});if(pts.length>1)movementMap?.fitBounds(fullBounds.pad(.08),{maxZoom:16});const f=!scope.byDevice&&state.smsMovementFocus;if(f&&f.at&&movementPlaybackRows.length&&(!f.subject||f.subject===($('movementCdr')?.value||''))){const target=+f.at;let best=0,gapBest=Infinity;movementPlaybackRows.forEach((x,i)=>{const a=+(x.start||0),b=+(x.end||x.start||0),g=target>=a&&target<=b?0:Math.min(Math.abs(target-a),Math.abs(target-b));if(g<gapBest){gapBest=g;best=i;}});updateMovementPlayback(best,true,true);}},220);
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
    if(movementPlaybackRows[0]?.deviceNo){
      stopMovementPlayback();
      updateMovementPlayback(which==='end'?movementPlaybackRows.length-1:0,true,false);
    }else marker.openTooltip?.();
  }

  function updateMovementPlayback(i,openPopup=true,pan=true){
    if(!movementPlaybackRows.length){$('movementPlaybackLabel').textContent='No movement selected';return;}
    movementPlaybackIndex=Math.max(0,Math.min(i,movementPlaybackRows.length-1));
    const r=movementPlaybackRows[movementPlaybackIndex];
    $('movementSlider').value=movementPlaybackIndex;
    $('movementPlaybackLabel').textContent=`#${movementPlaybackIndex+1} / ${movementPlaybackRows.length} • ${dtFmt(r.start)} • ${r.address||r.cellId||'Tower'}${r.imei?' • '+visitLabel(r):''}`;

    if(movementMap){
      const grouped=movementPlaybackMarkers[movementPlaybackIndex],ll=grouped?.getLatLng?.()||L.latLng(r.lat,r.lng);
      if(!movementPlaybackMarker){
        movementPlaybackMarker=L.circleMarker(ll,{
          pane:'movementAnchorPane',radius:11,color:'#ffffff',weight:3,
          fillColor:'#ffb454',fillOpacity:1
        }).addTo(movementMap);
        const el=movementPlaybackMarker.getElement?.();if(el)el.classList.add('movement-playback-pulse');
      }else movementPlaybackMarker.setLatLng(ll);
      movementPlaybackMarker.setStyle({fillColor:r.sharedDevices?'#fff':r.deviceNo?r.color:'#ffb454',color:r.sharedDevices?r.color:'#fff'});
      const next=r.nextDistance==null?'—':r.nextDistance.toFixed(1)+' km',gap=r.nextMinutes==null?'—':Math.round(r.nextMinutes)+' min';
      movementPlaybackMarker.bindPopup(`<div class="movement-popup"><div class="movement-popup-title">Visit #${movementPlaybackIndex+1}</div>${r.imei?'<div>'+escapeHtml(visitLabel(r))+'</div>':''}<div><b>Time:</b> ${escapeHtml(dtFmt(r.start))}${r.end&&+r.end!==+r.start?' – '+escapeHtml(dtFmt(r.end)):''}</div><div><b>Cell ID:</b> ${escapeHtml(r.cellId||'—')}</div><div><b>Tower:</b> ${escapeHtml(r.address||'—')}</div><div><b>Events:</b> ${fmtInt(r.events||0)} • <b>Next:</b> ${escapeHtml(next)} • <b>Gap:</b> ${escapeHtml(gap)}</div>${r.sharedDevices?'<div class="movement-popup-visits"><b>At this tower location across all visit times</b>'+r.sharedDevices+'</div>':''}</div>`);
      if(pan)movementMap.panTo(ll,{animate:!r.deviceNo,duration:.22});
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
    const data=scope.byDevice?scope.events:scope.records;
    const groups=new Map();
    for(const r of data){
      if(!range.valid||!r.dt||(!r.firstCellId&&!r.firstAddress))continue;
      const mins=window.CDRCore.sourceMinutes(r.dt);if(!withinNight(mins,start,end))continue;
      let nightKey=localDateKey(r.dt);if(wrap&&mins<=end)nightKey=shiftLocalDateKey(nightKey,-1);
      if(!scope.byDevice&&((range.from&&nightKey<range.from)||(range.to&&nightKey>range.to)))continue;
      const imei=scope.byDevice?imeiKey(r.imei):'',subject=subjectFor(r,imei)||'—';
      const groupKey=imei+'|'+subject+'|'+nightKey,towerKey=r.firstCellId||r.firstAddress;
      let g=groups.get(groupKey);if(!g)g={imei,subject,nightKey,events:0,first:null,last:null,towers:new Map()};
      g.events++;if(!g.first||r.dt<g.first)g.first=r.dt;if(!g.last||r.dt>g.last)g.last=r.dt;
      let t=g.towers.get(towerKey);if(!t)t={key:towerKey,cellId:r.firstCellId||'',address:r.firstAddress||'',events:0,first:null,last:null};
      t.events++;if(!t.first||r.dt<t.first)t.first=r.dt;if(!t.last||r.dt>t.last)t.last=r.dt;g.towers.set(towerKey,t);groups.set(groupKey,g);
    }
    const rows=[...groups.values()].map(g=>{
      const towers=[...g.towers.values()].sort((a,b)=>b.events-a.events||(a.first?.getTime?.()||0)-(b.first?.getTime?.()||0)),main=towers[0]||{key:'',cellId:'',address:'',events:0};
      return {...g,main,distinctTowers:g.towers.size,share:g.events?100*main.events/g.events:0};
    }).sort((a,b)=>a.nightKey.localeCompare(b.nightKey)||String(a.subject).localeCompare(String(b.subject)));
    const repeats=new Map();
    for(const r of rows){const k=r.imei+'|'+r.subject+'|'+r.main.key;repeats.set(k,(repeats.get(k)||0)+1);}
    for(const r of rows)r.repeatedMainNights=repeats.get(r.imei+'|'+r.subject+'|'+r.main.key)||0;
    const recurring=[...rows].sort((a,b)=>b.repeatedMainNights-a.repeatedMainNights||b.main.events-a.main.events)[0]||null;
    return {rows,start,end,wrap,recurring,totalEvents:rows.reduce((s,r)=>s+r.events,0),distinctMain:new Set(rows.map(r=>r.imei+'|'+r.subject+'|'+r.main.key)).size};
  }

  function renderMovement(){if(!$('movementTable'))return;
    stopMovementPlayback();
    const scope=movementSelection(),range=scope.range;
    if(scope.byDevice){
      const numbers=new Set();
      for(const r of state.records){
        const key=imeiKey(r.imei);
        if(!scope.devices.has(key))continue;
        const number=subjectFor(r,key);
        if(number)numbers.add(number);
      }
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
    const imeiHeader=scope.multi?'<th>IMEI</th>':'';
    const imeiCell=x=>scope.multi?`<td class="movement-device-id">${escapeHtml(x.imei)}</td>`:'';
    const lastTime=rows.reduce((last,x)=>!last||x.end>last?x.end:last,null);
    const towers=new Set(rows.map(x=>x.key).filter(Boolean));
    const dist=rows.reduce((s,x)=>s+(x.nextDistance||0),0);
    const smsFocus=!scope.byDevice&&state.smsMovementFocus&&state.smsMovementFocus.subject===scope.subject?new Date(state.smsMovementFocus.at):null;
    $('movementSummary').innerHTML=`<div class="kpis"><div class="kpi"><div class="v">${fmtInt(rows.length)}</div><div class="l">Tower segments</div></div><div class="kpi"><div class="v">${fmtInt(towers.size)}</div><div class="l">Distinct towers</div></div><div class="kpi"><div class="v">${dist.toFixed(1)} km</div><div class="l">${scope.multi?'Sum of IMEI distances':'Tower-to-tower total'}</div><div class="s">Estimated from tower coordinates</div></div><div class="kpi"><div class="v">${rows.length?dtFmt(rows[0].start):'—'}</div><div class="l">First segment</div></div><div class="kpi"><div class="v">${rows.length?dtFmt(lastTime):'—'}</div><div class="l">Last segment</div></div><div class="kpi"><div class="v">${range.from||range.to?(range.from||'Start')+' → '+(range.to||'End'):'All dates'}</div><div class="l">Movement date range</div></div>${smsFocus&&!isNaN(smsFocus)?`<div class="kpi"><div class="v">${dtFmt(smsFocus)}</div><div class="l">SMS time focus</div><div class="s">Nearest mapped tower segment highlighted</div></div>`:''}</div>`;
    $('movementTable').innerHTML=`<thead><tr><th>#</th>${imeiHeader}${scope.byDevice?'<th>Mobile number</th><th>IMSI</th>':''}<th>Start</th><th>End</th><th>Cell ID</th><th>Tower address</th><th>Events</th><th>Contacts</th><th>Duration</th><th>Next distance</th><th>Gap</th><th>Tower-to-tower rate</th><th>Map</th></tr></thead><tbody>${rows.slice(0,3000).map((x,i)=>`<tr><td>${i+1}</td>${imeiCell(x)}${scope.byDevice?`<td>${escapeHtml(x.subject||'—')}</td><td>${escapeHtml(x.imsi||'—')}</td>`:''}<td>${dtFmt(x.start)}</td><td>${dtFmt(x.end)}</td><td>${escapeHtml(x.cellId)}</td><td class="details">${escapeHtml(x.address)}</td><td class="num">${fmtInt(x.events)}</td><td class="num">${fmtInt(x.contacts.size)}</td><td class="num">${fmtDur(x.duration)}</td><td class="num">${x.nextDistance==null?'':x.nextDistance.toFixed(1)+' km'}</td><td class="num">${x.nextMinutes==null?'':Math.round(x.nextMinutes)+' min'}</td><td class="num ${x.towerRate>250?'warntext':''}">${x.towerRate==null?'':Math.round(x.towerRate)+' km/h'}</td><td>${mapLink(x)}</td></tr>`).join('')}</tbody>`;
    const stays=new Map();for(const x of rows){if(!x.key)continue;const k=x.imei+'|'+x.key;let s=stays.get(k)||{imei:x.imei,cellId:x.cellId,address:x.address,segments:0,events:0,spanMs:0,first:null,last:null};s.segments++;s.events+=x.events;s.spanMs+=Math.max(0,x.end-x.start);if(!s.first||x.start<s.first)s.first=x.start;if(!s.last||x.end>s.last)s.last=x.end;stays.set(k,s);}
    const stayRows=[...stays.values()].sort((a,b)=>b.spanMs-a.spanMs||b.events-a.events);
    $('towerStayTable').innerHTML=`<thead><tr>${imeiHeader}<th>Cell ID</th><th>Tower</th><th>Segments</th><th>Events</th><th>Approx. observed span</th><th>First</th><th>Last</th></tr></thead><tbody>${stayRows.slice(0,200).map(s=>`<tr>${imeiCell(s)}<td>${escapeHtml(s.cellId)}</td><td class="details">${escapeHtml(s.address)}</td><td>${s.segments}</td><td>${s.events}</td><td>${fmtDur(Math.round(s.spanMs/1000))}</td><td>${dtFmt(s.first)}</td><td>${dtFmt(s.last)}</td></tr>`).join('')}</tbody>`;

    const night=nightStayAnalysis(scope),nightLabel=`${String(Math.floor(night.start/60)).padStart(2,'0')}:${String(night.start%60).padStart(2,'0')}–${String(Math.floor(night.end/60)).padStart(2,'0')}:${String(night.end%60).padStart(2,'0')}`;
    if($('nightStaySummary')){
      const r=night.recurring;
      $('nightStaySummary').innerHTML=`<div class="kpis"><div class="kpi"><div class="v">${fmtInt(night.rows.length)}</div><div class="l">Subject-nights analysed</div><div class="s">${escapeHtml(nightLabel)}</div></div><div class="kpi"><div class="v">${fmtInt(night.totalEvents)}</div><div class="l">Nighttime CDR events</div></div><div class="kpi"><div class="v">${fmtInt(night.distinctMain)}</div><div class="l">Distinct main night towers</div></div><div class="kpi"><div class="v">${r?fmtInt(r.repeatedMainNights):'0'}</div><div class="l">Most repeated main tower</div><div class="s">${r?escapeHtml((r.main.cellId||r.main.address||'Tower')+' • '+r.subject+(scope.multi?' • IMEI '+r.imei:'')):'—'}</div></div></div>`;
    }
    if($('nightStayTable'))$('nightStayTable').innerHTML=night.rows.length?`<thead><tr>${imeiHeader}<th>Night</th><th>Subject</th><th>Main recorded night tower</th><th>First night event</th><th>Last night event</th><th>Night events</th><th>Main tower events</th><th>Main share</th><th>Distinct towers</th><th>Repeated as main tower</th></tr></thead><tbody>${night.rows.map(n=>{const endKey=night.wrap?shiftLocalDateKey(n.nightKey,1):n.nightKey;return `<tr>${imeiCell(n)}<td>${escapeHtml(displayLocalDateKey(n.nightKey))}${night.wrap?' → '+escapeHtml(displayLocalDateKey(endKey)):''}</td><td>${escapeHtml(n.subject)}</td><td class="details"><a href="#" class="link night-stay-filter" data-movement-device="${n.imei}" data-subject="${escAttr(n.subject)}" data-night="${escAttr(n.nightKey)}" data-cell="${escAttr(n.main.cellId||'')}" data-tower="${escAttr(n.main.address||'')}">${escapeHtml(n.main.cellId||n.main.address||'—')}</a>${n.main.cellId&&n.main.address?`<div class="tiny">${escapeHtml(n.main.address)}</div>`:''}</td><td>${dtFmt(n.first)}</td><td>${dtFmt(n.last)}</td><td class="num">${fmtInt(n.events)}</td><td class="num">${fmtInt(n.main.events)}</td><td class="num">${n.share.toFixed(1)}%</td><td class="num">${fmtInt(n.distinctTowers)}</td><td class="num">${fmtInt(n.repeatedMainNights)} night(s)</td></tr>`}).join('')}</tbody>`:`<tbody><tr><td colspan="${scope.multi?11:10}" class="empty">No nighttime tower records match the current subject, filters and Movement date range.</td></tr></tbody>`;

    if(!$('movement').classList.contains('hidden'))renderMovementMap(rows,scope);
  }


    function bind(){
      bindComparison();
      $('devices')?.addEventListener('click',event=>{
        const button=event.target.closest('[data-movement-imei]');
        if(!button)return;
        const imei=imeiKey(button.dataset.movementImei);
        if(!imei)return;
        if(!state.records.some(r=>imeiKey(r.imei)===imei)){showStatus('This IMEI is no longer loaded.','error');return;}
        showDeviceMap(imei);
      });
      $('movementImei').onchange=event=>{setMovementImei(event.target.value);renderMovement();};
      $('movementCdr').onchange=event=>{
        state.smsMovementFocus=null;
        if(movementImeis().length)renderMovement();
        else setSubjectEventScope(event.target.value);
      };
      $('movementClear').onclick=()=>{
        if(movementImeis().length){setMovementImei('');renderMovement();}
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
      movementDateRange,movementDateMatch,movementRows,routeParts,renderMovementMap,fitMovementMap,focusMovementEndpoint,updateMovementPlayback,
      stopMovementPlayback,scheduleMovementPlayback,toggleMovementPlayback,shiftLocalDateKey,
      displayLocalDateKey,nightStayAnalysis,renderMovement,bind,invalidateMap
    };
  };
})();
