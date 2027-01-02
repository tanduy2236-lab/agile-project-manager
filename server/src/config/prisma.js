
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient({
    log: [
        { emit: "event", level: "query" },
        "warn",
        "error",
    ],
});

if (process.env.NODE_ENV !== "production") {
    prisma.$on("query", (e) => {
        console.log("\n========== PRISMA QUERY ==========");
        console.log("SQL:", e.query);
        console.log("Duration:", e.duration, "ms");
        console.log("==================================\n");
    });
}

export default prisma;