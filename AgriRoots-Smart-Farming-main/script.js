// Firebase Configuration and Initialization
const firebaseConfig = {
    apiKey: "AIzaSyBV0zq-KDyBmUzKEZRYIh51330GrT9u3_U",
    authDomain: "agrirootsmartfarming.firebaseapp.com",
    databaseURL: "https://agrirootsmartfarming-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "agrirootsmartfarming",
    storageBucket: "agrirootsmartfarming.firebasestorage.app",
    messagingSenderId: "399297751870",
    appId: "1:399297751870:web:5ba540ff2e903843255a6f"
};

// Global variables
let app, db;
const API_KEY = '5bb0c823ecef09046b2fe56080846135';
const CITY = 'Coimbatore';
const LAT = 11.0168;
const LON = 76.9558;

// Soil data for Tamil Nadu districts
const soilData = {
    "Sulur": { N: 0.22, P: 18, K: 140, pH: 6.8 },
    "Coimbatore": { N: 0.28, P: 22, K: 130, pH: 6.5 },
    "Erode": { N: 0.35, P: 15, K: 125, pH: 7.0 },
    "Salem": { N: 0.30, P: 20, K: 150, pH: 6.6 },
    "Madurai": { N: 0.18, P: 25, K: 110, pH: 6.9 },
    "Trichy": { N: 0.36, P: 19, K: 135, pH: 7.1 },
    "Thanjavur": { N: 0.26, P: 14, K: 160, pH: 6.7 },
    "Dharmapuri": { N: 0.17, P: 12, K: 120, pH: 6.4 },
    "Namakkal": { N: 0.38, P: 26, K: 105, pH: 6.5 },
    "Karur": { N: 0.29, P: 20, K: 130, pH: 6.8 },
    "Dindigul": { N: 0.21, P: 27, K: 155, pH: 6.6 },
    "Virudhunagar": { N: 0.25, P: 13, K: 125, pH: 6.9 },
    "Ramanathapuram": { N: 0.34, P: 18, K: 100, pH: 7.0 },
    "Sivaganga": { N: 0.20, P: 19, K: 145, pH: 6.7 },
    "Tirunelveli": { N: 0.27, P: 24, K: 130, pH: 6.5 },
    "Thoothukudi": { N: 0.33, P: 16, K: 150, pH: 6.8 },
    "Kanyakumari": { N: 0.26, P: 21, K: 115, pH: 6.6 },
    "Vellore": { N: 0.19, P: 23, K: 135, pH: 6.9 },
    "Tiruvannamalai": { N: 0.37, P: 20, K: 110, pH: 7.1 },
    "Villupuram": { N: 0.28, P: 14, K: 145, pH: 6.7 },
    "Cuddalore": { N: 0.16, P: 19, K: 130, pH: 6.4 },
    "Nagapattinam": { N: 0.32, P: 28, K: 105, pH: 6.5 },
    "Pudukkottai": { N: 0.27, P: 20, K: 130, pH: 6.8 },
    "Ariyalur": { N: 0.20, P: 25, K: 155, pH: 6.6 },
    "Perambalur": { N: 0.29, P: 15, K: 125, pH: 6.9 }
};

// Navigation Event Handlers
function setupNavigation() {
    const elements = ['product', 'home', 'help', 'profile', 'contact'];
    
    elements.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('click', function() {
                const pageMap = {
                    'product': 'product.html',
                    'home': 'ui.html',
                    'help': 'help.html',
                    'profile': 'profile.html',
                    'contact': 'contact.html'
                };
                
                if (pageMap[id]) {
                    window.location.href = pageMap[id];
                }
            });
        }
    });
}

// Weather API Functions
async function fetchWeatherData() {
    const currentWeatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${CITY}&appid=${API_KEY}&units=metric`;
    const oneCallUrl = `https://api.openweathermap.org/data/2.5/onecall?lat=${LAT}&lon=${LON}&exclude=minutely,hourly,daily,alerts&appid=${API_KEY}&units=metric`;

    try {
        // Fetch current weather data
        const weatherResponse = await fetch(currentWeatherUrl);
        if (!weatherResponse.ok) {
            throw new Error('Weather data fetch failed');
        }
        const weatherData = await weatherResponse.json();
        updateWeatherDisplay(weatherData);

        // Fetch UV data
        const uvResponse = await fetch(oneCallUrl);
        if (uvResponse.ok) {
            const uvData = await uvResponse.json();
            updateUVDisplay(uvData);
        }

    } catch (error) {
        console.error('Error fetching weather data:', error);
        displayWeatherError();
    }
}

