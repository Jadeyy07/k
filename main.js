var map = L.map('map').setView([14.6, 120.97], 10);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
}).addTo(map);

var floodLayer = L.geoJSON(null, {style: {color: '#1f78b4', weight:1, fillOpacity:0.3}});
var quakeLayer = L.geoJSON(null, {style: {color: '#e31a1c', weight:1, fillOpacity:0.25}});
var tsunamiLayer = L.geoJSON(null, {style: {color: '#6a3d9a', weight:1, fillOpacity:0.25}});
var sheltersLayer = L.geoJSON(null, {
    pointToLayer: function(f, latlng){ return L.marker(latlng); },
    onEachFeature: function(f, l){
        var p = f.properties || {};
        l.bindPopup('<b>'+ (p.name||'Shelter') +'</b><br/>' + (p.info||''));
    }
});
var routesLayer = L.geoJSON(null, {style: {color:'#ff7f00', weight:4}});

floodLayer.addTo(map);
quakeLayer.addTo(map);
tsunamiLayer.addTo(map);
sheltersLayer.addTo(map);
routesLayer.addTo(map);

fetch('/data/flood_zones.geojson').then(r=>r.json()).then(d=>floodLayer.addData(d));
fetch('/data/earthquake_zones.geojson').then(r=>r.json()).then(d=>quakeLayer.addData(d));
fetch('/data/tsunami_zones.geojson').then(r=>r.json()).then(d=>tsunamiLayer.addData(d));
fetch('/data/shelters.geojson').then(r=>r.json()).then(d=>sheltersLayer.addData(d));
fetch('/data/evac_routes.geojson').then(r=>r.json()).then(d=>routesLayer.addData(d));

document.getElementById('layer-flood').onchange = e => e.target.checked ? map.addLayer(floodLayer) : map.removeLayer(floodLayer);
document.getElementById('layer-earthquake').onchange = e => e.target.checked ? map.addLayer(quakeLayer) : map.removeLayer(quakeLayer);
document.getElementById('layer-tsunami').onchange = e => e.target.checked ? map.addLayer(tsunamiLayer) : map.removeLayer(tsunamiLayer);
document.getElementById('layer-shelters').onchange = e => e.target.checked ? map.addLayer(sheltersLayer) : map.removeLayer(sheltersLayer);
document.getElementById('layer-routes').onchange = e => e.target.checked ? map.addLayer(routesLayer) : map.removeLayer(routesLayer);

map.on('click', function(e){
    var lng = e.latlng.lng, lat = e.latlng.lat;
    document.getElementById('info').innerHTML = 'Searching nearest shelter...';
    fetch('/api/nearest_shelter/'+lng+'/'+lat).then(r=>r.json()).then(function(shelter){
        var coords = shelter.geometry.coordinates;
        var p = shelter.properties || {};
        document.getElementById('info').innerHTML = '<b>Nearest shelter:</b> ' + (p.name||'Shelter') + '<br/>' + (p.info||'');
        var route = {"type":"Feature","geometry":{"type":"LineString","coordinates":[[lng, lat], coords]}};
        routesLayer.clearLayers();
        routesLayer.addData(route);
    });
});
