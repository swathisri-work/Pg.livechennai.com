// js/ui.js

const UI = {
    genPropCardHTML(prop, sequenceIndex = 0) {
        const isSaved = window.App.isSaved(prop.id);
        const isCompared = window.App.isCompared(prop.id);
        const mediaHTML = typeof createPlacePhotoHTML === "function"
            ? createPlacePhotoHTML(prop, prop.type, "prop-photo-preview", sequenceIndex)
            : `<div class="prop-photo-preview"><span>${prop.area}</span></div>`;

        let badges = [];
        if (prop.trending) badges.push(`<span class="prop-badge badge-gold"><i class="fa-solid fa-fire"></i> Trending</span>`);
        if (prop.verified) badges.push(`<span class="prop-badge" style="background:var(--color-primary); color:white;"><i class="fa-solid fa-check-circle"></i> Verified</span>`);
        if (prop.gender === 'Women') badges.push(`<span class="prop-badge badge-red"><i class="fa-solid fa-shield-heart"></i> Women Safe</span>`);

        return `
            <div class="prop-card" onmouseenter="window.MapModule?.flyTo(${prop.lat}, ${prop.lng}, 15)">
                <div class="prop-image-wrap">
                    ${mediaHTML}
                    <div class="prop-badges">${badges.join('')}</div>
                    <div class="action-btns">
                        <button class="icon-btn fav-btn ${isSaved ? 'active' : ''}" onclick="window.App.toggleSave('${prop.id}', event)" title="Save Property"><i class="fa-solid fa-heart"></i></button>
                        <button class="icon-btn comp-btn ${isCompared ? 'active' : ''}" onclick="window.App.toggleCompare('${prop.id}', event)" title="Compare"><i class="fa-solid fa-code-compare"></i></button>
                    </div>
                </div>
                <div class="prop-content">
                    <div class="prop-header">
                        <div class="prop-type">${prop.type} • ${prop.gender}</div>
                    </div>
                    <h3 class="prop-title" title="${prop.title}">${prop.title}</h3>
                    <p class="prop-loc"><i class="fa-solid fa-location-dot"></i> ${prop.area}</p>
                    
                    <div class="prop-metrics">
                        <span class="p-metric"><i class="fa-solid fa-star text-red"></i> ${prop.rating} (${prop.reviews})</span>
                        <span class="p-metric"><i class="fa-solid fa-train text-red"></i> ${prop.metroDistance}</span>
                        <span class="p-metric"><i class="fa-solid fa-shield text-red"></i> ${prop.safetyScore}% Safe</span>
                    </div>

                    <div class="prop-features">
                        ${prop.features.slice(0, 3).map(f => `<span class="feature">${f}</span>`).join('')}
                        ${prop.features.length > 3 ? `<span class="feature">+${prop.features.length - 3}</span>` : ''}
                    </div>
                    
                    <div class="prop-owner">
                        <div class="prop-owner-info">
                            <div class="owner-avatar">${prop.owner.name.charAt(0)}</div>
                            <div>
                                <div class="owner-name">${prop.owner.name}</div>
                                <div class="owner-role">Verified Owner</div>
                            </div>
                        </div>
                        <div class="prop-contact-btns">
                            <a href="https://wa.me/${prop.owner.phone.replace(/[^0-9]/g, '')}" target="_blank" class="c-btn c-wa" onclick="event.stopPropagation();"><i class="fa-brands fa-whatsapp"></i></a>
                            <a href="tel:${prop.owner.phone}" class="c-btn c-call" onclick="event.stopPropagation();"><i class="fa-solid fa-phone"></i></a>
                        </div>
                    </div>

                    <div class="prop-footer">
                        <div class="prop-price">₹${prop.price.toLocaleString()}<span>/mo</span></div>
                        <button class="btn btn-primary" style="padding: 0.5rem 1rem;" onclick="window.UI.openModal('${prop.id}')">View Details</button>
                    </div>
                </div>
            </div>
        `;
    },

    renderAreas(areas) {
        const container = document.getElementById('area-grid-container');
        if (!container) return;
        container.innerHTML = areas.map(area => `
            <div class="area-card" onclick="window.App.handleSubSearch('${area.name}')">
                <div class="area-header">
                    <div>
                        <h3 class="area-title">${area.name}</h3>
                        <p class="area-subtitle">Avg. Rent: ${area.rentAvg}</p>
                    </div>
                    ${area.metro ? '<i class="fa-solid fa-train-subway text-red" title="Metro Accessible"></i>' : ''}
                </div>
                <div class="area-metrics">
                    <span class="metric"><i class="fa-solid fa-shield-halved"></i> ${area.safety}</span>
                    <span class="metric"><i class="fa-solid fa-fire text-red"></i> ${area.demand}</span>
                </div>
            </div>
        `).join('');
    },

    // Populate explicit sections in index.html
    renderSections(allProps) {
        // Trending: Just grab ones marked trending
        const trending = allProps.filter(p => p.trending).slice(0, 10);
        const secTrending = document.getElementById('trend-scroll');
        if(secTrending) {
            secTrending.innerHTML = trending.map((p, index) => this.genPropCardHTML(p, index)).join('');
            if (typeof hydrateGooglePlacePhotos === "function") hydrateGooglePlacePhotos(secTrending);
        }

    },

    renderPropertiesSearch(properties) {
        const container = document.getElementById('property-list');
        if (!container) return;
        
        if (properties.length === 0) {
            container.innerHTML = `<div class="text-center" style="grid-column: 1/-1; padding: 3rem; background: var(--bg-card); border-radius:12px; border: 1px solid var(--border-color);">
                <i class="fa-solid fa-box-open text-red" style="font-size:3rem; margin-bottom:1rem;"></i>
                <h3>No Properties Found</h3>
                <p>Try adjusting your search criteria or budget.</p>
            </div>`;
            window.MapModule.renderPropertyMarkers([]);
            return;
        }

        container.innerHTML = properties.map((prop, index) => this.genPropCardHTML(prop, index)).join('');
        if (typeof hydrateGooglePlacePhotos === "function") hydrateGooglePlacePhotos(container);
        window.MapModule.renderPropertyMarkers(properties);
    },

    openModal(propId) {
        const prop = window.APP_DATA.properties.find(p => p.id === propId);
        if (!prop) return;
        
        // Track history
        window.App.addToHistory(propId);
        
        const modal = document.getElementById('property-modal');
        const body = document.getElementById('modal-body');
        
        const photoPreview = typeof createPlacePhotoHTML === "function"
            ? createPlacePhotoHTML(prop, prop.type, "modal-photo-preview", 0)
            : "";
        
        body.innerHTML = `
            <div class="modal-body-content" style="max-width: 1200px; margin: 0 auto;">
                    <div class="modal-main">
                    <div class="modal-gallery" style="margin-bottom: 2rem;">
                        ${photoPreview}
                    </div>
                    <h2>${prop.title}</h2>
                    <p style="font-size:1.1rem; color:var(--text-secondary); margin-bottom:1.5rem;"><i class="fa-solid fa-location-dot text-red"></i> ${prop.area}</p>
                    
                    <div style="display: flex; gap: 1rem; margin: 1rem 0; border-bottom: 1px solid var(--border-color); padding-bottom: 1.5rem; flex-wrap:wrap;">
                        <span style="font-weight:600;"><i class="fa-solid fa-bed text-red"></i> ${prop.type}</span>
                        <span style="font-weight:600;"><i class="fa-solid fa-user-group text-red"></i> ${prop.gender}</span>
                        <span style="font-weight:600;"><i class="fa-solid fa-shield text-red"></i> Security: ${prop.safetyScore}%</span>
                        <span style="font-weight:600;"><i class="fa-solid fa-train text-red"></i> ${prop.metroDistance} to Metro</span>
                    </div>
                    
                    <h3>Premium Amenities</h3>
                    <div style="display: flex; gap: 1rem; flex-wrap: wrap; margin-bottom: 2rem;">
                        ${prop.features.map(f => `<span style="padding: 0.75rem 1.25rem; font-weight:600; font-size:0.9rem; background: var(--bg-secondary); border-radius: 8px; border:1px solid var(--border-color);">${f}</span>`).join('')}
                    </div>
                    
                    <h3>Description</h3>
                    <p style="color:var(--text-secondary); line-height:1.8;">Experience premium living in the heart of ${prop.area}. This beautiful ${prop.type.toLowerCase()} combines comfort with modern aesthetics, completely secured for ${prop.gender.toLowerCase()} occupants. Highly connected location within ${prop.metroDistance} reachable distance to key tech parks, metro stations, and local attractions.</p>
                </div>
                
                <div class="modal-sidebar card-lift">
                    <p class="text-red" style="font-size: 2.25rem; font-weight: 800; line-height:1;">₹${prop.price.toLocaleString()} <span style="font-size: 1rem; color: var(--text-secondary); font-weight:normal;">/ month</span></p>
                    <p style="font-size:0.9rem; margin-bottom:1.5rem;"><i class="fa-solid fa-check text-red"></i> No brokerage. Direct owner contact.</p>
                    
                    <button class="btn btn-primary" style="width:100%; padding:1rem; margin-bottom:1rem; font-size:1.1rem;" onclick="alert('Booking request sent!')">Schedule Visit</button>
                    <button class="btn btn-outline" style="width:100%; padding:1rem; margin-bottom:2rem;" onclick="document.querySelector('.chat-toggle').click(); window.UI.closeModal();">Chat via Platform</button>
                    
                    <h4 style="margin-bottom:1rem; padding-top:1rem; border-top:1px solid var(--border-color);">Owner Contact</h4>
                    <div style="display:flex; align-items:center; gap:1rem; margin-bottom:1.5rem;">
                        <div class="owner-avatar" style="width:50px; height:50px; font-size:1.5rem;">${prop.owner.name.charAt(0)}</div>
                        <div>
                            <div style="font-weight:bold; font-size:1.1rem;">${prop.owner.name}</div>
                            <div style="font-size:0.85rem; color:var(--text-secondary);">Response time: &lt; 1 hr</div>
                        </div>
                    </div>
                    <a href="tel:${prop.owner.phone}" class="btn btn-outline" style="width:100%; margin-bottom:0.5rem;"><i class="fa-solid fa-phone"></i> Call ${prop.owner.phone}</a>
                    <a href="https://wa.me/${prop.owner.phone.replace(/[^0-9]/g, '')}" target="_blank" class="btn" style="width:100%; background:#cc0000; color:#ffffff;"><i class="fa-brands fa-whatsapp"></i> WhatsApp Owner</a>
                </div>
            </div>
        `;
        
        modal.classList.remove('d-none');
        if (typeof hydrateGooglePlacePhotos === "function") hydrateGooglePlacePhotos(modal);
        document.body.style.overflow = 'hidden';
    },

    closeModal() {
        const modal = document.getElementById('property-modal');
        if(modal) modal.classList.add('d-none');
        document.body.style.overflow = '';
    }
};

window.UI = UI;
