// js/app.js

class ChennaiStayApp {
    constructor() {
        this.data = window.APP_DATA;
        
        // LocalStorage Initialization
        this.savedProperties = new Set(JSON.parse(localStorage.getItem('cs_saved') || '[]'));
        this.compareProperties = new Set(JSON.parse(localStorage.getItem('cs_compare') || '[]'));
        this.viewHistory = JSON.parse(localStorage.getItem('cs_history') || '[]');
        
        let savedTheme = localStorage.getItem('cs_theme');
        if(savedTheme) document.documentElement.setAttribute('data-theme', savedTheme);
        
        this.currentFilter = 'all'; 
        this.currentSearch = '';
        this.currentAreaFilter = null;
        this.currentTypeFilter = '';
        this.currentBudgetFilter = '';
        
        window.App = this; // Make globally accessible before initialization
        
        this.init();
    }

    init() {
        window.MapModule.init();
        
        window.UI.renderAreas(this.data.areas); 
        window.UI.renderSections(this.data.properties);
        this.applyFilters(); 
        
        this.updateSavedCounts();
        this.renderCompareDrawer();
        
        this.setupEventListeners();
        this.setupMapFilters();
        this.setupChat();
        
        // Wait for DOM to paint before animating
        setTimeout(() => this.initAnimations(), 500);
    }

    /* --- Core Persistence & State --- */
    saveState() {
        localStorage.setItem('cs_saved', JSON.stringify([...this.savedProperties]));
        localStorage.setItem('cs_compare', JSON.stringify([...this.compareProperties]));
        localStorage.setItem('cs_history', JSON.stringify(this.viewHistory));
        localStorage.setItem('cs_theme', document.documentElement.getAttribute('data-theme'));
    }

    isSaved(id) { return this.savedProperties.has(id); }
    isCompared(id) { return this.compareProperties.has(id); }

    toggleSave(id, event) {
        if(event) event.stopPropagation();
        const btn = event.currentTarget;
        if (this.savedProperties.has(id)) {
            this.savedProperties.delete(id);
            if(btn) btn.classList.remove('active');
        } else {
            this.savedProperties.add(id);
            if(btn) btn.classList.add('active');
        }
        this.updateSavedCounts();
        this.saveState();
    }
    
    updateSavedCounts() {
        let count = this.savedProperties.size;
        try {
            const savedPlaceCount = Object.keys(JSON.parse(localStorage.getItem('cs_saved_places') || '{}')).length;
            if (savedPlaceCount) count = savedPlaceCount;
        } catch (error) {}
        document.getElementById('saved-count').textContent = count;
        const mc = document.getElementById('saved-count-mob');
        if(mc) mc.textContent = count;
    }

    addToHistory(id) {
        this.viewHistory = this.viewHistory.filter(h => h !== id);
        this.viewHistory.unshift(id);
        if(this.viewHistory.length > 10) this.viewHistory.pop();
        this.saveState();
    }

    /* --- Compare Logic --- */
    toggleCompare(id, event) {
        if(event) event.stopPropagation();
        
        if (this.compareProperties.has(id)) {
            this.compareProperties.delete(id);
            if(event) event.currentTarget.classList.remove('active');
        } else {
            if(this.compareProperties.size >= 4) {
                alert("You can only compare up to 4 properties!");
                return;
            }
            this.compareProperties.add(id);
            if(event) event.currentTarget.classList.add('active');
        }
        this.saveState();
        this.renderCompareDrawer();
    }

    removeCompare(id) {
        this.compareProperties.delete(id);
        // Deselect button from UI if exists
        const btns = document.querySelectorAll(`.comp-btn`);
        // we'd need exact match but force re-render is easier for now
        this.saveState();
        this.renderCompareDrawer();
        this.applyFilters(); // brute force re-render active states
    }

    clearCompare() {
        this.compareProperties.clear();
        this.saveState();
        this.renderCompareDrawer();
        this.applyFilters();
    }

    renderCompareDrawer() {
        const drawer = document.getElementById('compare-drawer');
        const container = document.getElementById('compare-items-contain');
        const countMenu = document.getElementById('compare-count');
        
        if(!drawer || !container) return;
        
        countMenu.textContent = this.compareProperties.size;
        
        if (this.compareProperties.size > 0) {
            drawer.classList.add('show');
            const props = this.data.properties.filter(p => this.compareProperties.has(p.id));
            container.innerHTML = props.map((p, index) => `
                <div class="comp-mini-card">
                    ${typeof createPlacePhotoHTML === "function" ? createPlacePhotoHTML(p, p.type, "comp-photo-preview", index) : ""}
                    <div class="comp-details">
                        <h5>${p.title}</h5>
                        <p>₹${p.price.toLocaleString()}</p>
                    </div>
                    <button class="comp-remove" onclick="window.App.removeCompare('${p.id}')">&times;</button>
                </div>
            `).join('');
            if (typeof hydrateGooglePlacePhotos === "function") hydrateGooglePlacePhotos(container);
        } else {
            drawer.classList.remove('show');
        }
    }
    
