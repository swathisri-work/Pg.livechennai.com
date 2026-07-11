// js/map.js

let map;
let defaultCenter = [12.9177, 80.2295]; // Sholinganallur Default Focus
let propertyMarkers = [];
let staticMarkers = [];
let currentMapFilter = 'all'; 

const MAP_CONFIG = {
    light: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
    dark: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
};

let currentTileLayer;

function initMap() {
    if (!document.getElementById('leaflet-map') || typeof L === 'undefined') return;

    map = L.map('leaflet-map').setView(defaultCenter, 12);
    
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    currentTileLayer = L.tileLayer(isDark ? MAP_CONFIG.dark : MAP_CONFIG.light, {
        attribution: '&copy; OpenStreetMap &copy; CARTO'
    }).addTo(map);

    renderStaticMarkers();
}

function updateMapTheme(isDark) {
    if (!map) return;
    if (currentTileLayer) map.removeLayer(currentTileLayer);
    
    currentTileLayer = L.tileLayer(isDark ? MAP_CONFIG.dark : MAP_CONFIG.light, {
        attribution: '&copy; OpenStreetMap &copy; CARTO'
    }).addTo(map);
}

function createCustomIcon(type) {
    let classes = "pulse-marker";
    if (type === 'metro') classes += " metro";
    if (type === 'itpark') classes += " itpark";
    if (type === 'college') classes += " college";
    
    return L.divIcon({
        className: 'custom-div-icon',
        html: `<div class="${classes}"></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10]
    });
}

function renderStaticMarkers() {
    if (!map) return;

    // Clear old statics if needed
    staticMarkers.forEach(m => map.removeLayer(m));
    staticMarkers = [];

    const { metro, itParks, colleges } = window.APP_DATA;
    
    if (currentMapFilter === 'all' || currentMapFilter === 'Metro') {
        metro.forEach(m => {
            let mk = L.marker([m.lat, m.lng], { icon: createCustomIcon('metro') }).addTo(map).bindPopup(`<b>${m.name}</b><br>Metro Station`);
            staticMarkers.push(mk);
        });
    }

    if (currentMapFilter === 'all' || currentMapFilter === 'IT') {
        itParks.forEach(p => {
            let mk = L.marker([p.lat, p.lng], { icon: createCustomIcon('itpark') }).addTo(map).bindPopup(`<b>${p.name}</b><br>IT Park`);
            staticMarkers.push(mk);
        });
    }
    
    if (currentMapFilter === 'all') {
        colleges.forEach(c => {
            let mk = L.marker([c.lat, c.lng], { icon: createCustomIcon('college') }).addTo(map).bindPopup(`<b>${c.name}</b><br>College / University`);
            staticMarkers.push(mk);
        });
    }
}

function renderPropertyMarkers(properties) {
    if (!map) return;

    propertyMarkers.forEach(m => map.removeLayer(m));
    propertyMarkers = [];

    properties.forEach(p => {
        const mapUrl = typeof getGoogleMapsSearchUrl === "function"
            ? getGoogleMapsSearchUrl(p, p.type)
            : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.title} ${p.area} Chennai Tamil Nadu`)}`;
        const marker = L.marker([p.lat, p.lng], { icon: createCustomIcon('prop') })
            .bindPopup(`
                <div class="popup-content" style="width: 200px; text-align:left;">
                    <a href="${mapUrl}" target="_blank" rel="noopener" style="display:flex; align-items:center; justify-content:center; width:100%; height:80px; border-radius:8px; margin-bottom:0.5rem; background:var(--bg-secondary); color:var(--color-primary); font-weight:800; text-decoration:none;">
                        <i class="fa-solid fa-map-location-dot" style="margin-right:0.35rem;"></i> Google Maps
                    </a>
                    <h4 style="margin-bottom:0.25rem;">${p.title}</h4>
                    <p style="margin-bottom:0.25rem; font-size:0.75rem;"><i class="fa-solid fa-star text-red"></i> ${p.rating}</p>
                    <div class="prop-price" style="font-size:1.1rem; color: var(--color-primary); font-weight:800; margin-bottom:0.5rem;">₹${p.price.toLocaleString()}<span>/mo</span></div>
                    <div style="font-size:0.75rem; color:var(--text-secondary); margin-bottom:0.5rem;">Owner: ${p.owner.name}</div>
                    <div style="display:flex; gap:0.5rem;">
                        <button class="btn btn-primary" style="flex:1; padding: 0.25rem; font-size:0.75rem;" onclick="window.UI.openModal('${p.id}')">View</button>
                        <a href="tel:${p.owner.phone}" class="btn btn-outline" style="padding: 0.25rem 0.5rem;"><i class="fa-solid fa-phone"></i></a>
                    </div>
                </div>
            `, { className: 'custom-map-popup' });
        
        propertyMarkers.push(marker);
        marker.addTo(map);
    });
}

function setFilter(filterType) {
    currentMapFilter = filterType;
    renderStaticMarkers();
}

window.MapModule = {
    init: initMap,
    updateMapTheme,
    renderPropertyMarkers,
    setFilter,
    flyTo: (lat, lng, zoom=14) => {
        if (map) map.setView([lat, lng], zoom);
    }
};
