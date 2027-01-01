import { DEFAULT_CITY } from './js/config.js';
import { getCurrentByCity, getCurrentByCoords, getForecast, getNearby } from './js/api.js';
import { getUserPosition } from './js/geolocation.js';
import { CurrentWeather, ForecastItem, NearbyPlace } from './js/models.js';
import { isRestOfDay, buildDays } from './js/forecast-builder.js';
import { SearchHistory } from './js/search-history.js';
import { CityNotFoundError } from './js/errors.js';
import { Tabs } from './js/tabs.js';
import { SearchBar } from './js/search-bar.js';
import { CurrentWeatherView, HourlyView, NearbyView, ForecastView, RecentView, ErrorView } from './js/views.js';

const content = document.querySelector('#content');
let requestId = 0;

const tabs = new Tabs(
    Array.from(document.querySelectorAll('.tab-btn')),
    Array.from(document.querySelectorAll('.tab-panel')),
    onTabSelect
);
const searchBar = new SearchBar(
    document.forms.searchForm,
    document.querySelector('#search-error'),
    searchCity
);
const currentView = new CurrentWeatherView(document.querySelector('#current-weather'));
const hourlyView = new HourlyView(document.querySelector('#hourly'));
const nearbyView = new NearbyView(document.querySelector('#nearby'));
const forecastView = new ForecastView(
    document.querySelector('#forecast-days'),
    new HourlyView(document.querySelector('#forecast-hourly'))
);
const history = new SearchHistory("weather-recent-cities");
const recentView = new RecentView(document.querySelector('#recent'), searchCity);
const errorView = new ErrorView(
    content,
    document.querySelector('#not-found-title'),
    document.querySelector('#not-found-hint')
);

function onTabSelect(index) {
    if (index === 1)
        forecastView.selectDay(0);
}

function searchCity(city) {
    loadCity(city, true);
}

async function loadForecast(weather, id) {
    try {
        const data = await getForecast(weather.lat, weather.lon);
        const items = data.list.map(item => new ForecastItem(item, data.city.timezone));
        const todayItems = items.filter(item => isRestOfDay(item, weather));

        if (id === requestId) {
            if (todayItems.length > 0)
                hourlyView.render("TODAY", todayItems);
            else
                hourlyView.showMessage("No more forecast for today.");

            forecastView.render(buildDays(weather, items));
        }
    } catch (error) {
        if (id === requestId) {
            hourlyView.showMessage("Could not load the hourly forecast.");
            forecastView.showError("Could not load the 5-day forecast.");
        }
    }
}

async function loadNearby(weather, id) {
    try {
        const data = await getNearby(weather.lat, weather.lon);
        const places = data.list
            .map(item => new NearbyPlace(item))
            .filter(place => place.name !== weather.city)
            .slice(0, 4);

        if (id === requestId) {
            if (places.length > 0)
                nearbyView.render(places);
            else
                nearbyView.showMessage("No nearby places found.");
        }
    } catch (error) {
        if (id === requestId)
            nearbyView.showMessage("Could not load nearby places.");
    }
}

async function showWeather(weather, id) {
    errorView.hide();
    searchBar.setCity(weather.title);
    currentView.render(weather);
    hourlyView.showLoading();
    nearbyView.showLoading();
    forecastView.showLoading();

    await Promise.all([loadForecast(weather, id), loadNearby(weather, id)]);
}

async function requestCity(city) {
    try {
        return await getCurrentByCity(city);
    } catch (error) {
        if (error instanceof CityNotFoundError && city.includes(",")) {
            return await getCurrentByCity(city.split(",")[0].trim());
        }
        throw error;
    }
}

async function loadCity(city, remember) {
    requestId++;
    const id = requestId;
    errorView.hide();
    showLoading();

    try {
        const data = await requestCity(city);
        if (id === requestId) {
            const weather = new CurrentWeather(data);

            if (remember) {
                history.add(weather.title);
                recentView.render(history.cities);
            }

            await showWeather(weather, id);
        }
    } catch (error) {
        if (id === requestId) {
            if (error instanceof CityNotFoundError)
                errorView.show(`${city} could not be found.`, "Please enter a different location.");
            else
                errorView.show("Could not load the weather.", "Please try again later.");
        }
    }
}

function showLoading() {
    currentView.showLoading();
    hourlyView.showLoading();
    nearbyView.showLoading();
    forecastView.showLoading();
}

async function start() {
    const id = requestId;
    showLoading();

    try {
        const coords = await getUserPosition();
        const data = await getCurrentByCoords(coords.latitude, coords.longitude);
        if (id === requestId)
            await showWeather(new CurrentWeather(data), id);
    } catch (error) {
        if (id === requestId)
            await loadCity(DEFAULT_CITY, false);
    }
}

recentView.render(history.cities);
start();
