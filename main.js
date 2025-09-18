
// Main Leaflet + Turf client-side logic
var map = L.map('map').setView([14.6, 120.97], 10);

// Base layer
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
}).addTo(map);

// Layers containers
var floodLayer = L.geoJSON(null, {style: {color: '#1f78b4', weight:1, fillOpacity:0.3}});
var quakeLayer = L.geoJSON(null, {style: {color: '#e31a1c', weight:1, fillOpacity:0.25}});
var tsunamiLayer = L.geoJSON(null, {style: {color: '#6a3d9a', weight:1, fillOpacity:0.25}});
var sheltersLayer = L.geoJSON(null, {
    pointToLayer: function(feature, latlng){
        return L.marker(latlng);
    },
    onEachFeature: function(feature, layer){
        var p = feature.properties || {};
        layer.bindPopup('<b>'+ (p.name||'Shelter') +'</b><br/>' + (p.info||''));
    }
});
var routesLayer = L.geoJSON(null, {style: {color:'#ff7f00', weight:4}});

// Add to map initially
floodLayer.addTo(map);
quakeLayer.addTo(map);
tsunamiLayer.addTo(map);
sheltersLayer.addTo(map);
routesLayer.addTo(map);

// Load GeoJSON data
fetch('/data/flood_zones.geojson').then(r=>r.json()).then(d=>floodLayer.addData(d));
fetch('/data/earthquake_zones.geojson').then(r=>r.json()).then(d=>quakeLayer.addData(d));
fetch('/data/tsunami_zones.geojson').then(r=>r.json()).then(d=>tsunamiLayer.addData(d));
fetch('/data/shelters.geojson').then(r=>r.json()).then(d=>sheltersLayer.addData(d));
fetch('/data/evac_routes.geojson').then(r=>r.json()).then(d=>routesLayer.addData(d));

// Layer toggle controls
document.getElementById('layer-flood').addEventListener('change', function(e){
    if(this.checked) map.addLayer(floodLayer); else map.removeLayer(floodLayer);
});
document.getElementById('layer-earthquake').addEventListener('change', function(e){
    if(this.checked) map.addLayer(quakeLayer); else map.removeLayer(quakeLayer);
});
document.getElementById('layer-tsunami').addEventListener('change', function(e){
    if(this.checked) map.addLayer(tsunamiLayer); else map.removeLayer(tsunamiLayer);
});
document.getElementById('layer-shelters').addEventListener('change', function(e){
    if(this.checked) map.addLayer(sheltersLayer); else map.removeLayer(sheltersLayer);
});
document.getElementById('layer-routes').addEventListener('change', function(e){
    if(this.checked) map.addLayer(routesLayer); else map.removeLayer(routesLayer);
});

// Click to find nearest shelter
map.on('click', function(e){
    var lng = e.latlng.lng, lat = e.latlng.lat;
    document.getElementById('info').innerHTML = 'Searching nearest shelter...';
    fetch('/api/nearest_shelter/'+lng+'/'+lat).then(r=>r.json()).then(function(shelter){
        var coords = shelter.geometry.coordinates;
        var p = shelter.properties || {};
        document.getElementById('info').innerHTML = '<b>Nearest shelter:</b> ' + (p.name||'Shelter') + '<br/>' + (p.info||'') + '<br/><b>Coords:</b> ' + coords[1].toFixed(5) + ', ' + coords[0].toFixed(5);
        // Draw a straight route line (prototype)
        var route = {
            "type":"Feature",
            "geometry": { "type":"LineString", "coordinates":[ [lng, lat], coords ] }
        };
        routesLayer.clearLayers();
        routesLayer.addData(route);
        // Check if route intersects any hazard polygon (flood/tsunami/quake)
        var routeLine = turf.lineString([ [lng, lat], coords ]);
        var intersectFlood = false, intersectTsu = false, intersectQuake = false;
        if(window._floodGeo) intersectFlood = turf.booleanCrosses(routeLine, window._floodGeo) || turf.booleanWithin(routeLine, window._floodGeo);
        if(window._tsuGeo) intersectTsu = turf.booleanCrosses(routeLine, window._tsuGeo) || turf.booleanWithin(routeLine, window._tsuGeo);
        if(window._quakeGeo) intersectQuake = turf.booleanCrosses(routeLine, window._quakeGeo) || turf.booleanWithin(routeLine, window._quakeGeo);
        var warnings = [];
        if(intersectFlood) warnings.push('Route crosses flood zone');
        if(intersectTsu) warnings.push('Route crosses tsunami inundation zone');
        if(intersectQuake) warnings.push('Route passes earthquake hazard zone');
        if(warnings.length) {
            document.getElementById('info').innerHTML += '<br/><b style="color:#c00">Warning:</b> ' + warnings.join('; ');
        }
    });
});

// Preload geojson into turf globals for simple intersection checks
Promise.all([
    fetch('/data/flood_zones.geojson').then(r=>r.json()),
    fetch('/data/tsunami_zones.geojson').then(r=>r.json()),
    fetch('/data/earthquake_zones.geojson').then(r=>r.json())
]).then(function(vals){
    window._floodGeo = vals[0];
    window._tsuGeo = vals[1];
    window._quakeGeo = vals[2];
});

// Download combined GeoJSON
document.getElementById('download-map').addEventListener('click', function(){
    Promise.all([
        fetch('/data/flood_zones.geojson').then(r=>r.json()),
        fetch('/data/earthquake_zones.geojson').then(r=>r.json()),
        fetch('/data/tsunami_zones.geojson').then(r=>r.json()),
        fetch('/data/shelters.geojson').then(r=>r.json()),
        fetch('/data/evac_routes.geojson').then(r=>r.json())
    ]).then(function(dlist){
        var combined = {"type":"FeatureCollection","features":[]};
        dlist.forEach(function(d){ if(d && d.features) combined.features = combined.features.concat(d.features); });
        var blob = new Blob([JSON.stringify(combined, null, 2)], {type:'application/json'});
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a'); a.href = url; a.download = 'disaster_layers.geojson'; a.click();
        URL.revokeObjectURL(url);
    });
});