function updateWeatherDisplay(data) {
    const temperature = Math.round(data.main.temp);
    const humidity = data.main.humidity;
    const windSpeed = data.wind?.speed ?? 0;
    const rainfall = data.rain?.['1h'] ?? data.rain?.['3h'] ?? 0;

    updateElementText('temperature-stat', `${temperature}°C`);
    updateElementText('humidity-stat', `${humidity}%`);
    updateElementText('wind-speed', `${Math.round(windSpeed * 3.6)} km/h`);
    updateElementText('rainfall', `${rainfall} mm`);

    // Update humidity possibility
    const humidityPossibility = getHumidityPossibility(humidity);
    updateElementText('humidity-possibility', humidityPossibility);
}

function updateUVDisplay(data) {
    const uv = data.current?.uvi ?? 0;
    const uvText = getUVDescription(uv);
    const uvColor = getUVStatusColor(uv);
    
    const uvIndexDiv = document.getElementById('uv-index');
    if (uvIndexDiv) {
        uvIndexDiv.innerHTML = `<span class="status-indicator ${uvColor}"></span> ${uvText} (${uv})`;
    }
}

function displayWeatherError() {
    updateElementText('temperature-stat', '--°C');
    updateElementText('humidity-stat', '--%');
    updateElementText('wind-speed', '-- km/h');
    updateElementText('rainfall', '-- mm');
    updateElementText('humidity-possibility', '--');
    
    const uvIndexDiv = document.getElementById('uv-index');
    if (uvIndexDiv) {
        uvIndexDiv.innerHTML = `<span class="status-indicator status-warning"></span> --`;
    }
}

// Utility functions for weather
function getHumidityPossibility(humidity) {
    if (humidity < 60) return 'No';
    if (humidity <= 70) return 'Maybe';
    return 'Yes';
}

function getUVDescription(uv) {
    if (uv <= 2) return "Low";
    if (uv <= 5) return "Moderate";
    if (uv <= 7) return "High";
    if (uv <= 10) return "Very High";
    return "Extreme";
}

function getUVStatusColor(uv) {
    if (uv <= 2) return "status-safe";
    if (uv <= 5) return "status-warning";
    if (uv <= 7) return "status-high";
    return "status-extreme";
}

// Firebase Integration
async function initializeFirebase() {
    try {
        // Dynamically import Firebase modules
        const { initializeApp } = await import("https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js");
        const { getDatabase, ref, onValue } = await import("https://www.gstatic.com/firebasejs/12.0.0/firebase-database.js");
        
        app = initializeApp(firebaseConfig);
        db = getDatabase(app);
        
        setupFirebaseListeners(ref, onValue);
        console.log('Firebase initialized successfully');
    } catch (error) {
        console.error('Firebase initialization error:', error);
    }
}

function setupFirebaseListeners(ref, onValue) {
    const tempRef = ref(db, 'DHT_11/Temperature');
    const humiRef = ref(db, 'DHT_11/Humidity');
    const moistRef = ref(db, 'Soil_Moisture/Percentage');

    // Temperature listener
    onValue(tempRef, (snapshot) => {
        const temp = snapshot.val();
        if (temp !== null) {
            updateElementText('sidebar-temp', `${temp}°C`);
        }
    });

    // Humidity listener
    onValue(humiRef, (snapshot) => {
        const humi = snapshot.val();
        if (humi !== null) {
            updateElementText('sidebar-humi', `${humi}%`);
        }
    });

    // Soil moisture listener
    onValue(moistRef, (snapshot) => {
        const moisture = snapshot.val();
        if (moisture !== null) {
            updateSoilMoisture(moisture);
        }
    });
}

function updateSoilMoisture(moisture) {
    const moistureVal = parseFloat(moisture);
    const moistureText = `${moistureVal}%`;

    updateElementText('sidebar-moisture', moistureText);
    updateElementText('moisture-value', moistureText);
    
    const moistureFill = document.getElementById('moisture-fill');
    if (moistureFill) {
        moistureFill.style.width = moistureText;
    }

    updateSoilStatus(moistureVal);
}