    openCompareModal() {
        if(this.compareProperties.size < 2) { 
            alert("Please select at least 2 properties to compare.");
            return;
        }
        
        const props = this.data.properties.filter(p => this.compareProperties.has(p.id));
        const tbWrap = document.getElementById('compare-table-wrapper');
        const modal = document.getElementById('compare-modal');
        
        let cols = props.map((p, index) => `
            <td>
                ${typeof createPlacePhotoHTML === "function" ? createPlacePhotoHTML(p, p.type, "td-photo-preview", index) : ""}
                <span class="td-title">${p.title}</span>
                <span class="td-price">₹${p.price.toLocaleString()}</span><br>
                <span style="font-size:0.8rem; color:var(--text-secondary)">per month</span>
            </td>
        `).join('');

        let areaRow = props.map(p => `<td>${p.area}</td>`).join('');
        let typeRow = props.map(p => `<td>${p.type} <br><span style="font-size:0.8rem">(${p.gender})</span></td>`).join('');
        let distRow = props.map(p => `<td><i class="fa-solid fa-train text-red"></i> ${p.metroDistance}</td>`).join('');
        let safeRow = props.map(p => `<td>${p.safetyScore}%</td>`).join('');
        let featRow = props.map(p => `<td><div style="display:flex;flex-wrap:wrap;gap:0.5rem;">${p.features.map(f=>`<span class="feature">${f}</span>`).join('')}</div></td>`).join('');
        let ownRow  = props.map(p => `<td><b>${p.owner.name}</b><br><a href="tel:${p.owner.phone}" class="btn btn-outline" style="padding:0.25rem 0.5rem; margin-top:0.5rem; font-size:0.75rem;"><i class="fa-solid fa-phone"></i> Call</a></td>`).join('');

        tbWrap.innerHTML = `
            <table class="comp-table">
                <tr><th>Property</th>${cols}</tr>
                <tr><th>Area</th>${areaRow}</tr>
                <tr><th>Type & Gender</th>${typeRow}</tr>
                <tr><th>Metro Distance</th>${distRow}</tr>
                <tr><th>Safety Score</th>${safeRow}</tr>
                <tr><th>Amenities</th>${featRow}</tr>
                <tr><th>Contact</th>${ownRow}</tr>
            </table>
        `;
        if (typeof hydrateGooglePlacePhotos === "function") hydrateGooglePlacePhotos(tbWrap);
        
        modal.classList.remove('d-none');
        document.body.style.overflow = 'hidden';
    }


    /* --- Event Listeners Integration --- */
    setupEventListeners() {
        const themeBtn = document.getElementById('theme-toggle');
        if (themeBtn) {
            const updateThemeIcon = (theme) => {
                const icon = themeBtn.querySelector('i');
                if (theme === 'dark') icon.classList.replace('fa-moon', 'fa-sun');
                else icon.classList.replace('fa-sun', 'fa-moon');
            };
            
            updateThemeIcon(document.documentElement.getAttribute('data-theme'));
            
            themeBtn.addEventListener('click', () => {
                const newTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
                document.documentElement.setAttribute('data-theme', newTheme);
                updateThemeIcon(newTheme);
                window.MapModule.updateMapTheme(newTheme === 'dark');
                this.saveState();
            });
        }

        const searchLocation = document.getElementById('search-location');
        const searchType = document.getElementById('search-type');
        const searchBudget = document.getElementById('search-budget');
        
        const openComp = document.getElementById('open-compare-btn');
        const clearComp = document.getElementById('clear-compare-btn');
        if(openComp) openComp.addEventListener('click', () => this.openCompareModal());
        if(clearComp) clearComp.addEventListener('click', () => this.clearCompare());
        
        // Modals overlay clicks
        const cls1 = document.getElementById('compare-close-btn');
        const cls2 = document.getElementById('compare-close-overlay');
        const hideCompM = () => { document.getElementById('compare-modal').classList.add('d-none'); document.body.style.overflow = ''; };
        if(cls1) cls1.addEventListener('click', hideCompM);
        if(cls2) cls2.addEventListener('click', hideCompM);

        // Saved Panel clicks
        const savedBtnDesktop = document.getElementById('saved-btn');
        const savedBtnMobile = document.getElementById('mobile-saved-btn');
        const savedModal = document.getElementById('saved-modal');
        const savedCls1 = document.getElementById('saved-close-btn');
        const savedCls2 = document.getElementById('saved-close-overlay');

        const openSavedPanel = () => {
            if(savedModal) {
                this.renderSavedPanel();
                savedModal.classList.remove('d-none');
                document.body.style.overflow = 'hidden';
            }
        };

        const closeSavedPanel = () => {
            if(savedModal) {
                savedModal.classList.add('d-none');
                document.body.style.overflow = '';
            }
        };

        if(savedBtnDesktop) savedBtnDesktop.addEventListener('click', openSavedPanel);
        if(savedBtnMobile) savedBtnMobile.addEventListener('click', openSavedPanel);
        if(savedCls1) savedCls1.addEventListener('click', closeSavedPanel);
        if(savedCls2) savedCls2.addEventListener('click', closeSavedPanel);
    }
    
