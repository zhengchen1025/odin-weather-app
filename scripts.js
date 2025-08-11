const input = document.getElementById("cityInput");
const btn = document.getElementById("btn");
const result = document.getElementById("result");
const gif = document.getElementById("weatherGif");

let UNIT_GROUP = "metric"; // 'us' or 'metric'

const unitToggle = document.getElementById("unitToggle");
const unitLabel = document.getElementById("unitLabel");

const API_KEY = "GGHAVZA46TCGHPQGKX5VQ7KE4";

async function fetchWeatherGif(query) {
  const apiKey = "XkiPh8ELcPopa6Rehd9s8g1C9M8W4PDQ";
  const url = `https://api.giphy.com/v1/gifs/translate?api_key=${apiKey}&s=${encodeURIComponent(
    query + " weather"
  )}`;
  try {
    const resp = await fetch(url);
    const data = await resp.json();
    return data.data.images.fixed_height.url;
  } catch {
    return null;
  }
}

async function fetchWeatherTemp(city) {
  const name = (city || "").trim();
  if (!name) {
    result.textContent = "Please enter a city name";
    return;
  }

  const url = `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${encodeURIComponent(
    name
  )}?unitGroup=${UNIT_GROUP}&key=${API_KEY}&contentType=json`;

  result.textContent = "Loading...";
  btn.disabled = true;

  try {
    const resp = await fetch(url, { method: "GET" });
    if (!resp.ok) {
      let txt = "";
      try {
        txt = await resp.text();
      } catch (e) {}
      throw new Error(
        `${resp.status} ${resp.statusText}${txt ? " — " + txt : ""}`
      );
    }

    const data = await resp.json();
    const cc =
      data.currentConditions ??
      (Array.isArray(data.days) && data.days[0]) ??
      null;
    if (!cc || cc.temp === undefined || cc.temp === null) {
      throw new Error("No data");
    }

    const place = data.resolvedAddress || name;
    const temp = Math.round(cc.temp);
    const unit = UNIT_GROUP === "metric" ? "°C" : "°F";
    const condition = cc.conditions || cc.icon || "weather";

    result.textContent = `${place}: ${temp}${unit}`;

    if (gif) {
      gif.style.display = "none";
      gif.src = "";
      const gifUrl = await fetchWeatherGif(condition);
      gif.src = gifUrl || "";
      gif.alt = condition + " gif";
      gif.style.display = "block";
    }
  } catch (err) {
    result.textContent = "请求失败：" + err.message;
    if (gif) gif.src = "";
    console.error(err);
  } finally {
    btn.disabled = false;
  }
}

btn.addEventListener("click", () => fetchWeatherTemp(input.value));
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    fetchWeatherTemp(input.value);
  }
});

unitToggle.addEventListener("change", () => {
  UNIT_GROUP = unitToggle.checked ? "us" : "metric";
  unitLabel.textContent = unitToggle.checked ? "°F" : "°C";
  // Refresh weather if city is entered
  if (input.value.trim()) {
    fetchWeatherTemp(input.value);
  }
});