function updateSoilStatus(moistureVal) {
    const statusEl = document.getElementById('soil-status');
    if (!statusEl) return;

    if (moistureVal <= 20) {
        statusEl.textContent = "Dry - Water Needed 💧";
        statusEl.style.color = "red";
    } else if (moistureVal <= 60) {
        statusEl.textContent = "Moderate - Monitor ⚠️";
        statusEl.style.color = "orange";
    } else {
        statusEl.textContent = "Wet - No Water Needed ✅";
        statusEl.style.color = "green";
    }
}

// Soil Analysis Functions
function reverseGeocode(lat, lon) {
    console.log(`Detecting location for coordinates: ${lat}, ${lon}`);
    
    // Enhanced coordinate detection for Tamil Nadu districts
    if (lat > 10.9 && lat < 11.2 && lon > 77.0 && lon < 77.2) return "Sulur";
    if (lat > 11.0 && lat < 11.3 && lon > 76.9 && lon < 77.1) return "Coimbatore";
    if (lat > 11.2 && lat < 11.5 && lon > 77.6 && lon < 77.9) return "Erode";
    if (lat > 11.6 && lat < 11.9 && lon > 78.0 && lon < 78.3) return "Salem";
    if (lat > 9.8 && lat < 10.1 && lon > 78.0 && lon < 78.3) return "Madurai";
    if (lat > 10.7 && lat < 11.0 && lon > 78.6 && lon < 78.9) return "Trichy";
    if (lat > 10.7 && lat < 11.0 && lon > 79.0 && lon < 79.3) return "Thanjavur";
    if (lat > 12.1 && lat < 12.4 && lon > 78.1 && lon < 78.4) return "Vellore";
    if (lat > 11.9 && lat < 12.2 && lon > 79.0 && lon < 79.3) return "Tiruvannamalai";
    if (lat > 11.9 && lat < 12.2 && lon > 79.4 && lon < 79.7) return "Villupuram";
    if (lat > 11.6 && lat < 11.9 && lon > 79.7 && lon < 80.0) return "Cuddalore";
    if (lat > 10.7 && lat < 11.0 && lon > 79.8 && lon < 80.1) return "Nagapattinam";
    if (lat > 11.4 && lat < 11.7 && lon > 78.1 && lon < 78.4) return "Namakkal";
    if (lat > 11.0 && lat < 11.3 && lon > 78.1 && lon < 78.4) return "Karur";
    if (lat > 10.3 && lat < 10.6 && lon > 77.9 && lon < 78.2) return "Dindigul";
    if (lat > 12.2 && lat < 12.5 && lon > 77.9 && lon < 78.2) return "Dharmapuri";
    
    console.log("Using default location: Trichy");
    return "Trichy";
}

function showSoilData(district) {
    console.log(`Showing soil data for: ${district}`);
    const data = soilData[district];
    
    if (data) {
        updateElementText("location-place", district);
        updateElementText("nitrogen-display", `${data.N}%`);
        updateElementText("phosphorus-display", `${data.P} ppm`);
        updateElementText("potassium-display", `${data.K} ppm`);
        
        // Update progress bars
        updateProgressBar("nitrogen-progress", Math.min((data.N / 0.5) * 100, 100));
        updateProgressBar("phosphorus-progress", Math.min((data.P / 30) * 100, 100));
        updateProgressBar("potassium-progress", Math.min((data.K / 200) * 100, 100));
        
        updatePHDisplay(data.pH);
        updateNutrientInfo(district, data);
        
        hideElement("nutrient-loading");
        console.log("Soil data updated successfully");
    } else {
        updateElementText("nutrient-loading", "No data available for your location.");
        console.log("No soil data found for:", district);
    }
}

function updateProgressBar(id, percentage) {
    const progressBar = document.getElementById(id);
    if (progressBar) {
        progressBar.style.width = `${percentage}%`;
    }
}

