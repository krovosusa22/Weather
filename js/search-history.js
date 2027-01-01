class SearchHistory {
    #cities;

    constructor(key) {
        this.key = key;
        this.#cities = new Set(SearchHistory.load(key));
    }

    static load(key) {
        try {
            const cities = JSON.parse(localStorage.getItem(key));

            if (Array.isArray(cities))
                return cities.filter(city => typeof city === "string");
        } catch (error) {
            console.error(error.message);
        }

        return [];
    }

    get cities() {
        return Array.from(this.#cities);
    }

    add(city) {
        this.#cities.delete(city);
        this.#cities.add(city);

        if (this.#cities.size > 5)
            this.#cities.delete(this.cities[0]);

        try {
            localStorage.setItem(this.key, JSON.stringify(this.cities));
        } catch (error) {
            console.error(error.message);
        }
    }
}

export { SearchHistory };
