/* =========================================================
   WEATHER APP — SCRIPT
   Vanilla JS · async/await · localStorage
   ========================================================= */

// ─── API Configuration ──────────────────────────────────────
// 🔑  Replace with your own free key from https://openweathermap.org/api
const API_KEY = '76ffb7e2376bbf4fa10038dcd6761010';
const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

// ─── DOM Elements ───────────────────────────────────────────
const cityInput   = document.getElementById('cityInput');
const searchBtn   = document.getElementById('searchBtn');
const loader      = document.getElementById('loader');
const error       = document.getElementById('error');
const errorMsg    = document.getElementById('errorMsg');
const weatherCard = document.getElementById('weatherCard');
const cityName    = document.getElementById('cityName');
const condition   = document.getElementById('condition');
const weatherIcon = document.getElementById('weatherIcon');
const tempValue   = document.getElementById('tempValue');
const unitToggle  = document.getElementById('unitToggle');
const humidity    = document.getElementById('humidity');
const wind        = document.getElementById('wind');
const feelsLike   = document.getElementById('feelsLike');
const pressure    = document.getElementById('pressure');
const datetime    = document.getElementById('datetime');

// ─── State ──────────────────────────────────────────────────
let isCelsius   = true;       // current temperature unit
let weatherData = null;       // cached API response

// ─── Initialize ─────────────────────────────────────────────
function init() {
  updateDateTime();
  setInterval(updateDateTime, 30_000); // update every 30s

  // Restore last searched city from localStorage
  const savedCity = localStorage.getItem('lastCity');
  if (savedCity) {
    cityInput.value = savedCity;
    fetchWeather(savedCity);
  }
}

// ─── Date & Time Display ────────────────────────────────────
function updateDateTime() {
  const now = new Date();
  const options = {
    weekday: 'long',
    year:    'numeric',
    month:   'long',
    day:     'numeric',
    hour:    '2-digit',
    minute:  '2-digit',
  };
  datetime.textContent = now.toLocaleDateString('en-US', options);
}

// ─── Fetch Weather from API ─────────────────────────────────
async function fetchWeather(city) {
  // Reset UI states
  showLoader();
  hideError();
  hideCard();

  try {
    const url = `${BASE_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;
    const response = await fetch(url);

    if (!response.ok) {
      // Handle known error codes
      if (response.status === 404) {
        throw new Error('City not found. Please check the name and try again.');
      } else if (response.status === 401) {
        throw new Error('Invalid API key. Please update your key in script.js.');
      } else {
        throw new Error('Something went wrong. Please try later.');
      }
    }

    const data = await response.json();
    weatherData = data;

    // Save successful search to localStorage
    localStorage.setItem('lastCity', city);

    // Render the weather data
    renderWeather(data);
    applyDynamicBackground(data);

  } catch (err) {
    showError(err.message);
  } finally {
    hideLoader();
  }
}

// ─── Render Weather Data ────────────────────────────────────
function renderWeather(data) {
  // City name & country
  cityName.textContent = `${data.name}, ${data.sys.country}`;

  // Condition description
  condition.textContent = data.weather[0].description;

  // Weather icon (high-res 4x from OWM)
  const iconCode = data.weather[0].icon;
  weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@4x.png`;
  weatherIcon.alt = data.weather[0].description;

  // Temperature
  updateTemperatureDisplay();

  // Detail grid
  humidity.textContent  = `${data.main.humidity}%`;
  wind.textContent      = `${data.wind.speed} m/s`;
  pressure.textContent  = `${data.main.pressure} hPa`;

  // Show the card with animation
  showCard();
}

// ─── Temperature Unit Toggle ────────────────────────────────
function updateTemperatureDisplay() {
  if (!weatherData) return;

  const tempC      = Math.round(weatherData.main.temp);
  const feelsLikeC = Math.round(weatherData.main.feels_like);

  if (isCelsius) {
    tempValue.textContent  = `${tempC}°`;
    feelsLike.textContent  = `${feelsLikeC}°C`;
    unitToggle.textContent = '°C';
  } else {
    const tempF      = Math.round((tempC * 9) / 5 + 32);
    const feelsLikeF = Math.round((feelsLikeC * 9) / 5 + 32);
    tempValue.textContent  = `${tempF}°`;
    feelsLike.textContent  = `${feelsLikeF}°F`;
    unitToggle.textContent = '°F';
  }
}

function toggleUnit() {
  isCelsius = !isCelsius;
  updateTemperatureDisplay();
}

// ─── Dynamic Background Based on Weather ────────────────────
function applyDynamicBackground(data) {
  const body = document.body;

  // Remove all existing weather classes
  body.className = '';

  const main     = data.weather[0].main.toLowerCase();   // e.g. "clouds"
  const iconCode = data.weather[0].icon;                  // e.g. "04n"
  const isNight  = iconCode.endsWith('n');

  if (isNight) {
    body.classList.add('weather-night');
    return;
  }

  // Map weather condition to background class
  const conditionMap = {
    clear:        'weather-clear',
    clouds:       'weather-clouds',
    rain:         'weather-rain',
    drizzle:      'weather-drizzle',
    thunderstorm: 'weather-thunderstorm',
    snow:         'weather-snow',
    mist:         'weather-mist',
    fog:          'weather-fog',
    haze:         'weather-haze',
    smoke:        'weather-mist',
    dust:         'weather-mist',
  };

  const cls = conditionMap[main] || '';
  if (cls) body.classList.add(cls);
}

// ─── UI Helpers ─────────────────────────────────────────────
function showLoader() { loader.classList.remove('hidden'); }
function hideLoader() { loader.classList.add('hidden'); }

function showError(msg) {
  errorMsg.textContent = msg;
  error.classList.remove('hidden');
}
function hideError() { error.classList.add('hidden'); }

function showCard() { weatherCard.classList.remove('hidden'); }
function hideCard() { weatherCard.classList.add('hidden'); }

// ─── Event Listeners ───────────────────────────────────────
// Click the search button
searchBtn.addEventListener('click', () => {
  const city = cityInput.value.trim();
  if (city) fetchWeather(city);
});

// Press Enter to search
cityInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const city = cityInput.value.trim();
    if (city) fetchWeather(city);
  }
});

// Toggle temperature unit
unitToggle.addEventListener('click', toggleUnit);

// ─── Start the App ──────────────────────────────────────────
init();
