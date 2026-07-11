// js/categoryCards.js

window.ROOM_IMAGE_SETS = {
    pg: [],
    hostel: [],
    apartment: [],
    coliving: [],
    privateRoom: [],
    sharedRoom: [],
    villa: []
};

const PROPERTY_IMAGE_BASE = "assets/images/properties/";

const PROPERTY_SPECIFIC_IMAGES = {
    "adarshmanorpgforwomen": "adarsh-manor-pg-for-women.png",
    "akshaypgforwomens": "akshay-pg-womens.png",
    "ammanmenspghostelaffordablemonthlyroomsforstudentsandworkersnearkodambakkamwestmambalamtnagar": "Amman Men's PG Hostel  Affordable Monthly Rooms for Students and Workers near Kodambakkam, West Mambalam, T Nagar.jpg",
    "ammanmenspghostel": "Amman Men's PG Hostel.jpg",
    "ammanmenshostelbestmenshostelboyshostelpghostelintnagarkodambakkamvadapalani": "Amman men's hostel (Best Men's hostel Boys Hostel PG Hostel in T.Nagar, Kodambakkam, Vadapalani).jpg",
    "brightstarmenspghostelchennai": "Bright Star Men's PG Hostel Chennai.jpg",
    "casagrandfirstcity": "Casagrand First City.jpg",
    "emilyswomenspg": "Emily's Womens PG.jpg",
    "ladiesluxurypg": "ladies-luxury-pg.png",
    "luckygirlshostelwomenpg": "Lucky Girls hostel & women PG.jpg",
    "srspg": "SRS PG",
    "stanzalivingclarksvillehouseladiespgingopalapuram": "Stanza Living Clarksville House Ladies PG in Gopalapuram.jpg",
    "thaaiwomenshostelandpg": "Thaai Women's Hostel and PG.jpg",
    "triptiipghostelwestmambalam": "Triptii PG Hostel West Mambalam.jpg",
    "zologempginsaidapetladiesgentspg": "Zolo Gem - PG in Saidapet  Ladies & Gents PG.jpg",
    "zolohivebestpginvadapalaniboysgirlspg": "Zolo Hive - Best PG in Vadapalani  Boys & Girls PG.jpg",
    "zoloshackpginvadapalaniladiesgentspg": "Zolo Shack - PG in Vadapalani Ladies & Gents PG.jpg"
};

const PROPERTY_ROOM_IMAGES = [
    "room-yellow-triple.png",
    "room-yellow-single.png",
    "room-premium-bedroom.png",
    "room-pg-building-combo.png",
    "room-twin-basic.png",
    "room-twin-window.png",
    "room-furnished-double.png",
    "room-twin-floral.png",
    "room-apartment-living.png",
    "ladies-luxury-pg.png",
    "akshay-pg-womens.png",
    "adarsh-manor-pg-for-women.png",
    "Amman Men's PG Hostel.jpg",
    "Bright Star Men's PG Hostel Chennai.jpg",
    "Triptii PG Hostel West Mambalam.jpg",
    "Thaai Women's Hostel and PG.jpg",
    "Zolo Hive - Best PG in Vadapalani  Boys & Girls PG.jpg",
    "Zolo Shack - PG in Vadapalani Ladies & Gents PG.jpg"
];

const PROPERTY_BUILDING_IMAGES = [
    "building-apartment-tower.png",
    "building-coliving-cloud.png",
    "building-villa-row.png",
    "building-apartment-campus.png",
    "building-apartment-highrise.png",
    "building-modern-villa.png",
    "building-premium-apartment.png",
    "building-brick-villas.png",
    "Casagrand First City.jpg"
];