    renderSavedPanel() {
        const container = document.getElementById('saved-items-contain');
        const countMenu = document.getElementById('saved-panel-count');
        if(!container) return;
        
        if(countMenu) countMenu.textContent = this.savedProperties.size;
        
        if(this.savedProperties.size === 0) {
            container.innerHTML = `<p style="color:var(--text-secondary);">You haven't saved any properties yet.</p>`;
            return;
        }

        const props = this.data.properties.filter(p => this.savedProperties.has(p.id));
        container.innerHTML = props.map((p, index) => `
            <div class="comp-mini-card" style="max-width: 100%; width: 100%;">
                ${typeof createPlacePhotoHTML === "function" ? createPlacePhotoHTML(p, p.type, "saved-mini-photo", index) : ""}
                <div class="comp-details" style="flex:1;">
                    <h5 style="font-size:1rem; white-space:normal; margin-bottom:0.25rem;">${p.title}</h5>
                    <p style="font-size:0.9rem;">₹${p.price.toLocaleString()}</p>
                    <p style="font-size:0.8rem; color:var(--text-secondary); margin-top:0.25rem;">${p.area}</p>
                </div>
                <div style="display:flex; flex-direction:column; gap:0.5rem;">
                    <button class="btn btn-primary" style="padding:0.25rem 0.5rem; font-size:0.7rem;" onclick="document.getElementById('saved-close-btn').click(); window.UI.openModal('${p.id}');">View</button>
                    <button class="btn btn-outline" style="padding:0.25rem 0.5rem; font-size:0.7rem; border-color:#cc0000; color:#cc0000;" onclick="window.App.toggleSave('${p.id}'); window.App.renderSavedPanel();">&times; Remove</button>
                </div>
            </div>
        `).join('');
        if (typeof hydrateGooglePlacePhotos === "function") hydrateGooglePlacePhotos(container);
    }
    
    setupMapFilters() {
        const btns = document.querySelectorAll('#map-filters .filter-btn');
        btns.forEach(btn => {
            btn.addEventListener('click', () => {
                btns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                window.MapModule.setFilter(btn.dataset.filter);
            });
        });
    }

    handleSubSearch(areaName) {
        document.getElementById('search-location').value = areaName;
        this.currentSearch = areaName.toLowerCase();
        this.currentTypeFilter = '';
        this.currentBudgetFilter = '';
        this.currentAreaFilter = null;
        this.applyFilters();
        
        let aInfo = this.data.areas.find(a=>a.name.toLowerCase() === this.currentSearch);
        if(aInfo) window.MapModule.flyTo(aInfo.lat, aInfo.lng, 14);
        
        const targetSection = this.getSearchTargetSection();
        if (targetSection) targetSection.scrollIntoView({ behavior: 'smooth' });
    }

    getSearchTargetSection() {
        const typeToSection = {
            'PG': 'sec-pg',
            'Hostel': 'sec-hostel',
            'Apartment': 'sec-apartment',
            'Coliving': 'sec-coliving',
            'Private Room': 'sec-privateroom',
            'Shared Room': 'sec-sharedroom',
            'Villa': 'sec-villa'
        };
        const sectionId = typeToSection[this.currentTypeFilter] || 'sec-pg';
        return document.getElementById(sectionId);
    }

