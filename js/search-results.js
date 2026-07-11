function getSearchPlaces() {
    return [
        ...((typeof apartmentListChennai !== "undefined" ? apartmentListChennai : []).map(place => ({ ...place, searchCategory: "Apartment" }))),
        ...((typeof pgListChennai !== "undefined" ? pgListChennai : []).map(place => ({ ...place, searchCategory: "PG" }))),
        ...((typeof hostelListChennai !== "undefined" ? hostelListChennai : []).map(place => ({ ...place, searchCategory: "Hostel" }))),
        ...((typeof colivingListChennai !== "undefined" ? colivingListChennai : []).map(place => ({ ...place, searchCategory: "Coliving" }))),
        ...((typeof privateRooms !== "undefined" ? privateRooms : []).map(place => ({ ...place, searchCategory: "Private Room" }))),
        ...((typeof sharedRooms !== "undefined" ? sharedRooms : []).map(place => ({ ...place, searchCategory: "Shared Room" }))),
        ...((typeof villas !== "undefined" ? villas : []).map(place => ({ ...place, searchCategory: "Villa" })))
    ];
}

function getLocationOptions(places) {
    const knownAreas = [
        "Adambakkam", "Adyar", "Alandur", "Anna Nagar", "Ashok Nagar", "Chromepet", "Egmore", "Guindy",
        "KK Nagar", "Kodambakkam", "Medavakkam", "Mogappair", "Navalur", "Nungambakkam", "Perumbakkam",
        "Perungudi", "Porur", "Saidapet", "Sholinganallur", "Siruseri", "Tambaram", "Taramani",
        "Thiruvanmiyur", "T Nagar", "Vadapalani", "Velachery", "West Mambalam"
    ];
    const locationSet = new Set(knownAreas);

    places.forEach(place => {
        const text = `${place.area || ""} ${place.address || ""}`;
        knownAreas.forEach(area => {
            if (text.toLowerCase().includes(area.toLowerCase())) {
                locationSet.add(area);
            }
        });
    });

    return [...locationSet].sort((a, b) => a.localeCompare(b));
}

function setupResultsSearchBar(places, params) {
    const nameInput = document.getElementById("search-name");
    const locationSelect = document.getElementById("search-location");
    const typeSelect = document.getElementById("search-type");
    const searchButton = document.getElementById("results-search-btn");
    const feedback = document.getElementById("search-feedback");

    if (locationSelect) {
        const selectedLocation = params.get("location") || "";
        locationSelect.innerHTML = `<option>Select Location</option>` + getLocationOptions(places)
            .map(location => `<option${location === selectedLocation ? " selected" : ""}>${location}</option>`)
            .join("");
    }

    if (nameInput) nameInput.value = params.get("name") || "";
    if (typeSelect) typeSelect.value = params.get("type") || "Any Type";

    const runSearch = () => {
        const nameVal = nameInput ? nameInput.value.trim() : "";
        const locationVal = locationSelect && locationSelect.value !== "Select Location" ? locationSelect.value : "";
        const typeVal = typeSelect && typeSelect.value !== "Any Type" ? typeSelect.value : "";
        const sectionVal = params.get("section") || "";

        if (!nameVal && !locationVal && !typeVal && !sectionVal) {
            if (feedback) feedback.textContent = "Enter a PG/rental name, select a location, or choose a type";
            return;
        }

        const nextParams = new URLSearchParams();
        if (sectionVal) nextParams.set("section", sectionVal);
        if (nameVal) nextParams.set("name", nameVal);
        if (locationVal) nextParams.set("location", locationVal);
        if (typeVal) nextParams.set("type", typeVal);

        window.location.href = `search-results.html?${nextParams.toString()}`;
    };

    if (searchButton) searchButton.addEventListener("click", runSearch);
    if (nameInput) {
        nameInput.addEventListener("keydown", event => {
            if (event.key === "Enter") runSearch();
        });
    }
}

function matchesLocation(place, location) {
    if (!location) return true;
    const needle = location.toLowerCase();
    const haystack = (place.area || place.address || "").toLowerCase();
    return haystack.includes(needle);
}

function matchesName(place, name) {
    if (!name) return true;
    const needle = name.toLowerCase();
    const haystack = [
        place.name,
        place.title,
        place.type,
        place.searchCategory,
        place.address
    ].filter(Boolean).join(" ").toLowerCase();

    return haystack.includes(needle);
}

function matchesSection(place, section) {
    if (!section) return true;

    const text = `${place.name || ""} ${place.type || ""} ${place.gender || ""} ${place.address || ""}`.toLowerCase();

    if (section === "women") {
        return text.includes("women") || text.includes("ladies") || text.includes("girls");
    }

    if (section === "student") {
        return text.includes("student") || text.includes("hostel") || text.includes("pg");
    }

    if (section === "it") {
        const itAreas = ["omr", "guindy", "perungudi", "sholinganallur", "navalur", "siruseri", "tharamani", "taramani"];
        return itAreas.some(area => text.includes(area));
    }

    return true;
}

