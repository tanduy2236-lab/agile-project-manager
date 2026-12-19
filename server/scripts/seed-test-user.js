
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import { PrismaClient } from "@prisma/client";

dotenv.config({ path: ".env.test", override: false });

const prisma = new PrismaClient();

const seedTestUser = async () => {
    const { TEST_EMAIL, TEST_PASSWORD } = process.env;

    if (!TEST_EMAIL || !TEST_PASSWORD) {
        throw new Error("Missing TEST_EMAIL or TEST_PASSWORD");
    }

    const passwordHash = await bcrypt.hash(TEST_PASSWORD, 10);

    const user = await prisma.user.upsert({
        where: { email: TEST_EMAIL },
        update: {
            name: "Playwright Tester",
            passwordHash,
        },
        create: {
            name: "Playwright Tester",
            email: TEST_EMAIL,
            passwordHash,
        },
    });

    console.log(`Test user ready: ${user.email}`);
};

seedTestUser()
    .catch((error) => {
        console.error("Failed to seed test user:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