    applyFilters() {
        let filtered = this.data.properties;

        if (this.currentSearch) {
            filtered = filtered.filter(p => 
                p.title.toLowerCase().includes(this.currentSearch) ||
                p.area.toLowerCase().includes(this.currentSearch) ||
                p.features.some(f => f.toLowerCase().includes(this.currentSearch))
            );
        }
        
        if (this.currentTypeFilter) {
            filtered = filtered.filter(p => p.type === this.currentTypeFilter || p.categoryType.includes(this.currentTypeFilter.toLowerCase().replace(" ", "_")));
        }
        
        if (this.currentBudgetFilter) {
            if(this.currentBudgetFilter === '10k') filtered = filtered.filter(p => p.price < 10000);
            if(this.currentBudgetFilter === '15k') filtered = filtered.filter(p => p.price >= 10000 && p.price <= 15000);
            if(this.currentBudgetFilter === '20k+') filtered = filtered.filter(p => p.price > 15000);
        }

        const title = document.getElementById('result-title');
        if(title) title.innerHTML = `Explore Map Results <span style="font-size:1rem; color:var(--text-secondary); font-weight:normal;">(${filtered.length} found)</span>`;

        window.UI.renderPropertiesSearch(filtered);
    }


    /* --- Chat UI --- */
    setupChat() {
        const toggle = document.querySelector('.chat-toggle');
        const windowEl = document.querySelector('.chat-window');
        const input = document.getElementById('chat-input');
        const send = document.getElementById('chat-send');
        const messages = document.getElementById('chat-messages');

        if(toggle && windowEl) {
            toggle.addEventListener('click', () => windowEl.classList.toggle('d-none'));
        }
        
        const qrs = document.querySelectorAll('.qr-btn');
        qrs.forEach(qr => {
            qr.addEventListener('click', () => {
                input.value = qr.textContent;
                handleSend();
            });
        });

        const handleSend = () => {
            const text = input.value.trim();
            if (!text) return;
            
            messages.innerHTML += `<div class="msg output">${text}</div>`;
            input.value = '';
            messages.scrollTop = messages.scrollHeight;

            // Typing indicator
            const tyId = "typ_" + Date.now();
            setTimeout(() => {
                messages.innerHTML += `
                    <div class="typing-indicator" id="${tyId}">
                        <div class="dot"></div><div class="dot"></div><div class="dot"></div>
                    </div>`;
                messages.scrollTop = messages.scrollHeight;
                
                setTimeout(() => {
                    const typ = document.getElementById(tyId);
                    if(typ) typ.remove();
                    
                    messages.innerHTML += `<div class="msg input">Thank you! An owner will respond to this shortly, or you can use the WhatsApp button at the top to message directly!</div>`;
                    messages.scrollTop = messages.scrollHeight;
                }, 1500);
                
            }, 500);
        };

        if(send) send.addEventListener('click', handleSend);
        if(input) input.addEventListener('keypress', (e) => {
            if(e.key === 'Enter') handleSend();
        });
    }

    /* --- Animations & Charts --- */
    initAnimations() {
        const counters = document.querySelectorAll('.counter');
        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const counter = entry.target;
                    const target = +counter.getAttribute('data-target');
                    const suffix = counter.getAttribute('data-suffix') || '+';
                    let count = 0;
                    const speed = target / 50; 

                    const updateCount = () => {
                        count += speed;
                        if (count < target) {
                            counter.innerText = Math.ceil(count);
                            requestAnimationFrame(updateCount);
                        } else {
                            counter.innerText = target + suffix;
                        }
                    };
                    updateCount();
                    obs.unobserve(counter);
                }
            });
        }, { threshold: 0.5 });
        
        counters.forEach(c => observer.observe(c));

        // SVG Charts Dynamic Data Push
        const rentChart = document.getElementById('chart-rent');
        if (rentChart) {
            rentChart.innerHTML = `
                <div class="bar" style="height: 100%;" data-val="₹15k"><span style="position:absolute; bottom:-25px; left:50%; transform:translateX(-50%); font-size:0.7rem;">AnnaNgr</span></div>
                <div class="bar" style="height: 90%;" data-val="₹14k"><span style="position:absolute; bottom:-25px; left:50%; transform:translateX(-50%); font-size:0.7rem;">TNagar</span></div>
                <div class="bar" style="height: 80%;" data-val="₹12.5k"><span style="position:absolute; bottom:-25px; left:50%; transform:translateX(-50%); font-size:0.7rem;">Guindy</span></div>
                <div class="bar" style="height: 70%;" data-val="₹11k"><span style="position:absolute; bottom:-25px; left:50%; transform:translateX(-50%); font-size:0.7rem;">Velachry</span></div>
                <div class="bar" style="height: 60%;" data-val="₹9k"><span style="position:absolute; bottom:-25px; left:50%; transform:translateX(-50%); font-size:0.7rem;">OMR</span></div>
                <div class="bar" style="height: 45%;" data-val="₹6.5k"><span style="position:absolute; bottom:-25px; left:50%; transform:translateX(-50%); font-size:0.7rem;">Tambrrm</span></div>
            `;
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.App = new ChennaiStayApp();
});
