import { DayForecast } from './models.js';

function isRestOfDay(item, weather) {
    const isLater = item.timestamp > weather.timestamp;
    const isToday = item.dateText === weather.dateText;
    const isNextMidnight = item.hour === 0 && item.timestamp - weather.timestamp <= 86400;

    return isLater && (isToday || isNextMidnight);
}

function groupByDate(items) {
    const groups = new Map();

    items.forEach(item => {
        if (!groups.has(item.dateText))
            groups.set(item.dateText, []);

        groups.get(item.dateText).push(item);
    });

    return groups;
}

function createDay(items) {
    const midday = items.find(item => item.hour >= 12) || items[0];
    const maxTemp = items.reduce((max, item) => item.temp > max ? item.temp : max, items[0].temp);

    return new DayForecast(midday.localDate, midday, maxTemp, items);
}

function buildDays(weather, items) {
    const groups = groupByDate(items);
    const todayItems = groups.get(weather.dateText) || [];
    groups.delete(weather.dateText);

    const days = Array.from(groups.values()).slice(0, 4).map(dayItems => createDay(dayItems));
    days.unshift(new DayForecast(weather.localDate, weather, weather.temp, todayItems));

    return days;
}

export { isRestOfDay, buildDays };
