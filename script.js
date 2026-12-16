// ========================================
// WEATHER DASHBOARD - JAVASCRIPT
// ========================================

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const currentTemp = document.getElementById("currentTemp");
const windSpeed = document.getElementById("windSpeed");
const weatherDescription = document.getElementById("weatherDescription");
const currentDate = document.getElementById("currentDate");

const forecastContainer = document.getElementById("forecastContainer");
const recentCities = document.getElementById("recentCities");

const STORAGE_KEY = "weatherRecentCities";

// ========================================
// WEATHER CODE DESCRIPTIONS
// ========================================

function getWeatherInfo(code) {

    const weatherCodes = {
        0: ["Clear Sky", "☀️"],
        1: ["Mainly Clear", "🌤️"],
        2: ["Partly Cloudy", "⛅"],
        3: ["Overcast", "☁️"],
        45: ["Foggy", "🌫️"],
        48: ["Rime Fog", "🌫️"],
        51: ["Light Drizzle", "🌦️"],
        53: ["Moderate Drizzle", "🌦️"],
        55: ["Dense Drizzle", "🌧️"],
        56: ["Freezing Drizzle", "🌧️"],
        57: ["Heavy Freezing Drizzle", "🌧️"],
        61: ["Light Rain", "🌧️"],
        63: ["Moderate Rain", "🌧️"],
        65: ["Heavy Rain", "🌧️"],
        66: ["Freezing Rain", "🌧️"],
        67: ["Heavy Freezing Rain", "🌧️"],
        71: ["Light Snow", "🌨️"],
        73: ["Moderate Snow", "🌨️"],
        75: ["Heavy Snow", "❄️"],
        77: ["Snow Grains", "❄️"],
        80: ["Rain Showers", "🌦️"],
        81: ["Moderate Showers", "🌧️"],
        82: ["Heavy Showers", "⛈️"],
        85: ["Snow Showers", "🌨️"],
        86: ["Heavy Snow Showers", "❄️"],
        95: ["Thunderstorm", "⛈️"],
        96: ["Thunderstorm with Hail", "⛈️"],
        99: ["Heavy Thunderstorm", "⛈️"]
    };

    return weatherCodes[code] || ["Unknown Weather", "🌤️"];
}

// ========================================
// SEARCH CITY
// ========================================

async function searchWeather(city) {

    city = city.trim();

    if (!city) {
        message.textContent = "Please enter a city name!";
        return;
    }

    searchBtn.disabled = true;
    searchBtn.textContent = "Searching...";
    message.style.color = "#2563eb";
    message.textContent = "Fetching weather information...";

    try {

        // STEP 1: GET CITY COORDINATES

        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("api");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("city");
        }

        const location = geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;

        const fullCityName = location.name;
        const country = location.country || "";

        // STEP 2: FETCH WEATHER DATA

        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("api");
        }

        const weatherData = await weatherResponse.json();

        if (!weatherData.current || !weatherData.daily) {
            throw new Error("api");
        }

        // STEP 3: DISPLAY WEATHER

        displayCurrentWeather(
            fullCityName,
            country,
            weatherData
        );

        // STEP 4: DISPLAY FORECAST

        displayForecast(weatherData);

        // STEP 5: SAVE RECENT SEARCH

        saveRecentCity(fullCityName);

        message.style.color = "#15803d";
        message.textContent = "Weather updated successfully!";

    } catch (error) {

        console.error("Weather Error:", error);

        if (error.message === "city") {

            message.style.color = "#dc2626";
            message.textContent =
                "City not found. Please check the spelling and try again.";

        } else if (
            error instanceof TypeError ||
            error.message === "api"
        ) {

            message.style.color = "#dc2626";
            message.textContent =
                "Unable to fetch weather. Please check your internet connection and try again.";

        } else {

            message.style.color = "#dc2626";
            message.textContent =
                "Something went wrong. Please try again.";

        }

    } finally {

        searchBtn.disabled = false;
        searchBtn.textContent = "Search";

    }
}

// ========================================
// DISPLAY CURRENT WEATHER
// ========================================

function displayCurrentWeather(city, country, data) {

    const current = data.current;

    const weather = getWeatherInfo(current.weather_code);

    cityName.textContent = `${city}, ${country}`;

    temperature.textContent =
        `${Math.round(current.temperature_2m)}°C`;

    currentTemp.textContent =
        `${current.temperature_2m} °C`;

    windSpeed.textContent =
        `${current.wind_speed_10m} km/h`;

    weatherDescription.textContent =
        `${weather[1]} ${weather[0]}`;

    currentDate.textContent =
        new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

}

// ========================================
// DISPLAY 5-DAY FORECAST
// ========================================

function displayForecast(data) {

    forecastContainer.innerHTML = "";

    const daily = data.daily;

    for (let i = 0; i < 5; i++) {

        const date = new Date(
            daily.time[i] + "T12:00:00"
        );

        const day = date.toLocaleDateString("en-IN", {
            weekday: "short"
        });

        const weather = getWeatherInfo(
            daily.weather_code[i]
        );

        const maxTemp = Math.round(
            daily.temperature_2m_max[i]
        );

        const minTemp = Math.round(
            daily.temperature_2m_min[i]
        );

        const card = document.createElement("div");

        card.className = "forecast-card";

        const heading = document.createElement("h3");
        heading.textContent = day;

        const icon = document.createElement("div");
        icon.className = "weather-icon";
        icon.textContent = weather[1];

        const description = document.createElement("p");
        description.textContent = weather[0];

        const max = document.createElement("p");
        max.textContent = `Max: ${maxTemp}°C`;

        const min = document.createElement("p");
        min.textContent = `Min: ${minTemp}°C`;

        card.append(
            heading,
            icon,
            description,
            max,
            min
        );

        forecastContainer.appendChild(card);
    }
}

// ========================================
// SAVE RECENT SEARCHES
// ========================================

function saveRecentCity(city) {

    let cities = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
    );

    cities = cities.filter(
        item => item.toLowerCase() !== city.toLowerCase()
    );

    cities.unshift(city);

    cities = cities.slice(0, 5);

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(cities)
    );

    displayRecentCities();
}

// ========================================
// DISPLAY RECENT SEARCH BUTTONS
// ========================================

function displayRecentCities() {

    recentCities.innerHTML = "";

    const cities = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
    );

    cities.forEach(city => {

        const button = document.createElement("button");

        button.className = "recent-btn";
        button.textContent = city;

        button.addEventListener("click", () => {

            cityInput.value = city;

            searchWeather(city);

        });

        recentCities.appendChild(button);

    });
}

// ========================================
// SEARCH BUTTON EVENT
// ========================================

searchBtn.addEventListener("click", () => {

    searchWeather(cityInput.value);

});

// ========================================
// ENTER KEY EVENT
// ========================================

cityInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {

        searchWeather(cityInput.value);

    }

});

// ========================================
// LOAD RECENT SEARCHES ON PAGE START
// ========================================

displayRecentCities();