function updatePHDisplay(pH) {
    let phStatus, phDescription;
    
    if (pH < 6.0) {
        phStatus = '<span class="status-indicator status-warning"></span>';
        phDescription = "Acidic";
    } else if (pH > 7.5) {
        phStatus = '<span class="status-indicator status-warning"></span>';
        phDescription = "Alkaline";
    } else {
        phStatus = '<span class="status-indicator status-good"></span>';
        phDescription = "Optimal";
    }
    
    const phDisplay = document.getElementById("ph-display");
    if (phDisplay) {
        phDisplay.innerHTML = `${phStatus}${pH} (${phDescription})`;
    }
}

function updateNutrientInfo(district, data) {
    let infoText = `Soil analysis for ${district} shows: `;
    
    if (data.N < 0.2) {
        infoText += "Low nitrogen levels - consider fertilization. ";
    } else if (data.N > 0.35) {
        infoText += "High nitrogen levels - excellent for growth. ";
    } else {
        infoText += "Balanced nitrogen levels. ";
    }
    
    if (data.P < 15) {
        infoText += "Phosphorus supplementation recommended. ";
    } else if (data.P > 25) {
        infoText += "Excellent phosphorus levels. ";
    } else {
        infoText += "Adequate phosphorus levels. ";
    }
    
    if (data.K < 120) {
        infoText += "Consider potassium fertilization.";
    } else {
        infoText += "Good potassium levels for plant health.";
    }
    
    updateElementText("nutrient-info", infoText);
}

function fetchLocationBasedNutrients() {
    console.log("Starting location-based nutrient analysis...");
    
    showElement("nutrient-loading");
    updateElementText("nutrient-loading", "Detecting location and fetching soil data...");
    
    if (navigator.geolocation) {
        console.log("Geolocation supported, requesting position...");
        
        navigator.geolocation.getCurrentPosition(
            pos => {
                console.log("Location obtained successfully");
                const lat = pos.coords.latitude;
                const lon = pos.coords.longitude;
                console.log(`Coordinates: ${lat}, ${lon}`);
                
                const district = reverseGeocode(lat, lon);
                console.log(`Detected district: ${district}`);
                
                showSoilData(district);
            },
            err => {
                console.log("Location access error:", err);
                updateElementText("nutrient-loading", "Location access denied. Showing default data for Trichy.");
                setTimeout(() => {
                    showSoilData("Trichy");
                }, 1500);
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 60000
            }
        );
    } else {
        console.log("Geolocation not supported");
        updateElementText("nutrient-loading", "Geolocation not supported. Showing default data for Trichy.");
        setTimeout(() => {
            showSoilData("Trichy");
        }, 1500);
    }
}

// Content Display Functions
function showContent(contentType) {
    console.log(`Showing content: ${contentType}`);
    
    // Hide all content sections
    const contents = ['health-content', 'climate-content', 'nutrient-content', 'watering-content'];
    contents.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.classList.remove('active');
        }
    });
    
    // Remove active class from all buttons
    const buttons = document.querySelectorAll('.detail-btn');
    buttons.forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show the selected content
    const selectedContent = document.getElementById(contentType + '-content');
    if (selectedContent) {
        selectedContent.classList.add('active');
    }
    
    // Add active class to clicked button
    event.target.classList.add('active');
    
    // Special handling for nutrient content
    if (contentType === 'nutrient') {
        console.log("Nutrient section selected - fetching location data...");
        fetchLocationBasedNutrients();
    }
}

// Utility Functions
function updateElementText(id, text) {
    const element = document.getElementById(id);
    if (element) {
        element.textContent = text;
    }
}

function showElement(id) {
    const element = document.getElementById(id);
    if (element) {
        element.style.display = 'block';
    }
}

function hideElement(id) {
    const element = document.getElementById(id);
    if (element) {
        element.style.display = 'none';
    }
}

// Make showContent globally available
window.showContent = showContent;

// Initialize everything when page loads
document.addEventListener('DOMContentLoaded', function() {
    console.log("Page loaded, initializing...");
    
    // Setup navigation
    setupNavigation();
    
    // Initialize Firebase
    initializeFirebase();
    
    // Fetch weather data
    fetchWeatherData();
    
    // Show health content by default
    showContent('health');
    
    console.log("Initialization complete");
});

// Initialize when window loads (backup)
window.addEventListener('load', function() {
    if (!app) {
        initializeFirebase();
    }
    if (!document.getElementById('temperature-stat').textContent.includes('°C')) {
        fetchWeatherData();
    }
});
