// js/data.js

const CHENNAI_AREAS = [
    { id: "omr", name: "OMR", lat: 12.9177, lng: 80.2295, rentAvg: "₹8,500", demand: "Very High", safety: "92%" },
    { id: "sholinganallur", name: "Sholinganallur", lat: 12.8954, lng: 80.2274, rentAvg: "₹9,000", demand: "Very High", safety: "95%" },
    { id: "navalur", name: "Navalur", lat: 12.8459, lng: 80.2265, rentAvg: "₹7,500", demand: "High", safety: "90%" },
    { id: "siruseri", name: "Siruseri", lat: 12.8023, lng: 80.2201, rentAvg: "₹6,800", demand: "High", safety: "88%" },
    { id: "perungudi", name: "Perungudi", lat: 12.9654, lng: 80.2461, rentAvg: "₹10,500", demand: "High", safety: "92%" },
    { id: "velachery", name: "Velachery", lat: 12.9774, lng: 80.2255, rentAvg: "₹11,000", demand: "Very High", safety: "94%" },
    { id: "guindy", name: "Guindy", lat: 13.0067, lng: 80.2206, rentAvg: "₹12,500", demand: "High", safety: "96%", metro: true },
    { id: "tambaram", name: "Tambaram", lat: 12.9189, lng: 80.1287, rentAvg: "₹6,500", demand: "Medium", safety: "85%" },
    { id: "annanagar", name: "Anna Nagar", lat: 13.0850, lng: 80.2101, rentAvg: "₹15,000", demand: "High", safety: "98%", metro: true },
    { id: "tnagar", name: "T Nagar", lat: 13.0418, lng: 80.2341, rentAvg: "₹14,000", demand: "Very High", safety: "95%", metro: true },
    { id: "medavakkam", name: "Medavakkam", lat: 12.9150, lng: 80.1770, rentAvg: "₹7,000", demand: "High", safety: "88%" },
    { id: "adyar", name: "Adyar", lat: 13.0033, lng: 80.2555, rentAvg: "₹13,500", demand: "Medium", safety: "97%" }
];

const METRO_STATIONS = [
    { name: "Guindy Metro", lat: 13.0084, lng: 80.2135 },
    { name: "Alandur Metro", lat: 13.0041, lng: 80.2015 },
    { name: "Little Mount", lat: 13.0135, lng: 80.2235 },
    { name: "Anna Nagar Tower", lat: 13.0841, lng: 80.2078 },
    { name: "Thirumangalam", lat: 13.0846, lng: 80.1947 },
    { name: "Teynampet", lat: 13.0401, lng: 80.2425 },
    { name: "Nandanam", lat: 13.0315, lng: 80.2390 },
    { name: "AG DMS", lat: 13.0483, lng: 80.2467 },
    { name: "Vadapalani", lat: 13.0505, lng: 80.2118 },
    { name: "Koyambedu", lat: 13.0722, lng: 80.1948 },
    { name: "Airport Metro", lat: 12.9806, lng: 80.1643 },
    { name: "Meenambakkam", lat: 12.9868, lng: 80.1764 },
    { name: "Nanganallur Road", lat: 12.9965, lng: 80.1904 },
    { name: "Egmore", lat: 13.0785, lng: 80.2605 },
    { name: "Central", lat: 13.0827, lng: 80.2707 }
];

const IT_PARKS = [
    { name: "DLF IT Park", lat: 13.0189, lng: 80.1775 },
    { name: "Tidel Park", lat: 12.9897, lng: 80.2481 },
    { name: "SIPCOT Siruseri", lat: 12.8252, lng: 80.2215 },
    { name: "RMZ Millenia", lat: 12.9737, lng: 80.2415 },
    { name: "Olympia Tech Park", lat: 13.0142, lng: 80.2046 },
    { name: "Ascendas IT Park", lat: 12.9863, lng: 80.2458 },
    { name: "Ramanujan IT City", lat: 12.9880, lng: 80.2470 },
    { name: "TECCI Park", lat: 12.8988, lng: 80.2285 },
    { name: "Pacifica Tech Park", lat: 12.8300, lng: 80.2230 },
    { name: "Elcot SEZ", lat: 12.8940, lng: 80.2240 }
];

const COLLEGES = [
    { name: "Anna University", lat: 13.0102, lng: 80.2355 },
    { name: "SRM University", lat: 12.8236, lng: 80.0435 },
    { name: "VIT Chennai", lat: 12.8406, lng: 80.1534 },
    { name: "Sathyabama", lat: 12.8727, lng: 80.2255 },
    { name: "Hindustan", lat: 12.8010, lng: 80.2180 },
    { name: "Saveetha", lat: 13.0280, lng: 79.9980 },
    { name: "SSN College", lat: 12.7509, lng: 80.1972 },
    { name: "Loyola College", lat: 13.0620, lng: 80.2330 },
    { name: "Madras Christian College", lat: 12.9190, lng: 80.1220 },
    { name: "DG Vaishnav", lat: 13.0760, lng: 80.2130 },
    { name: "MOP Vaishnav", lat: 13.0600, lng: 80.2420 },
    { name: "Ethiraj College", lat: 13.0640, lng: 80.2590 },
    { name: "Stella Maris", lat: 13.0470, lng: 80.2530 },
    { name: "MDC", lat: 12.8550, lng: 80.2130 },
    { name: "St. Josephs", lat: 12.8680, lng: 80.2170 }
];

