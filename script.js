// Select DOM Elements
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const cityName = document.getElementById('city-name');
const temperature = document.getElementById('temperature');
const weatherCondition = document.getElementById('weather-condition');
const weatherIcon = document.getElementById('weather-icon');
const windSpeed = document.getElementById('wind-speed');
const humidity = document.getElementById('humidity');
const feelsLike = document.getElementById('feels-like');
const uvIndex = document.getElementById('uv-index');
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const weatherInfo = document.querySelector('.weather-info');

// Unit toggle buttons
const tempCBtn = document.getElementById('temp-c');
const tempFBtn = document.getElementById('temp-f');
const windMsBtn = document.getElementById('wind-ms');
const windKmhBtn = document.getElementById('wind-kmh');

// Current units state
let tempUnit = 'C'; // 'C' or 'F'
let windUnit = 'ms'; // 'ms' or 'kmh'
let currentWeatherData = null;

// API Endpoints
const geocodingUrl = 'https://geocoding-api.open-meteo.com/v1/search?name=';
const weatherUrl = 'https://api.open-meteo.com/v1/forecast?current_weather=true&hourly=relative_humidity_2m,apparent_temperature&timezone=auto';

// Add Event Listener for the Search Form
searchForm.addEventListener('submit', (e) => {
    e.preventDefault(); // Prevent form from refreshing the page
    const city = searchInput.value.trim(); // Get city name from input
    
    if (city) {
        fetchWeather(city); // Fetch weather data for the entered city
    } else {
        showError('Please enter a city name.'); // Show error if input is empty
    }
});

// Add Event Listeners for Unit Toggles
tempCBtn.addEventListener('click', () => {
    tempUnit = 'C';
    updateUnitButtons(tempCBtn, tempFBtn);
    if (currentWeatherData) updateDisplay();
});

tempFBtn.addEventListener('click', () => {
    tempUnit = 'F';
    updateUnitButtons(tempFBtn, tempCBtn);
    if (currentWeatherData) updateDisplay();
});

windMsBtn.addEventListener('click', () => {
    windUnit = 'ms';
    updateUnitButtons(windMsBtn, windKmhBtn);
    if (currentWeatherData) updateDisplay();
});

windKmhBtn.addEventListener('click', () => {
    windUnit = 'kmh';
    updateUnitButtons(windKmhBtn, windMsBtn);
    if (currentWeatherData) updateDisplay();
});

// Fetch Weather Function
async function fetchWeather(city) {
    showLoading();
    hideError();
    hideWeatherInfo();
    
    try {
        // Step 1: Get coordinates for the city
        const geocodingResponse = await fetch(`${geocodingUrl}${encodeURIComponent(city)}&count=1`);
        
        if (!geocodingResponse.ok) {
            throw new Error('City was not found');
        }
        
        const geocodingData = await geocodingResponse.json();
        
        if (!geocodingData.results || geocodingData.results.length === 0) {
            throw new Error('City was not found');
        }
        
        const { latitude, longitude, name } = geocodingData.results[0];
        
        // Step 2: Get weather data using coordinates
        const weatherResponse = await fetch(
            `${weatherUrl}&latitude=${latitude}&longitude=${longitude}`
        );
        
        if (!weatherResponse.ok) {
            throw new Error('Unable to fetch weather data.');
        }
        
        const weatherData = await weatherResponse.json();
        
        // Step 3: Display the weather data
        displayWeather(name, weatherData);
        hideLoading();
        showWeatherInfo();
        
    } catch (err) {
        hideLoading();
        showError(err.message || 'An error occurred. Please try again.');
        console.error('Error:', err);
    }
}

// Display Weather Function
function displayWeather(city, data) {
    const { current_weather, hourly } = data;
    
    // Store current weather data for unit conversion
    currentWeatherData = {
        city,
        current_weather,
        hourly
    };
    
    // Update city name
    cityName.textContent = city;
    
    // Clear any previous error messages
    hideError();
    
    // Update the display
    updateDisplay();
}

// Update Display Function (called when units change or data is fetched)
function updateDisplay() {
    if (!currentWeatherData) return;
    
    const { current_weather, hourly } = currentWeatherData;
    
    // Update temperature with unit conversion
    const tempC = current_weather.temperature;
    const displayTemp = tempUnit === 'F' ? (tempC * 9/5) + 32 : tempC;
    const tempSymbol = tempUnit === 'F' ? '°F' : '°C';
    temperature.textContent = `Temperature: ${displayTemp.toFixed(1)}${tempSymbol}`;
    
    // Update feels like with unit conversion
    const feelsLikeC = hourly.apparent_temperature[0];
    const displayFeelsLike = tempUnit === 'F' ? (feelsLikeC * 9/5) + 32 : feelsLikeC;
    feelsLike.textContent = `Feels Like: ${displayFeelsLike.toFixed(1)}${tempSymbol}`;
    
    // Update humidity
    const humidityValue = hourly.relative_humidity_2m[0];
    humidity.textContent = `Humidity: ${humidityValue}%`;
    
    // Update weather condition
    weatherCondition.textContent = getWeatherCondition(current_weather.weathercode);
    
    // Update wind speed with unit conversion
    const windMs = current_weather.windspeed;
    const displayWind = windUnit === 'kmh' ? (windMs * 3.6).toFixed(1) : windMs.toFixed(1);
    const windSymbol = windUnit === 'kmh' ? 'km/h' : 'm/s';
    windSpeed.innerHTML = `<i class="fas fa-wind"></i> Wind Speed: ${displayWind} ${windSymbol}`;
    
    // Update UV index (mock value based on weather condition - could be enhanced)
    const uvValue = getUVIndex(current_weather.weathercode);
    uvIndex.textContent = `UV Index: ${uvValue}`;
    
    // Update weather icon
    weatherIcon.className = getWeatherIcon(current_weather.weathercode);
}

