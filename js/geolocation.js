function getUserPosition() {
    return new Promise((resolve, reject) => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => resolve(position.coords),
                () => reject(new Error("Cannot get your location!"))
            );
        } else {
            reject(new Error("Geolocation is not supported!"));
        }
    });
}

export { getUserPosition };
