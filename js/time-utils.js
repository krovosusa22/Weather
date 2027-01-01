class TimeUtils {
    static toLocal(timestamp, timezone) {
        return new Date((timestamp + timezone) * 1000);
    }

    static pad(value) {
        return value < 10 ? "0" + value : "" + value;
    }

    static formatDate(local) {
        return `${TimeUtils.pad(local.getUTCDate())}.${TimeUtils.pad(local.getUTCMonth() + 1)}.${local.getUTCFullYear()}`;
    }

    static formatTime(local) {
        const hours = local.getUTCHours();
        const minutes = local.getUTCMinutes();

        const suffix = hours >= 12 ? "PM" : "AM";
        const hours12 = hours % 12 === 0 ? 12 : hours % 12;

        return `${hours12}:${TimeUtils.pad(minutes)} ${suffix}`;
    }

    static formatHour(local) {
        const hours = local.getUTCHours();

        const suffix = hours >= 12 ? "pm" : "am";
        const hours12 = hours % 12 === 0 ? 12 : hours % 12;

        return `${hours12}${suffix}`;
    }

    static formatDuration(seconds) {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        return `${hours}:${TimeUtils.pad(minutes)} hr`;
    }
}

export { TimeUtils };