function getSectionLabel(section) {
    const labels = {
        women: "Women Safe Stays",
        student: "Student Stays",
        it: "IT Corridor Stays"
    };

    return labels[section] || "";
}

function matchesType(place, type) {
    if (!type || type === "Any Type") return true;
    return place.searchCategory === type;
}

function parsePrice(place) {
    if (place.price) {
        if (typeof place.price === 'number') return place.price;
        const num = parseInt(String(place.price).replace(/[^0-9]/g, ''), 10);
        if (!isNaN(num)) return num;
    }
    if (place.priceFrom) {
        const num = parseInt(String(place.priceFrom).replace(/[^0-9]/g, ''), 10);
        if (!isNaN(num)) return num;
    }
    return 0;
}

function matchesBudget(place, budget) {
    if (!budget) return true;
    const price = parsePrice(place);
    if (price === 0) return true; // Include if price is unknown so we don't erroneously hide them

    if (budget === '10k') return price < 10000;
    if (budget === '15k') return price >= 10000 && price <= 15000;
    if (budget === '20k+') return price > 15000;
    return true;
}

function renderActiveFilters(name, location, type, budget, section) {
    const filterBar = document.getElementById("active-filters");
    const filters = [];
    const sectionLabel = getSectionLabel(section);

    if (sectionLabel) filters.push(`<span class="result-chip"><i class="fa-solid fa-layer-group"></i> ${sectionLabel}</span>`);
    if (name) filters.push(`<span class="result-chip"><i class="fa-solid fa-magnifying-glass"></i> ${name}</span>`);
    if (location) filters.push(`<span class="result-chip"><i class="fa-solid fa-location-dot"></i> ${location}</span>`);
    if (type && type !== 'Any Type') filters.push(`<span class="result-chip"><i class="fa-solid fa-bed"></i> ${type}</span>`);
    if (budget) {
        let budgetText = budget;
        if (budget === '10k') budgetText = "< ₹10k";
        if (budget === '15k') budgetText = "₹10k - ₹15k";
        if (budget === '20k+') budgetText = "> ₹15k";
        filters.push(`<span class="result-chip"><i class="fa-solid fa-indian-rupee-sign"></i> ${budgetText}</span>`);
    }

    if (filterBar) {
        filterBar.innerHTML = filters.length
            ? filters.join("")
            : `<span class="result-chip">All Chennai stays</span>`;
    }
}

function renderSearchResults() {
    const params = new URLSearchParams(window.location.search);
    const section = params.get("section") || "";
    const name = params.get("name") || "";
    const location = params.get("location") || "";
    const type = params.get("type") || "";
    const budget = params.get("budget") || "";
    
    const places = getSearchPlaces();
    setupResultsSearchBar(places, params);
    const filtered = places.filter(place => matchesSection(place, section) && matchesName(place, name) && matchesLocation(place, location) && matchesType(place, type) && matchesBudget(place, budget));

    const resultsList = document.getElementById("results-list");
    const summary = document.getElementById("result-summary");

    renderActiveFilters(name, location, type, budget, section);

    if (summary) {
        // Result Count: Display dynamically generated count
        let summaryText = `Showing ${filtered.length} Properties`;
        const sectionLabel = getSectionLabel(section);
        if (sectionLabel) {
            summaryText += ` for ${sectionLabel}`;
        }
        if (name) {
            summaryText += ` matching "${name}"`;
        }
        if (location) {
            summaryText += ` in ${location}`;
        }
        if (!section && !name && !location && type && type !== "Any Type") {
            summaryText += ` for ${type}`;
        }
        summary.textContent = summaryText;
    }

    if (resultsList) {
        if (!filtered.length) {
            resultsList.innerHTML = `
                <div class="empty-results">
                    <i class="fa-solid fa-magnifying-glass"></i>
                    <h2>No matching stays found</h2>
                    <p>Try a nearby location or choose Any Type on the home page.</p>
                    <a href="index.html#hero" class="btn btn-primary">Search Again</a>
                </div>
            `;
            return;
        }

        resultsList.innerHTML = filtered
            .map((place, index) => typeof createPlaceCard === 'function' ? createPlaceCard(place, place.searchCategory, index) : '')
            .join("");
        if (typeof hydrateGooglePlacePhotos === 'function') hydrateGooglePlacePhotos(resultsList);
            
        // Setup save functionality on loaded cards if any global functions are present
        if (typeof updateSavedCount === 'function') updateSavedCount();
    }
}

document.addEventListener("DOMContentLoaded", renderSearchResults);
