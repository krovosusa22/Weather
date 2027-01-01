class CityNotFoundError extends Error {
    constructor(city) {
        super(`${city} could not be found.`);
        this.city = city;
    }
}

export { CityNotFoundError };
