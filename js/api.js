import { API_KEY, API_URL } from './config.js';
import { CityNotFoundError } from './errors.js';

async function requestJson(url) {
    const response = await fetch(url);

    if (response.status === 404)
        throw new CityNotFoundError("City");
    if (response.status !== 200)
        throw new Error(`Request failed: ${response.status}`);

    return await response.json();
}

async function getCurrentByCity(city) {
    try {
        return await requestJson(`${API_URL}/weather?q=${city}&appid=${API_KEY}&units=metric`);
    } catch (error) {
        if (error instanceof CityNotFoundError)
            throw new CityNotFoundError(city);
        throw error;
    }
}

async function getCurrentByCoords(lat, lon) {
    return await requestJson(`${API_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
}

async function getForecast(lat, lon) {
    return await requestJson(`${API_URL}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
}

async function getNearby(lat, lon) {
    return await requestJson(`${API_URL}/find?lat=${lat}&lon=${lon}&cnt=10&appid=${API_KEY}&units=metric`);
}

export { getCurrentByCity, getCurrentByCoords, getForecast, getNearby };