function normalizeImageKey(value) {
    return String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function getPlaceQuery(place, category) {
    const title = place.name || place.title || category || "PG rental";
    const location = place.address || place.area || "";
    return `${title} ${location} Chennai Tamil Nadu`.replace(/\s+/g, " ").trim();
}

function getGoogleMapsSearchUrl(place, category) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(getPlaceQuery(place, category))}`;
}

function isLegacyStockImage(image) {
    return /images\.unsplash\.com|picsum\.photos|source\.unsplash/i.test(String(image || ""));
}

function getSpecificPropertyImage(place) {
    const key = normalizeImageKey(place.name || place.title);
    const image = PROPERTY_SPECIFIC_IMAGES[key];
    return image ? PROPERTY_IMAGE_BASE + image : "";
}

function shouldUseBuildingImage(place, category) {
    const text = `${category || ""} ${place.name || ""} ${place.title || ""} ${place.type || ""} ${place.searchCategory || ""}`.toLowerCase();
    return [
        "apartment",
        "villa",
        "coliving",
        "co-living",
        "co living",
        "flat",
        "condominium",
        "complex",
        "real estate",
        "foundation",
        "builders"
    ].some(token => text.includes(token));
}

function getFallbackPropertyImage(place, category, sequenceIndex = 0) {
    const pool = shouldUseBuildingImage(place, category) ? PROPERTY_BUILDING_IMAGES : PROPERTY_ROOM_IMAGES;
    if (!pool.length) return "";

    const categoryOffset = shouldUseBuildingImage(place, category) ? 2 : 0;
    const index = (Number(sequenceIndex || 0) + categoryOffset) % pool.length;
    return PROPERTY_IMAGE_BASE + pool[index];
}

const googlePhotoCache = new Map();

function getGooglePlacesApiKey() {
    return window.GOOGLE_PLACES_API_KEY ||
        document.querySelector('meta[name="google-places-api-key"]')?.getAttribute("content") ||
        "";
}

function getGooglePhotoAttributionHTML(attributions = []) {
    return attributions
        .map(item => item.uri && item.displayName
            ? `<a href="${escapeHTML(item.uri)}" target="_blank" rel="noopener">${escapeHTML(item.displayName)}</a>`
            : escapeHTML(item.displayName || ""))
        .filter(Boolean)
        .join(", ");
}

function createPlacePhotoHTML(place, category, className = "place-card-photo", sequenceIndex = 0) {
    const title = cleanText(place.name || place.title, "Property");
    const mapUrl = getGoogleMapsSearchUrl(place, category);
    const suppliedImage = place.photoUrl ||
        (!isLegacyStockImage(place.image) ? place.image : "") ||
        getSpecificPropertyImage(place) ||
        getFallbackPropertyImage(place, category, sequenceIndex);

    if (suppliedImage) {
        return `
            <a class="${className} has-photo" href="${mapUrl}" target="_blank" rel="noopener" aria-label="Open ${escapeHTML(title)} on Google Maps">
                <img src="${escapeHTML(suppliedImage)}" alt="${escapeHTML(title)}" loading="lazy">
                <span class="photo-source-pill"><i class="fa-solid fa-camera"></i> Real photo</span>
            </a>
        `;
    }

    return `
        <a class="${className} needs-google-photo" href="${mapUrl}" target="_blank" rel="noopener" aria-label="Open ${escapeHTML(title)} on Google Maps" data-photo-query="${escapeHTML(getPlaceQuery(place, category))}">
            <span class="photo-placeholder-icon"><i class="fa-solid fa-camera"></i></span>
            <span class="photo-placeholder-text">Original room/building photo</span>
        </a>
    `;
}

async function resolveGooglePlacePhoto(query) {
    const apiKey = getGooglePlacesApiKey();
    if (!apiKey || !query) return null;
    if (googlePhotoCache.has(query)) return googlePhotoCache.get(query);

    const resultPromise = (async () => {
        const searchResponse = await fetch("https://places.googleapis.com/v1/places:searchText", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-Goog-Api-Key": apiKey,
                "X-Goog-FieldMask": "places.id,places.displayName,places.photos"
            },
            body: JSON.stringify({
                textQuery: query,
                maxResultCount: 1,
                regionCode: "IN",
                languageCode: "en"
            })
        });

        if (!searchResponse.ok) return null;

        const searchData = await searchResponse.json();
        const photo = searchData.places?.[0]?.photos?.[0];
        if (!photo?.name) return null;

        const photoResponse = await fetch(`https://places.googleapis.com/v1/${photo.name}/media?maxWidthPx=900&maxHeightPx=650&skipHttpRedirect=true&key=${encodeURIComponent(apiKey)}`);
        if (!photoResponse.ok) return null;

        const photoData = await photoResponse.json();
        if (!photoData.photoUri) return null;

        return {
            url: photoData.photoUri,
            attribution: getGooglePhotoAttributionHTML(photo.authorAttributions || [])
        };
    })();

    googlePhotoCache.set(query, resultPromise);
    return resultPromise;
}

