class View {
    constructor(container) {
        this.container = container;
    }

    showLoading() {
        this.showMessage("Loading...");
    }

    showMessage(message) {
        this.container.innerHTML = `<p class="muted">${message}</p>`;
    }
}

class CurrentWeatherView extends View {
    render(weather) {
        this.container.innerHTML = `
            <div class="card-head">
                <h2 class="card-title">CURRENT WEATHER</h2>
                <span class="card-date">${weather.dateText}</span>
            </div>
            <div class="current">
                <div class="current-icon">
                    <img src="${weather.iconUrl}" alt="${weather.description}">
                    <p>${weather.description}</p>
                </div>
                <div class="current-temp">
                    <p class="temp">${weather.temperatureText}</p>
                    <p class="muted">Real Feel ${weather.feelsLikeText}</p>
                </div>
                <div class="current-sun">
                    <p><span>Sunrise:</span> ${weather.sunriseText}</p>
                    <p><span>Sunset:</span> ${weather.sunsetText}</p>
                    <p><span>Duration:</span> ${weather.durationText}</p>
                </div>
            </div>
        `;
    }
}

class HourlyView extends View {
    createRow(title, items, getValue) {
        const cells = items.map(item => `<td>${getValue(item)}</td>`).join("");
        return `<tr><th>${title}</th>${cells}</tr>`;
    }

    render(label, items) {
        this.container.innerHTML = `
            <h2 class="card-title">HOURLY</h2>
            <div class="table-wrap">
                <table class="hourly-table">
                    ${this.createRow(label, items, item => item.hourText)}
                    ${this.createRow("", items, item => `<img src="${item.iconUrl}" alt="${item.description}">`)}
                    ${this.createRow("Forecast", items, item => item.description)}
                    ${this.createRow("Temp (°C)", items, item => item.temperatureShortText)}
                    ${this.createRow("RealFeel", items, item => item.feelsLikeText)}
                    ${this.createRow("Wind (km/h)", items, item => item.windText)}
                </table>
            </div>
        `;
    }
}

class NearbyView extends View {
    render(places) {
        const list = places.map(place => `
            <div class="place">
                <span class="place-name">${place.name}</span>
                <img src="${place.iconUrl}" alt="${place.description}">
                <span>${place.temperatureText}</span>
            </div>
        `).join("");

        this.container.innerHTML = `
            <h2 class="card-title">NEARBY PLACES</h2>
            <div class="places">${list}</div>
        `;
    }
}

class ForecastView extends View {
    constructor(container, hourlyView) {
        super(container);
        this.hourlyView = hourlyView;
        this.days = [];
        this.cards = [];
    }

    showLoading() {
        this.days = [];
        super.showLoading();
        this.hourlyView.showLoading();
    }

    showError(message) {
        this.days = [];
        this.showMessage(message);
        this.hourlyView.showMessage(message);
    }

    render(days) {
        this.days = days;
        this.container.innerHTML = "";

        this.cards = days.map((day, index) => {
            const card = document.createElement('div');
            const isToday = index === 0;
            const todayTitle = day.weather.icon.includes("n") ? "TONIGHT" : "TODAY";

            card.classList.add('day');
            card.innerHTML = `
                <p class="day-name">${isToday ? todayTitle : day.shortWeekday}</p>
                <p class="day-date">${day.monthDay}</p>
                <img src="${day.weather.iconUrl}" alt="${day.weather.description}">
                <p class="day-temp">${day.temperatureText}</p>
                <p class="muted">${day.weather.description}</p>
            `;
            card.onclick = () => this.selectDay(index);
            this.container.append(card);

            return card;
        });

        this.selectDay(0);
    }

    selectDay(index) {
        if (this.days.length === 0)
            return undefined;

        this.cards.forEach((card, i) => {
            if (i === index)
                card.classList.add('active');
            else
                card.classList.remove('active');
        });

        const day = this.days[index];
        const label = index === 0 ? "TODAY" : day.weekday;

        if (day.items.length > 0)
            this.hourlyView.render(label, day.items);
        else
            this.hourlyView.showMessage("No more forecast for today.");
    }
}

class RecentView {
    constructor(container, onSelect) {
        this.container = container;
        this.onSelect = onSelect;
    }

    render(cities) {
        this.container.innerHTML = "";

        cities.forEach(city => {
            const button = document.createElement('button');
            button.setAttribute('type', 'button');
            button.textContent = city;
            button.onclick = () => this.onSelect(city);
            this.container.append(button);
        });
    }
}

class ErrorView {
    constructor(content, titleElement, hintElement) {
        this.content = content;
        this.titleElement = titleElement;
        this.hintElement = hintElement;
    }

    show(title, hint) {
        this.titleElement.textContent = title;
        this.hintElement.textContent = hint;
        this.content.classList.add('error');
    }

    hide() {
        this.content.classList.remove('error');
    }
}

export { CurrentWeatherView, HourlyView, NearbyView, ForecastView, RecentView, ErrorView };
