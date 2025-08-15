const OWM_API_KEY = "806b70a28b5b0d6bc04f22a0ebfaea77";
const DADATA_API_KEY = "404f357a23f1a2b63dd51b75603604f8031f069a";

const cityInput = document.getElementById("cityInput");
const cityList = document.getElementById("cityList");
const getWeatherBtn = document.getElementById("getWeatherBtn");
const weatherInfo = document.getElementById("weatherInfo");
const savedCities = document.getElementById("savedCities");
const saveCityBtn = document.getElementById("saveCityBtn");

// --- Автокомплит через DaData ---
cityInput.addEventListener("input", async () => {
  let query = cityInput.value.trim();
  if (query.length < 3) return;
  let res = await fetch("https://suggestions.dadata.ru/suggestions/api/4_1/rs/suggest/address", {
    method: "POST",
    mode: "cors",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: "Token " + DADATA_API_KEY,
    },
    body: JSON.stringify({query: query, count: 5}),
  });
  let data = await res.json();
  cityList.innerHTML = "";
  data.suggestions.forEach((sug) => {
    let option = document.createElement("option");
    option.value = sug.data.city || sug.value;
    cityList.appendChild(option);
  });
});

// --- Получение погоды ---
async function getWeather(city) {
  try {
    let res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${OWM_API_KEY}&units=metric&lang=ru`
    );
    if (!res.ok) throw new Error("Такой город не найден.");
    let data = await res.json();
    weatherInfo.innerHTML = `
      <h2>${data.name}, ${data.sys.country}</h2>
      <p>Температура: ${data.main.temp}°C</p>
      <p>Влажность: ${data.main.humidity}%</p>
      <p>Ветер: ${data.wind.speed} м/с</p>
      <p>${data.weather[0].description}</p>
    `;
    weatherInfo.classList.remove("weather-hide");
    saveCityBtn.removeAttribute("disabled");
  } catch (err) {
    weatherInfo.innerHTML = `<p class="error">${err.message}</p>`;
  }
}

// --- Сохранение в localStorage ---
function loadSavedCities() {
  let cities = JSON.parse(localStorage.getItem("savedCities")) || [];
  savedCities.innerHTML = "";
  cities.forEach((city) => {
    let option = document.createElement("option");
    option.value = city;
    option.textContent = city;
    savedCities.appendChild(option);
  });
}

saveCityBtn.addEventListener("click", () => {
  let city = cityInput.value.trim();
  if (!city) return;
  let cities = JSON.parse(localStorage.getItem("savedCities")) || [];
  if (!cities.includes(city)) {
    cities.push(city);
    localStorage.setItem("savedCities", JSON.stringify(cities));
    loadSavedCities();
  }
});

savedCities.addEventListener("change", () => {
  let city = savedCities.value;
  if (city) getWeather(city);
});

getWeatherBtn.addEventListener("click", () => {
  let city = cityInput.value.trim();
  if (city) getWeather(city);
});

loadSavedCities();