function hydrateGooglePlacePhotos(root = document) {
    const targets = Array.from(root.querySelectorAll(".needs-google-photo"));
    targets.forEach(async target => {
        const query = target.dataset.photoQuery;
        const title = target.getAttribute("aria-label") || "Property photo";

        try {
            const photo = await resolveGooglePlacePhoto(query);
            if (!photo?.url) {
                target.classList.add("photo-unavailable");
                return;
            }

            target.classList.remove("needs-google-photo");
            target.classList.add("has-photo");
            target.innerHTML = `
                <img src="${escapeHTML(photo.url)}" alt="${escapeHTML(title)}" loading="lazy">
                <span class="photo-source-pill"><i class="fa-solid fa-camera"></i> Google photo</span>
                ${photo.attribution ? `<span class="photo-attribution">${photo.attribution}</span>` : ""}
            `;
        } catch (error) {
            target.classList.add("photo-unavailable");
        }
    });
}

function getRoomImageKey(place, category) {
    const text = `${category || ""} ${place.name || ""} ${place.type || ""}`.toLowerCase();

    if (text.includes("villa")) return "villa";
    if (text.includes("apartment") || text.includes("flat")) return "apartment";
    if (text.includes("private")) return "privateRoom";
    if (text.includes("shared") || text.includes("sharing")) return "sharedRoom";
    if (text.includes("coliving") || text.includes("co-living") || text.includes("co living")) return "coliving";
    if (text.includes("hostel") || text.includes("dorm")) return "hostel";
    return "pg";
}

function getStableImageIndex(place, imageCount) {
    const seed = `${place.name || ""}${place.address || ""}${place.type || ""}`;
    let hash = 0;

    for (let i = 0; i < seed.length; i++) {
        hash = ((hash << 5) - hash) + seed.charCodeAt(i);
        hash |= 0;
    }

    return Math.abs(hash) % imageCount;
}

function getPlaceImage(place, category, sequenceIndex = 0) {
    return place.photoUrl ||
        (!isLegacyStockImage(place.image) ? place.image : "") ||
        getSpecificPropertyImage(place) ||
        getFallbackPropertyImage(place, category, sequenceIndex);
}

function getStars(rating) {
    const value = Number(rating || 0);
    const fullStars = Math.round(value);
    return "★★★★★".split("").map((star, index) => {
        return `<span style="color:${index < fullStars ? "#f4b400" : "#d8d8d8"}">${star}</span>`;
    }).join("");
}

function cleanText(value, fallback = "") {
    return value || fallback;
}

