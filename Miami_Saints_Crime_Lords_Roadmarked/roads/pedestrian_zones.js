/* Miami pedestrian navmesh. Load after pedestrian_zones_data.js is not required;
   load this file first, then pedestrian_zones_data.js. No external dependencies. */
(function (root) {
  "use strict";
  var data = null, triangles = [], zones = [], grid = Object.create(null),
      cellSize = 32, byZone = Object.create(null), byType = Object.create(null),
      areaBuckets = Object.create(null), totalArea = 0;

  function key(ix, iz) { return ix + ":" + iz; }
  function cellX(x) { return Math.floor(x / cellSize); }
  function cellZ(z) { return Math.floor(z / cellSize); }
  function addCell(ix, iz, index) {
    var k = key(ix, iz);
    if (!grid[k]) grid[k] = [];
    grid[k].push(index);
  }
  function barycentric(x, z, v) {
    var ax=v[0], az=v[1], bx=v[3], bz=v[4], cx=v[6], cz=v[7];
    var den=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);
    if (Math.abs(den)<1e-10) return null;
    var a=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/den;
    var b=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/den;
    var c=1-a-b;
    if (a < -1e-5 || b < -1e-5 || c < -1e-5) return null;
    return {a:a,b:b,c:c,y:a*v[2]+b*v[5]+c*v[8]};
  }
  function pointSegment(px,pz, ax,az,bx,bz) {
    var dx=bx-ax, dz=bz-az, d=dx*dx+dz*dz || 1;
    var t=Math.max(0,Math.min(1,((px-ax)*dx+(pz-az)*dz)/d));
    var x=ax+dx*t, z=az+dz*t;
    return {x:x,z:z,t:t,distance:Math.hypot(px-x,pz-z)};
  }
  function typeName(code) { return data.surfaceTypes[code] || "pedestrian"; }
  function resultFor(index, x, z, weights, distance) {
    var tri=triangles[index], zone=zones[tri.zoneIndex];
    var y=weights.y;
    return {walkable:true,x:x,z:z,y:y,type:typeName(tri.type),zoneId:zone.id,
      zoneName:zone.name,triangleIndex:index,distance:distance || 0};
  }
  function queryCandidates(x,z,radius) {
    var out=[], seen=Object.create(null), minX=cellX(x-radius), maxX=cellX(x+radius),
        minZ=cellZ(z-radius), maxZ=cellZ(z+radius);
    for (var iz=minZ; iz<=maxZ; iz++) for (var ix=minX; ix<=maxX; ix++) {
      var a=grid[key(ix,iz)] || [];
      for (var j=0;j<a.length;j++) if (!seen[a[j]]) { seen[a[j]]=1; out.push(a[j]); }
    }
    return out;
  }
  function load(payload) {
    data=payload; triangles=[]; zones=data.zones || []; grid=Object.create(null);
    byZone=Object.create(null); byType=Object.create(null); areaBuckets=Object.create(null);
    cellSize=data.cellSize || 32; totalArea=0;
    var records=data.triangles || [];
    for (var i=0;i<records.length;i++) {
      var r=records[i], zoneIndex=0;
      // Zone ranges are contiguous and stored in source-mesh order.
      var lo=0, hi=zones.length-1;
      while (lo<=hi) {
        var mid=(lo+hi)>>1, z=zones[mid];
        if (i<z.start) hi=mid-1;
        else if (i>=z.start+z.count) lo=mid+1;
        else { zoneIndex=mid; break; }
      }
      var tri={v:r,zoneIndex:zoneIndex,type:r[9],minX:Math.min(r[0],r[3],r[6]),
        maxX:Math.max(r[0],r[3],r[6]),minZ:Math.min(r[1],r[4],r[7]),
        maxZ:Math.max(r[1],r[4],r[7])};
      triangles.push(tri);
      var x0=cellX(tri.minX), x1=cellX(tri.maxX), z0=cellZ(tri.minZ), z1=cellZ(tri.maxZ);
      for (var iz=z0;iz<=z1;iz++) for (var ix=x0;ix<=x1;ix++) addCell(ix,iz,i);
      var area=Math.abs((r[3]-r[0])*(r[7]-r[1])-(r[4]-r[1])*(r[6]-r[0]))*0.5;
      var zoneId=zones[zoneIndex].id, type=typeName(tri.type);
      var bucketKey=zoneId+"|"+type;
      if (!areaBuckets[bucketKey]) areaBuckets[bucketKey]={area:0,items:[]};
      areaBuckets[bucketKey].area+=area; areaBuckets[bucketKey].items.push({index:i,area:area});
      byZone[zoneId]=byZone[zoneId] || {area:0,count:0}; byZone[zoneId].area+=area; byZone[zoneId].count++;
      byType[type]=byType[type] || {area:0,count:0}; byType[type].area+=area; byType[type].count++;
      totalArea+=area;
    }
    return getSummary();
  }
  function getZoneAt(x,z,yHint,maxHeightDifference) {
    if (!data) return null;
    var list=grid[key(cellX(x),cellZ(z))] || [], best=null;
    for (var i=0;i<list.length;i++) {
      var index=list[i], tri=triangles[index];
      if (x<tri.minX-1e-5 || x>tri.maxX+1e-5 || z<tri.minZ-1e-5 || z>tri.maxZ+1e-5) continue;
      var w=barycentric(x,z,tri.v); if (!w) continue;
      if (yHint!=null && maxHeightDifference!=null && Math.abs(w.y-yHint)>maxHeightDifference) continue;
      if (!best || (yHint==null ? w.y>best.y : Math.abs(w.y-yHint)<best.heightDelta)) {
        best=resultFor(index,x,z,w,0); best.heightDelta=yHint==null?0:Math.abs(w.y-yHint);
      }
    }
    if (best) delete best.heightDelta;
    return best;
  }
  function nearestWalkable(x,z,maxDistance,yHint,filter) {
    if (!data) return null;
    maxDistance=maxDistance==null?25:Math.max(0,maxDistance);
    var indices=queryCandidates(x,z,maxDistance), best=null;
    for (var i=0;i<indices.length;i++) {
      var index=indices[i], tri=triangles[index], zone=zones[tri.zoneIndex], type=typeName(tri.type);
      if (filter && filter.zoneId && filter.zoneId!==zone.id) continue;
      if (filter && filter.type && filter.type!==type) continue;
      var w=barycentric(x,z,tri.v);
      if (w) {
        var cand=resultFor(index,x,z,w,0);
        var hdelta=yHint==null?0:Math.abs(cand.y-yHint);
        if (!best || (yHint==null ? cand.y>best.value.y : hdelta<best.hdelta)) best={value:cand,distance:0,hdelta:hdelta};
        continue;
      }
      var v=tri.v, p1=pointSegment(x,z,v[0],v[1],v[3],v[4]),
          p2=pointSegment(x,z,v[3],v[4],v[6],v[7]),
          p3=pointSegment(x,z,v[6],v[7],v[0],v[1]);
      var p=p1.distance<=p2.distance && p1.distance<=p3.distance?p1:(p2.distance<=p3.distance?p2:p3);
      if (p.distance>maxDistance || (best && p.distance>best.distance)) continue;
      var yy, edgeA, edgeB;
      if (p===p1) {edgeA=0;edgeB=1;} else if (p===p2) {edgeA=1;edgeB=2;} else {edgeA=2;edgeB=0;}
      var yi=v[edgeA*3+2], yj=v[edgeB*3+2]; yy=yi+(yj-yi)*p.t;
      var hdelta2=yHint==null?0:Math.abs(yy-yHint);
      if (!best || p.distance<best.distance-1e-6 || (Math.abs(p.distance-best.distance)<1e-6 && hdelta2<best.hdelta)) {
        best={distance:p.distance,hdelta:hdelta2,value:resultFor(index,p.x,p.z,{y:yy},p.distance)};
      }
    }
    return best?best.value:null;
  }
  function randomPoint(zoneId,type) {
    if (!data) return null;
    var keys=[];
    if (zoneId && type) keys=[zoneId+"|"+type];
    else if (zoneId) zones.forEach(function(z){if(z.id===zoneId) Object.keys(areaBuckets).forEach(function(k){if(k.indexOf(zoneId+"|")===0)keys.push(k);});});
    else if (type) keys=Object.keys(areaBuckets).filter(function(k){return k.slice(k.lastIndexOf("|")+1)===type;});
    else keys=Object.keys(areaBuckets);
    var candidates=[]; keys.forEach(function(k){if(areaBuckets[k])candidates.push(areaBuckets[k]);});
    var total=candidates.reduce(function(s,b){return s+b.area;},0); if(!total)return null;
    var roll=Math.random()*total, bucket=candidates[0];
    for(var b=0;b<candidates.length;b++){if(roll<candidates[b].area){bucket=candidates[b];break;}roll-=candidates[b].area;}
    var pick=Math.random()*bucket.area, item=bucket.items[0];
    for(var j=0;j<bucket.items.length;j++){if(pick<bucket.items[j].area){item=bucket.items[j];break;}pick-=bucket.items[j].area;}
    var tri=triangles[item.index].v, u=Math.random(), v=Math.random();
    if(u+v>1){u=1-u;v=1-v;} var a=1-u-v;
    var x=a*tri[0]+u*tri[3]+v*tri[6], z=a*tri[1]+u*tri[4]+v*tri[7], y=a*tri[2]+u*tri[5]+v*tri[8];
    return resultFor(item.index,x,z,{y:y},0);
  }
  function canWalkSegment(x1,z1,x2,z2,stepDistance,maxStepHeight) {
    stepDistance=stepDistance||1.5; maxStepHeight=maxStepHeight==null?1.25:maxStepHeight;
    var len=Math.hypot(x2-x1,z2-z1), steps=Math.max(1,Math.ceil(len/stepDistance)), prev=null;
    for(var i=0;i<=steps;i++){
      var t=i/steps, p=getZoneAt(x1+(x2-x1)*t,z1+(z2-z1)*t);
      if(!p) return false;
      if(prev && Math.abs(p.y-prev.y)>maxStepHeight) return false;
      prev=p;
    }
    return true;
  }
  function getZones() { return zones.map(function(z){return {id:z.id,name:z.name,area:z.area,triangleCount:z.count,bounds:z.bounds,typeCounts:z.typeCounts};}); }
  function getSummary() { return {zoneCount:zones.length,triangleCount:triangles.length,walkableArea:totalArea,
    sidewalk:byType.sidewalk||{count:0,area:0},plaza:byType.plaza||{count:0,area:0},
    park:byType.park||{count:0,area:0},waterfront:byType.waterfront||{count:0,area:0}}; }
  root.MIAMI_PEDESTRIAN_ZONES={load:load,isWalkable:function(x,z,yHint,maxHeightDifference){return !!getZoneAt(x,z,yHint,maxHeightDifference);},
    getZoneAt:getZoneAt,nearestWalkable:nearestWalkable,randomPoint:randomPoint,
    canWalkSegment:canWalkSegment,getZones:getZones,getSummary:getSummary};
})(window);
