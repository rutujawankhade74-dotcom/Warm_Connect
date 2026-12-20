
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

async function resetNgoPassword() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const email = "ngo@example.com";
        const newPassword = "Ngo@12345";

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        const result = await User.updateOne(
            { email, role: "ngo" },
            { $set: { password: hashedPassword } }
        );

        if (result.matchedCount === 0) {
            console.log("NGO account not found.");
        } else {
            console.log("NGO password reset successfully!");
        }

    } catch (error) {
        console.error("Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
}

resetNgoPassword();