const BUS_ROUTES = [
    "21G - Tambaram to Broadway", "19B - Kelambakkam to Saidapet", "102 - Kelambakkam to Broadway",
    "570 - Kelambakkam to CMBT", "D70 - Velachery to CMBT", "V51 - Tambaram to T Nagar",
    "A51 - Tambaram to High Court", "M70 - Thiruvanmiyur to CMBT", "11G - K.K. Nagar to Broadway",
    "27B - CMBT to Anna Square", "47A - Besant Nagar to ICF", "29C - Perambur to Besant Nagar",
    "23C - Ayanavaram to Besant Nagar", "15B - CMBT to Broadway", "PP21 - Tambaram to Broadway"
];

// Seed sets for generating realistic properties
const propAdjectives = ["Sri", "Balaji", "Royal", "Elite", "Metro", "Tech", "Comfort", "Green", "Urban", "Premium", "Silver", "Gold", "Diamond"];
const categoryMap = [
    { type: "single_room", label: "Single Room" },
    { type: "double_sharing", label: "Double Sharing" },
    { type: "triple_sharing", label: "Triple Sharing" },
    { type: "luxury_pg", label: "Luxury PG" },
    { type: "womens_pg", label: "Women's PG" },
    { type: "student_hostel", label: "Student Hostel" },
    { type: "coliving_space", label: "Coliving Space" },
    { type: "studio_room", label: "Studio Room" }
];

const genders = ["Men", "Women", "Unisex"];
const features = ["WiFi", "AC", "Food", "CCTV", "Washing Machine", "Gym", "Power Backup", "Parking", "Security Guard", "RO Water", "Housekeeping"];
const owners = [
    { name: "Arun Kumar", phone: "+91 98401 23456", email: "arun@chennaistay.com" },
    { name: "Priya Sundaram", phone: "+91 94440 98765", email: "priya@chennaistay.com" },
    { name: "Karthik Raj", phone: "+91 73388 11223", email: "karthik@chennaistay.com" },
    { name: "Meena Iyer", phone: "+91 89390 55444", email: "meena@chennaistay.com" },
    { name: "Suresh Balaji", phone: "+91 99401 66778", email: "suresh@chennaistay.com" }
];

function generateProperties(count = 70) {
    const properties = [];
    
    // Ensure minimum constraints
    let womenSafeCount = 0;

    for (let i = 0; i < count; i++) {
        const area = CHENNAI_AREAS[Math.floor(Math.random() * CHENNAI_AREAS.length)];
        const latOffset = (Math.random() - 0.5) * 0.05;
        const lngOffset = (Math.random() - 0.5) * 0.05;
        
        let targetCategory = categoryMap[Math.floor(Math.random() * categoryMap.length)];
        let gender = genders[Math.floor(Math.random() * genders.length)];
        
        // Force Women Safe minimum requirements
        if (womenSafeCount < 15) {
            targetCategory = categoryMap.find(c => c.type === "womens_pg");
            gender = "Women";
        }
        if (targetCategory.type === "womens_pg") {
            gender = "Women";
            womenSafeCount++;
        }

        const adj = propAdjectives[Math.floor(Math.random() * propAdjectives.length)];
        const title = `${adj} ${targetCategory.label}`;
        
        // Random 4-7 features
        let numFeatures = 4 + Math.floor(Math.random() * 4);
        let shuffledFeatures = [...features].sort(() => 0.5 - Math.random());
        
        // Ensure women safe has CCTV & Security Guard
        if(gender === "Women" && !shuffledFeatures.includes("CCTV")) {
            shuffledFeatures.unshift("CCTV");
            shuffledFeatures.unshift("Security Guard");
        }

        let propFeats = shuffledFeatures.slice(0, numFeatures);
        
        // Price dependent on category
        let basePrice = 6000;
        if (targetCategory.type.includes("luxury") || targetCategory.type.includes("studio") || targetCategory.type.includes("single")) basePrice += 6000;
        let price = basePrice + Math.floor(Math.random() * 8000);
        
        // Distance calc mock
        let metroDist = (Math.random() * 5).toFixed(1) + " km";
        let rating = (3.8 + Math.random() * 1.2).toFixed(1);
        let reviews = Math.floor(10 + Math.random() * 200);
        
        let owner = owners[Math.floor(Math.random() * owners.length)];

        properties.push({
            id: `prop_${i}`,
            title: title,
            area: area.name,
            areaId: area.id,
            lat: area.lat + latOffset,
            lng: area.lng + lngOffset,
            price: price,
            gender: gender,
            type: targetCategory.label,
            categoryType: targetCategory.type,
            rating: rating,
            reviews: reviews,
            safetyScore: gender === "Women" ? 95 + Math.floor(Math.random()*5) : 80 + Math.floor(Math.random() * 15),
            metroDistance: metroDist,
            features: propFeats,
            foodIncluded: Math.random() > 0.5,
            image: "",
            mapQuery: `${title} ${area.name} Chennai Tamil Nadu`,
            verified: Math.random() > 0.3,
            trending: Math.random() > 0.7,
            owner: owner
        });
    }
    return properties;
}

const PROPERTIES = generateProperties(80); 

window.APP_DATA = {
    areas: CHENNAI_AREAS,
    metro: METRO_STATIONS,
    itParks: IT_PARKS,
    colleges: COLLEGES,
    buses: BUS_ROUTES,
    properties: PROPERTIES
};