function escapeHTML(value) {
    return String(value || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function getPlaceSaveId(place, category) {
    return `${category}-${place.name || "place"}-${place.address || ""}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
}

function getSavedPlaces() {
    try {
        return JSON.parse(localStorage.getItem("cs_saved_places") || "{}");
    } catch (error) {
        return {};
    }
}

function setSavedPlaces(savedPlaces) {
    localStorage.setItem("cs_saved_places", JSON.stringify(savedPlaces));
}

function isPlaceSaved(placeId) {
    return Boolean(getSavedPlaces()[placeId]);
}

function updateSavedCount() {
    const count = Object.keys(getSavedPlaces()).length;
    document.querySelectorAll("#saved-count, #saved-count-mob").forEach(item => {
        item.textContent = count;
    });
}

function savePlaceFromCard(card) {
    const savedPlaces = getSavedPlaces();
    const placeId = card.dataset.placeId;

    savedPlaces[placeId] = {
        id: placeId,
        category: card.dataset.category,
        name: card.dataset.name,
        type: card.dataset.type,
        rating: card.dataset.rating,
        reviews: card.dataset.reviews,
        address: card.dataset.address,
        phone: card.dataset.phone,
        image: card.dataset.image,
        mapUrl: card.dataset.mapUrl
    };

    setSavedPlaces(savedPlaces);
    updateSavedCount();
}

function removeSavedPlace(placeId) {
    const savedPlaces = getSavedPlaces();
    delete savedPlaces[placeId];
    setSavedPlaces(savedPlaces);
    updateSavedCount();

    document.querySelectorAll(`[data-place-id="${placeId}"] .js-save-place`).forEach(button => {
        button.classList.remove("saved");
        button.querySelector("span").textContent = "Save";
    });

    renderSavedPanel();
}

function createSavedModal() {
    if (document.getElementById("saved-places-modal")) return;

    document.body.insertAdjacentHTML("beforeend", `
        <div class="saved-places-modal d-none" id="saved-places-modal">
            <button class="saved-places-overlay" id="saved-places-overlay" aria-label="Close saved places"></button>
            <aside class="saved-places-panel">
                <div class="saved-places-header">
                    <div>
                        <h2>Saved Stays</h2>
                        <p id="saved-places-subtitle">Your saved rentals and PGs</p>
                    </div>
                    <button class="saved-close-btn" id="saved-places-close" aria-label="Close">&times;</button>
                </div>
                <div class="saved-places-list" id="saved-places-list"></div>
            </aside>
        </div>
    `);

    document.getElementById("saved-places-overlay").addEventListener("click", closeSavedPanel);
    document.getElementById("saved-places-close").addEventListener("click", closeSavedPanel);
}

function openSavedPanel() {
    createSavedModal();
    renderSavedPanel();
    document.getElementById("saved-places-modal").classList.remove("d-none");
    document.body.style.overflow = "hidden";
}

function closeSavedPanel() {
    const modal = document.getElementById("saved-places-modal");
    if (modal) modal.classList.add("d-none");
    document.body.style.overflow = "";
}

function renderSavedPanel() {
    const list = document.getElementById("saved-places-list");
    const subtitle = document.getElementById("saved-places-subtitle");
    if (!list) return;

    const savedPlaces = Object.values(getSavedPlaces());
    if (subtitle) {
        subtitle.textContent = `${savedPlaces.length} saved stay${savedPlaces.length === 1 ? "" : "s"}`;
    }

    if (!savedPlaces.length) {
        list.innerHTML = `
            <div class="saved-empty">
                <i class="fa-regular fa-heart"></i>
                <h3>No saved stays yet</h3>
                <p>Click Save on any card to keep it here.</p>
            </div>
        `;
        return;
    }

    list.innerHTML = savedPlaces.map((place, index) => `
        <article class="saved-place-card">
            ${createPlacePhotoHTML(place, place.category, "saved-place-photo", index)}
            <div>
                <h3>${escapeHTML(place.name)}</h3>
                <p>${escapeHTML(place.type || place.category)}</p>
                <p><i class="fa-solid fa-location-dot"></i> ${escapeHTML(place.address || "Address not available")}</p>
                <p><i class="fa-solid fa-phone"></i> ${escapeHTML(place.phone || "Contact not available")}</p>
                <div class="saved-place-actions">
                    <a href="${place.phone ? `tel:${escapeHTML(place.phone)}` : "javascript:void(0)"}" class="btn btn-primary">Call</a>
                    <button class="btn btn-outline" onclick="removeSavedPlace('${place.id}')">Remove</button>
                </div>
            </div>
        </article>
    `).join("");
    hydrateGooglePlacePhotos(list);
}

function createPlaceCard(place, category, sequenceIndex = 0) {
    const title = cleanText(place.name, "Property");
    const type = cleanText(place.type, category);
    const rating = place.rating ? Number(place.rating).toFixed(1) : "New";
    const reviews = place.reviews || 0;
    const address = cleanText(place.address, "Address not available");
    const phone = place.phone || "";
    const mapUrl = getGoogleMapsSearchUrl(place, category);
    const image = getPlaceImage(place, category, sequenceIndex);
    const placeId = getPlaceSaveId(place, category);
    const savedClass = isPlaceSaved(placeId) ? " saved" : "";
    const saveText = isPlaceSaved(placeId) ? "Saved" : "Save";

    const chips = [
        place.gender,
        place.hours,
        place.website ? "Website" : "",
        place.sponsored ? "Sponsored" : ""
    ].filter(Boolean);

    return `
        <article class="place-card" data-place-id="${escapeHTML(placeId)}" data-category="${escapeHTML(category)}" data-name="${escapeHTML(title)}" data-type="${escapeHTML(type)}" data-rating="${escapeHTML(rating)}" data-reviews="${escapeHTML(reviews)}" data-address="${escapeHTML(address)}" data-phone="${escapeHTML(phone)}" data-image="${escapeHTML(image)}" data-map-url="${escapeHTML(mapUrl)}">
            ${createPlacePhotoHTML(place, category, "place-card-photo", sequenceIndex)}

            <div class="place-card-body">
                <div class="place-card-main">
                    <h3 class="place-card-title">${escapeHTML(title)}</h3>

                    <div class="place-card-rating">
                        <span>${rating}</span>
                        <span class="place-stars">${getStars(place.rating)}</span>
                        <span>(${reviews})</span>
                    </div>

                    <div class="place-type">${escapeHTML(type)}</div>

                    <div class="place-chip-row">
                        ${chips.slice(0, 3).map(chip => `<span class="place-chip">${escapeHTML(chip)}</span>`).join("")}
                    </div>

                    <p class="place-address">
                        <i class="fa-solid fa-location-dot"></i>
                        ${escapeHTML(address)}
                    </p>

                    <div class="contact-info">
                        <i class="fa-solid fa-phone"></i>
                        <span class="phone-number">${escapeHTML(phone || "Contact not available")}</span>
                    </div>
                </div>

                <div class="place-actions">
                    <a class="place-action" href="${mapUrl}" target="_blank">
                        <i class="fa-solid fa-diamond-turn-right"></i>
                        <span>Directions</span>
                    </a>

                    <button class="place-action js-save-place${savedClass}" type="button">
                        <i class="fa-regular fa-bookmark"></i>
                        <span>${saveText}</span>
                    </button>

                    <a class="place-action" href="${mapUrl}" target="_blank">
                        <i class="fa-solid fa-location-crosshairs"></i>
                        <span>Nearby</span>
                    </a>

                    <a class="place-action" href="${phone ? `tel:${phone}` : "javascript:void(0)"}">
                        <i class="fa-solid fa-phone"></i>
                        <span>Call</span>
                    </a>
                </div>
            </div>
        </article>
    `;
}

function renderCategoryCards(containerId, list, category, limit = 10) {
    const container = document.getElementById(containerId);
    if (!container || !Array.isArray(list)) return;

    container.innerHTML = list
        .slice(0, limit)
        .map((place, index) => createPlaceCard(place, category, index))
        .join("");
    hydrateGooglePlacePhotos(container);
}

document.addEventListener("DOMContentLoaded", () => {
    createSavedModal();
    updateSavedCount();

    document.addEventListener("click", event => {
        const saveButton = event.target.closest(".js-save-place");
        const savedButton = event.target.closest("#saved-btn, #mobile-saved-btn");

        if (saveButton) {
            const card = saveButton.closest(".place-card");
            if (!card) return;
            savePlaceFromCard(card);
            saveButton.classList.add("saved");
            saveButton.querySelector("span").textContent = "Saved";
            return;
        }

        if (savedButton) {
            event.preventDefault();
            openSavedPanel();
        }
    });

    const pgList = typeof pgListChennai !== "undefined" ? pgListChennai : [];
    const hostelList = typeof hostelListChennai !== "undefined" ? hostelListChennai : [];
    const apartmentList = typeof apartmentListChennai !== "undefined" ? apartmentListChennai : [];
    const colivingList = typeof colivingListChennai !== "undefined" ? colivingListChennai : [];
    const privateRoomList = typeof privateRooms !== "undefined" ? privateRooms : [];
    const sharedRoomList = typeof sharedRooms !== "undefined" ? sharedRooms : [];
    const villaList = typeof villas !== "undefined" ? villas : [];
    const allPlaces = [
        ...pgList,
        ...hostelList,
        ...apartmentList,
        ...colivingList,
        ...privateRoomList,
        ...sharedRoomList,
        ...villaList
    ];

    const womenSafe = allPlaces.filter(place => {
        const text = `${place.name || ""} ${place.type || ""} ${place.gender || ""}`.toLowerCase();
        return text.includes("women") || text.includes("ladies") || text.includes("girls");
    });

    const studentStays = allPlaces.filter(place => {
        const text = `${place.name || ""} ${place.type || ""}`.toLowerCase();
        return text.includes("student") || text.includes("hostel") || text.includes("pg");
    });

    const itAreas = ["omr", "guindy", "perungudi", "sholinganallur", "navalur", "siruseri", "tharamani", "taramani"];
    const itCorridorStays = allPlaces.filter(place => {
        const text = `${place.name || ""} ${place.address || ""}`.toLowerCase();
        return itAreas.some(area => text.includes(area));
    });

    renderCategoryCards("women-safe-scroll", womenSafe, "Women Safe");
    renderCategoryCards("student-scroll", studentStays, "Student Stay");
    renderCategoryCards("it-scroll", itCorridorStays, "IT Corridor");

    renderCategoryCards("pg-scroll", typeof pgListChennai !== "undefined" ? pgListChennai : [], "PG");
    renderCategoryCards("hostel-scroll", typeof hostelListChennai !== "undefined" ? hostelListChennai : [], "Hostel");
    renderCategoryCards("apartment-scroll", typeof apartmentListChennai !== "undefined" ? apartmentListChennai : [], "Apartment");
    renderCategoryCards("coliving-scroll", typeof colivingListChennai !== "undefined" ? colivingListChennai : [], "Coliving");
    renderCategoryCards("privateroom-scroll", typeof privateRooms !== "undefined" ? privateRooms : [], "Private Room");
    renderCategoryCards("sharedroom-scroll", typeof sharedRooms !== "undefined" ? sharedRooms : [], "Shared Room");
    renderCategoryCards("villa-scroll", typeof villas !== "undefined" ? villas : [], "Villa");
    hydrateGooglePlacePhotos(document);
});
