
export const formatDateDDMMYYYY = (value) => {
    if (!value) return "";

    const stringValue = String(value);

    // ISO date: giữ nguyên ngày được lưu trong chuỗi
    const isoDateMatch = stringValue.match(
        /^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/
    );

    if (isoDateMatch) {
        const [, year, month, day] = isoDateMatch;
        return `${day}/${month}/${year}`;
    }

    // Legacy JavaScript Date string
    const legacyDateMatch = stringValue.match(
        /^[A-Za-z]{3}\s+([A-Za-z]{3})\s+(\d{1,2})\s+(\d{4})/
    );

    if (legacyDateMatch) {
        const [, monthName, day, year] = legacyDateMatch;

        const months = {
            Jan: "01",
            Feb: "02",
            Mar: "03",
            Apr: "04",
            May: "05",
            Jun: "06",
            Jul: "07",
            Aug: "08",
            Sep: "09",
            Oct: "10",
            Nov: "11",
            Dec: "12",
        };

        const month = months[monthName];

        if (month) {
            return `${String(day).padStart(2, "0")}/${month}/${year}`;
        }
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return stringValue;

    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();

    return `${day}/${month}/${year}`;
};
