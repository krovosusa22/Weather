class SearchBar {
    constructor(form, errorElement, onSearch) {
        this.form = form;
        this.input = form.elements.city;
        this.errorElement = errorElement;

        this.form.onsubmit = (event) => {
            event.preventDefault();

            const city = this.input.value.trim();

            if (SearchBar.isValid(city)) {
                this.hideError();
                onSearch(city);
            } else {
                this.showError("Enter a city name (at least 2 letters, without digits).");
            }
        };
    }

    static isValid(city) {
        return city.length >= 2 && !/\d/.test(city);
    }

    setCity(text) {
        this.input.value = text;
        this.hideError();
    }

    showError(message) {
        this.errorElement.textContent = message;
        this.errorElement.hidden = false;
    }

    hideError() {
        this.errorElement.textContent = "";
        this.errorElement.hidden = true;
    }
}

export { SearchBar };
