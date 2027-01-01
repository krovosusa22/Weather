import { ICON_URL } from './config.js';
import { TimeUtils } from './time-utils.js';

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WIND_DIRECTIONS = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];

class Weather {
    constructor(data) {
        const description = data.weather[0].description;

        this.temp = data.main.temp;
        this.feelsLike = data.main.feels_like;
        this.icon = data.weather[0].icon;
        this.description = description[0].toUpperCase() + description.slice(1);
    }

    get iconUrl() {
        return `${ICON_URL}/${this.icon}@2x.png`;
    }

    get temperatureText() {
        return `${Math.round(this.temp)}°C`;
    }

    get feelsLikeText() {
        return `${Math.round(this.feelsLike)}°`;
    }
}

class CurrentWeather extends Weather {
    constructor(data) {
        super(data);
        this.city = data.name;
        this.country = data.sys.country;
        this.lat = data.coord.lat;
        this.lon = data.coord.lon;
        this.timezone = data.timezone;
        this.timestamp = data.dt;
        this.sunrise = data.sys.sunrise;
        this.sunset = data.sys.sunset;
    }

    get title() {
        return `${this.city}, ${this.country}`;
    }

    get localDate() {
        return TimeUtils.toLocal(this.timestamp, this.timezone);
    }

    get dateText() {
        return TimeUtils.formatDate(this.localDate);
    }

    get sunriseText() {
        return TimeUtils.formatTime(TimeUtils.toLocal(this.sunrise, this.timezone));
    }

    get sunsetText() {
        return TimeUtils.formatTime(TimeUtils.toLocal(this.sunset, this.timezone));
    }

    get durationText() {
        return TimeUtils.formatDuration(this.sunset - this.sunrise);
    }
}

class ForecastItem extends Weather {
    constructor(data, timezone) {
        super(data);
        this.timezone = timezone;
        this.timestamp = data.dt;
        this.windSpeed = data.wind.speed;
        this.windDegrees = data.wind.deg;
    }

    get localDate() {
        return TimeUtils.toLocal(this.timestamp, this.timezone);
    }

    get dateText() {
        return TimeUtils.formatDate(this.localDate);
    }

    get hour() {
        return this.localDate.getUTCHours();
    }

    get hourText() {
        return TimeUtils.formatHour(this.localDate);
    }

    get temperatureShortText() {
        return `${Math.round(this.temp)}°`;
    }

    get windText() {
        const index = Math.round(this.windDegrees / 22.5) % 16;
        return `${Math.round(this.windSpeed * 3.6)} ${WIND_DIRECTIONS[index]}`;
    }
}

class NearbyPlace extends Weather {
    constructor(data) {
        super(data);
        this.name = data.name;
    }
}

class DayForecast {
    constructor(localDate, weather, temp, items) {
        this.localDate = localDate;
        this.weather = weather;
        this.temp = temp;
        this.items = items;
    }

    get weekday() {
        return WEEKDAYS[this.localDate.getUTCDay()].toUpperCase();
    }

    get shortWeekday() {
        return this.weekday.slice(0, 3);
    }

    get monthDay() {
        const month = MONTHS[this.localDate.getUTCMonth()].toUpperCase();
        return `${month} ${TimeUtils.pad(this.localDate.getUTCDate())}`;
    }

    get temperatureText() {
        return `${Math.round(this.temp)}°C`;
    }
}

export { CurrentWeather, ForecastItem, NearbyPlace, DayForecast };