// Get Weather Condition Function
function getWeatherCondition(weathercode) {
    const weatherConditions = {
        0: 'Clear sky',
        1: 'Mainly clear',
        2: 'Partly cloudy',
        3: 'Overcast',
        45: 'Fog',
        48: 'Depositing rime fog',
        51: 'Light drizzle',
        53: 'Moderate drizzle',
        55: 'Dense drizzle',
        56: 'Light freezing drizzle',
        57: 'Dense freezing drizzle',
        61: 'Slight rain',
        63: 'Moderate rain',
        65: 'Heavy rain',
        66: 'Light freezing rain',
        67: 'Heavy freezing rain',
        71: 'Slight snow fall',
        73: 'Moderate snow fall',
        75: 'Heavy snow fall',
        77: 'Snow grains',
        80: 'Slight rain showers',
        81: 'Moderate rain showers',
        82: 'Violent rain showers',
        85: 'Slight snow showers',
        86: 'Heavy snow showers',
        95: 'Thunderstorm',
        96: 'Thunderstorm with slight hail',
        99: 'Thunderstorm with heavy hail'
    };
    
    return weatherConditions[weathercode] || 'Unknown';
}

// Get Weather Icon Function (Using Font Awesome)
function getWeatherIcon(weathercode) {
    const iconMap = {
        0: 'fas fa-sun fa-5x', // Clear sky
        1: 'fas fa-sun fa-5x', // Mainly clear
        2: 'fas fa-cloud-sun fa-5x', // Partly cloudy
        3: 'fas fa-cloud fa-5x', // Overcast
        45: 'fas fa-smog fa-5x', // Fog
        48: 'fas fa-smog fa-5x', // Depositing rime fog
        51: 'fas fa-cloud-rain fa-5x', // Light drizzle
        53: 'fas fa-cloud-rain fa-5x', // Moderate drizzle
        55: 'fas fa-cloud-showers-heavy fa-5x', // Dense drizzle
        56: 'fas fa-cloud-rain fa-5x', // Light freezing drizzle
        57: 'fas fa-cloud-rain fa-5x', // Dense freezing drizzle
        61: 'fas fa-cloud-rain fa-5x', // Slight rain
        63: 'fas fa-cloud-rain fa-5x', // Moderate rain
        65: 'fas fa-cloud-showers-heavy fa-5x', // Heavy rain
        66: 'fas fa-cloud-rain fa-5x', // Light freezing rain
        67: 'fas fa-cloud-rain fa-5x', // Heavy freezing rain
        71: 'fas fa-snowflake fa-5x', // Slight snow fall
        73: 'fas fa-snowflake fa-5x', // Moderate snow fall
        75: 'fas fa-snowflake fa-5x', // Heavy snow fall
        77: 'fas fa-snowflake fa-5x', // Snow grains
        80: 'fas fa-cloud-rain fa-5x', // Slight rain showers
        81: 'fas fa-cloud-rain fa-5x', // Moderate rain showers
        82: 'fas fa-cloud-showers-heavy fa-5x', // Violent rain showers
        85: 'fas fa-snowflake fa-5x', // Slight snow showers
        86: 'fas fa-snowflake fa-5x', // Heavy snow showers
        95: 'fas fa-bolt fa-5x', // Thunderstorm
        96: 'fas fa-bolt fa-5x', // Thunderstorm with slight hail
        99: 'fas fa-bolt fa-5x' // Thunderstorm with heavy hail
    };
    
    return iconMap[weathercode] || 'fas fa-cloud-sun fa-5x';
}

// Get UV Index based on weather condition
function getUVIndex(weathercode) {
    // Mock UV index based on weather - in a real app, you'd get this from the API
    if (weathercode === 0 || weathercode === 1) return '8-11 (High)';
    if (weathercode === 2) return '6-7 (High)';
    if (weathercode === 3 || weathercode === 45 || weathercode === 48) return '2-3 (Low)';
    return '1-2 (Low)';
}

// Update Unit Button Active State
function updateUnitButtons(activeBtn, inactiveBtn) {
    activeBtn.classList.add('active');
    inactiveBtn.classList.remove('active');
}

// UI Helper Functions
function showLoading() {
    loading.style.display = 'block';
}

function hideLoading() {
    loading.style.display = 'none';
}

function showError(message) {
    error.textContent = message;
    error.style.display = 'block';
}

function hideError() {
    error.textContent = '';
    error.style.display = 'none';
}

function showWeatherInfo() {
    weatherInfo.style.display = 'block';
}

function hideWeatherInfo() {
    weatherInfo.style.display = 'none';
}

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    hideWeatherInfo();
    hideLoading();
    hideError();
});