export const normalizeUploadedFileName = (fileName) => {
    if (typeof fileName !== "string") {
        return "";
    }

    let normalized = fileName
        .replace(/[\u0000-\u001F\u007F]/g, "")
        .replace(/[\\/]+/g, "-")
        .trim();

    if (!normalized) {
        return "file";
    }

    if (normalized.includes("Ã") || normalized.includes("Â")) {
        try {
            const repaired = Buffer.from(normalized, "latin1").toString("utf8");

            if (repaired && !repaired.includes("\uFFFD")) {
                normalized = repaired;
            }
        } catch {
            // Keep the original name if it cannot be decoded as UTF-8.
        }
    }

    return normalized.normalize("NFC");
};

export const normalizeUtf8Text = (text) => {
    if (typeof text !== "string") {
        return text;
    }

    let normalized = text
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
        .trim()
        .normalize("NFC");

    const mojibakePattern =
        /(?:Ã.|Â.|â.|Ä.|ð|á»|áº|Ã|Â|â)/u;

    if (!normalized || !mojibakePattern.test(normalized)) {
        return normalized;
    }

    try {
        for (let attempt = 0; attempt < 2; attempt += 1) {
            const repaired = Buffer
                .from(normalized, "latin1")
                .toString("utf8");

            if (
                !repaired ||
                repaired.includes("\uFFFD") ||
                repaired === normalized
            ) {
                break;
            }

            normalized = repaired.normalize("NFC");
        }
    } catch {
        // Keep the original text if it cannot be repaired.
    }

    return normalized;
};
