const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();

const mongoose = require("mongoose");
const User = require("./models/User");

const createAdmin = async() => {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI is missing in .env");
        }

        if (!process.env.ADMIN_SEED_PASSWORD) {
            throw new Error("ADMIN_SEED_PASSWORD is missing in .env");
        }

        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB connected!");

        const existingAdmin = await User.findOne({
            $or: [
                { universityId: "ADMIN101" },
                { email: "wishaawan2@gmail.com" }
            ]
        });

        if (existingAdmin) {
            console.log("A user with this Admin ID or email already exists.");
            return;
        }

        const admin = new User({
            universityId: "ADMIN101",
            name: "University Admin",
            email: "wishaawan2@gmail.com",
            password: process.env.ADMIN_SEED_PASSWORD,
            role: "admin",
            status: "Active",
            isEmailVerified: true,
            isFirstLogin: false
        });

        await admin.save();

        console.log("Admin account created successfully!");
        console.log("University ID: ADMIN101");
        console.log("Email: wishaawan2@gmail.com");

    } catch (error) {
        console.error("Admin creation error:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();