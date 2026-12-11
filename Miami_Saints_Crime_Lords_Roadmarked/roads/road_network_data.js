/* Loads GLB-surface-derived centerlines and their pre-sampled 3D lane geometry. */
(function(root){
  "use strict";
  var api=root.MIAMI_ROAD_NETWORK;
  var definitions=root.MIAMI_ROAD_DEFINITIONS||[];
  if(!api) throw new Error("Load road_network.js before road_network_data.js");
  definitions.forEach(function(def){
    var road=api.addRoad(def.centerLine,def.width,def.type,def.district,def);
    if(road){road.id=def.id;road.name=def.name;road.sourceConfidence=def.sourceConfidence;road.source=def.source;road.sourceWorldLength=def.sourceWorldLength;}
  });
  api.finalize();
  root.MIAMI_SAINTS_ROADS=api;
})(window);
