/*
 * Miami Saints: Crime Lords road geometry + NPC navigation graph.
 * Coordinate system: X/Z world plane (GLB Y is vertical). Each road is directed by the order of
 * its centerLine points. "Left" and "right" are from an observer travelling
 * from the first point to the last point. Traffic keeps right (US-style).
 */
(function (root) {
  "use strict";

  var roads = [];
  var nodes = [];
  var edges = [];
  var lanes = [];
  var finalized = false;
  var nextRoad = 1;

  function point(p) {
    if (Array.isArray(p)) return { x: Number(p[0]), z: Number(p[1]), y: Number.isFinite(Number(p[2])) ? Number(p[2]) : 0 };
    return { x: Number(p.x), z: Number(p.z), y: Number.isFinite(Number(p.y)) ? Number(p.y) : 0 };
  }
  function vecLength(x, z) { return Math.sqrt(x * x + z * z); }
  function unit(x, z) {
    var len = vecLength(x, z) || 1;
    return { x: x / len, z: z / len };
  }
  function leftNormal(a, b) {
    var d = unit(b.x - a.x, b.z - a.z);
    return { x: -d.z, z: d.x };
  }
  function dot(a, b) { return a.x * b.x + a.z * b.z; }
  function copyPoints(points) {
    return points.map(function (p) { return { x: p.x, z: p.z, y: Number(p.y) || 0 }; });
  }

  // Parallel offset with miter joins so the boundaries remain continuous at bends.
  function offsetPolyline(points, offset) {
    if (points.length < 2) return copyPoints(points);
    return points.map(function (p, i) {
      var n;
      if (i === 0) n = leftNormal(points[0], points[1]);
      else if (i === points.length - 1) n = leftNormal(points[i - 1], points[i]);
      else {
        var n1 = leftNormal(points[i - 1], points[i]);
        var n2 = leftNormal(points[i], points[i + 1]);
        var m = unit(n1.x + n2.x, n1.z + n2.z);
        var denom = dot(m, n2);
        if (Math.abs(denom) < 0.25) {
          n = n2;
        } else {
          var scale = offset / denom;
          var maxScale = Math.abs(offset) * 3.0;
          if (Math.abs(scale) > maxScale) scale = Math.sign(scale) * maxScale;
          return { x: p.x + m.x * scale, z: p.z + m.z * scale, y: Number(p.y) || 0 };
        }
      }
      return { x: p.x + n.x * offset, z: p.z + n.z * offset, y: Number(p.y) || 0 };
    });
  }

  function reverse(points) { return copyPoints(points).reverse(); }

  function addRoad(rawPoints, width, type, district, options) {
    options = options || {};
    if (finalized) throw new Error("Road network is already finalized.");
    if (!Array.isArray(rawPoints) || rawPoints.length < 2) return null;
    width = Number(width) || 14;
    var center = rawPoints.map(point);
    var clean = [];
    center.forEach(function (p) {
      var last = clean[clean.length - 1];
      if (!last || vecLength(p.x - last.x, p.z - last.z) > 0.001) clean.push(p);
    });
    if (clean.length < 2) return null;

    var id = "road_" + String(nextRoad++).padStart(4, "0");
    var half = width / 2;
    var laneWidth = width / 2;
    var laneOffset = width / 4;
    var road = {
      id: id,
      name: (district || "Regional") + " " + id,
      district: district || "Regional",
      type: type || "local",
      trafficSide: "right",
      twoWay: true,
      width: width,
      laneWidth: laneWidth,
      centerLine: copyPoints(clean),
      source: options.source || "digitized",
      leftBoundary: options.leftBoundary ? options.leftBoundary.map(point) : offsetPolyline(clean, half),
      rightBoundary: options.rightBoundary ? options.rightBoundary.map(point) : offsetPolyline(clean, -half),
      leftLine: options.leftLine ? options.leftLine.map(point) : (options.leftBoundary ? options.leftBoundary.map(point) : offsetPolyline(clean, half)),
      rightLine: options.rightLine ? options.rightLine.map(point) : (options.rightBoundary ? options.rightBoundary.map(point) : offsetPolyline(clean, -half)),
      leftShoulderBoundary: options.leftShoulderBoundary ? options.leftShoulderBoundary.map(point) : offsetPolyline(clean, half + 4.5),
      rightShoulderBoundary: options.rightShoulderBoundary ? options.rightShoulderBoundary.map(point) : offsetPolyline(clean, -half - 4.5),
      lanes: [],
      laneCenterLines: null,
      graphNodeIds: [],
      length: 0
    };

    for (var i = 0; i < clean.length - 1; i++) {
      road.length += vecLength(clean[i + 1].x - clean[i].x, clean[i + 1].z - clean[i].z);
    }

    // Right-hand traffic: forward traffic occupies the right side of the
    // directed centerline; reverse traffic occupies the opposite side.
    var forward = {
      id: id + "_lane_forward",
      roadId: id,
      direction: "forward",
      travelSide: "right",
      laneWidth: laneWidth,
      centerLine: (options.laneCenterLines && options.laneCenterLines.forward) ? options.laneCenterLines.forward.map(point) : offsetPolyline(clean, -laneOffset)
    };
    var backward = {
      id: id + "_lane_reverse",
      roadId: id,
      direction: "reverse",
      travelSide: "right",
      laneWidth: laneWidth,
      centerLine: (options.laneCenterLines && options.laneCenterLines.reverse) ? options.laneCenterLines.reverse.map(point) : reverse(offsetPolyline(clean, laneOffset))
    };
    road.lanes = [forward, backward];
    road.laneCenterLines = { forward: forward.centerLine, reverse: backward.centerLine };
    roads.push(road);
    lanes.push(forward, backward);
    return road;
  }

  function cross2(ax, az, bx, bz) { return ax * bz - az * bx; }
  function segmentIntersection(a, b, c, d) {
    var rx = b.x - a.x, rz = b.z - a.z;
    var sx = d.x - c.x, sz = d.z - c.z;
    var den = cross2(rx, rz, sx, sz);
    if (Math.abs(den) < 1e-8) return null;
    var qx = c.x - a.x, qz = c.z - a.z;
    var t = cross2(qx, qz, sx, sz) / den;
    var u = cross2(qx, qz, rx, rz) / den;
    var eps = 1e-7;
    if (t < -eps || t > 1 + eps || u < -eps || u > 1 + eps) return null;
    t = Math.max(0, Math.min(1, t));
    u = Math.max(0, Math.min(1, u));
    return { t: t, u: u, point: { x: a.x + rx * t, z: a.z + rz * t } };
  }

  function finalize() {
    if (finalized) return summary();
    var segments = [];
    roads.forEach(function (road) {
      for (var i = 0; i < road.centerLine.length - 1; i++) {
        segments.push({
          road: road,
          index: i,
          a: road.centerLine[i],
          b: road.centerLine[i + 1],
          marks: [
            { t: 0, point: road.centerLine[i] },
            { t: 1, point: road.centerLine[i + 1] }
          ]
        });
      }
    });

    // Split road segments at every crossing, T-junction and shared endpoint.
    for (var i = 0; i < segments.length; i++) {
      for (var j = i + 1; j < segments.length; j++) {
        if (segments[i].road.id === segments[j].road.id) continue;
        var hit = segmentIntersection(segments[i].a, segments[i].b, segments[j].a, segments[j].b);
        if (!hit) continue;
        var yi = (Number(segments[i].a.y) || 0) + ((Number(segments[i].b.y) || 0) - (Number(segments[i].a.y) || 0)) * hit.t;
        var yj = (Number(segments[j].a.y) || 0) + ((Number(segments[j].b.y) || 0) - (Number(segments[j].a.y) || 0)) * hit.u;
        if (Math.abs(yi - yj) > 1.25) continue;
        hit.point.y = (yi + yj) * 0.5;
        segments[i].marks.push({ t: hit.t, point: hit.point });
        segments[j].marks.push({ t: hit.u, point: hit.point });
      }
    }

    var nodesByKey = Object.create(null);
    function getNode(p) {
      var key = Math.round(p.x * 100) + ":" + Math.round(p.z * 100) + ":" + Math.round((Number(p.y) || 0) * 100);
      var node = nodesByKey[key];
      if (!node) {
        node = { id: "node_" + String(nodes.length + 1).padStart(4, "0"), x: p.x, z: p.z, y: Number(p.y) || 0, type: "bend", roadIds: [], edgeIds: [] };
        nodesByKey[key] = node;
        nodes.push(node);
      }
      return node;
    }

    var byRoad = Object.create(null);
    roads.forEach(function (r) { byRoad[r.id] = []; });
    segments.forEach(function (seg) {
      seg.marks.sort(function (a, b) { return a.t - b.t; });
      var marks = [];
      seg.marks.forEach(function (m) {
        var last = marks[marks.length - 1];
        if (!last || Math.abs(last.t - m.t) > 1e-7) marks.push(m);
      });
      marks.forEach(function (m) {
        var list = byRoad[seg.road.id];
        var last = list[list.length - 1];
        if (!last || vecLength(last.x - m.point.x, last.z - m.point.z) > 0.001) list.push(m.point);
      });
    });

    roads.forEach(function (road) {
      var chain = byRoad[road.id];
      var nodeChain = [];
      chain.forEach(function (p) {
        var node = getNode(p);
        if (!nodeChain.length || nodeChain[nodeChain.length - 1].id !== node.id) nodeChain.push(node);
        if (node.roadIds.indexOf(road.id) === -1) node.roadIds.push(road.id);
      });
      road.graphNodeIds = nodeChain.map(function (n) { return n.id; });
      for (var k = 0; k < nodeChain.length - 1; k++) {
        var from = nodeChain[k], to = nodeChain[k + 1];
        var len = vecLength(to.x - from.x, to.z - from.z);
        if (len < 0.01) continue;
        var edge = {
          id: "edge_" + String(edges.length + 1).padStart(5, "0"),
          roadId: road.id,
          from: from.id,
          to: to.id,
          length: len,
          forwardLaneId: road.id + "_lane_forward",
          reverseLaneId: road.id + "_lane_reverse"
        };
        edges.push(edge);
        from.edgeIds.push(edge.id);
        to.edgeIds.push(edge.id);
      }
    });

    nodes.forEach(function (node) {
      node.type = node.edgeIds.length >= 3 ? "intersection" : (node.edgeIds.length <= 1 ? "endpoint" : "bend");
      node.connectionCount = node.edgeIds.length;
    });
    finalized = true;
    return summary();
  }

  function summary() {
    return {
      roadCount: roads.length,
      laneCount: lanes.length,
      graphNodeCount: nodes.length,
      graphEdgeCount: edges.length,
      intersectionCount: nodes.filter(function (n) { return n.type === "intersection"; }).length,
      totalRoadLength: roads.reduce(function (sum, r) { return sum + r.length; }, 0),
      finalized: finalized
    };
  }

  function getRoad(id) {
    for (var i = 0; i < roads.length; i++) if (roads[i].id === id) return roads[i];
    return null;
  }

  function nearestLane(x, z, maxDistance) {
    var best = null;
    var limit = (maxDistance == null) ? Infinity : maxDistance;
    lanes.forEach(function (lane) {
      for (var i = 0; i < lane.centerLine.length - 1; i++) {
        var a = lane.centerLine[i], b = lane.centerLine[i + 1];
        var dx = b.x - a.x, dz = b.z - a.z;
        var denom = dx * dx + dz * dz || 1;
        var t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / denom));
        var px = a.x + dx * t, pz = a.z + dz * t;
        var dist = vecLength(x - px, z - pz);
        if (dist < limit && (!best || dist < best.distance)) {
          best = {
            roadId: lane.roadId, laneId: lane.id, direction: lane.direction,
            position: { x: px, z: pz, y: (Number(a.y) || 0) + ((Number(b.y) || 0) - (Number(a.y) || 0)) * t },
            heading: Math.atan2(dx, dz), distance: dist,
            segmentIndex: i, segmentT: t
          };
        }
      }
    });
    return best;
  }

  function nearestNode(x, z, maxDistance) {
    var best = null, limit = (maxDistance == null) ? Infinity : maxDistance;
    nodes.forEach(function (n) {
      var d = vecLength(x - n.x, z - n.z);
      if (d < limit && (!best || d < best.distance)) best = { id: n.id, x: n.x, z: n.z, y: n.y, type: n.type, distance: d };
    });
    return best;
  }

  // Shortest path over the bidirectional road graph. Steps contain the correct
  // one-way lane identifier for the direction travelled by the NPC.
  function routeBetween(startNodeId, endNodeId) {
    if (!finalized) finalize();
    if (startNodeId === endNodeId) return [];
    var dist = Object.create(null), previous = Object.create(null), visited = Object.create(null);
    nodes.forEach(function (n) { dist[n.id] = Infinity; });
    if (dist[startNodeId] == null || dist[endNodeId] == null) return null;
    dist[startNodeId] = 0;
    while (true) {
      var current = null, best = Infinity;
      Object.keys(dist).forEach(function (id) {
        if (!visited[id] && dist[id] < best) { best = dist[id]; current = id; }
      });
      if (current == null || current === endNodeId) break;
      visited[current] = true;
      var node = nodes.find(function (n) { return n.id === current; });
      node.edgeIds.forEach(function (edgeId) {
        var edge = edges.find(function (e) { return e.id === edgeId; });
        var forward = edge.from === current;
        var next = forward ? edge.to : edge.from;
        var alt = dist[current] + edge.length;
        if (alt < dist[next]) {
          dist[next] = alt;
          previous[next] = {
            nodeId: current, edgeId: edge.id, roadId: edge.roadId,
            direction: forward ? "forward" : "reverse",
            laneId: forward ? edge.forwardLaneId : edge.reverseLaneId
          };
        }
      });
    }
    if (!isFinite(dist[endNodeId])) return null;
    var steps = [], cursor = endNodeId;
    while (cursor !== startNodeId) {
      var p = previous[cursor];
      if (!p) return null;
      steps.push({ edgeId: p.edgeId, roadId: p.roadId, direction: p.direction, laneId: p.laneId, from: p.nodeId, to: cursor });
      cursor = p.nodeId;
    }
    return steps.reverse();
  }

  function toJSON() {
    return { version: 1, coordinateSystem: "GLB world coordinates X/Z ground plane; Y vertical", leftRightConvention: "looking from first centerLine point to last", trafficSide: "right", summary: summary(), roads: roads, lanes: lanes, nodes: nodes, edges: edges };
  }

  root.MIAMI_ROAD_NETWORK = {
    roads: roads,
    lanes: lanes,
    nodes: nodes,
    edges: edges,
    addRoad: addRoad,
    finalize: finalize,
    summary: summary,
    getRoad: getRoad,
    nearestLane: nearestLane,
    nearestNode: nearestNode,
    routeBetween: routeBetween,
    toJSON: toJSON
  };
})(window);
