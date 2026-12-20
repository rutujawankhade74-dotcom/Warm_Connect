
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const donationRoutes = require("./routes/donationRoutes");
const userRoutes = require("./routes/userRoutes");

const { protect, authorizeRoles } = require("./middleware/authMiddleware");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Home route
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Welcome to WarmConnect Backend!",
        status: "Server is running"
    });
});

// Test API
app.get("/api/test", (req, res) => {
    res.json({
        success: true,
        message: "WarmConnect API is working!"
    });
});

// Existing API routes
app.use("/api/auth", authRoutes);
app.use("/api/donations", donationRoutes);
app.use("/api/users", userRoutes);

// Protected API
app.get("/api/protected", protect, (req, res) => {
    res.json({
        success: true,
        message: "You are successfully authenticated!",
        user: req.user
    });
});

// Donor Dashboard API
app.get(
    "/api/donor/dashboard",
    protect,
    authorizeRoles("donor"),
    (req, res) => {
        res.json({
            success: true,
            message: "Welcome to Donor Dashboard!"
        });
    }
);

// NGO Dashboard API
app.get(
    "/api/ngo/dashboard",
    protect,
    authorizeRoles("ngo"),
    (req, res) => {
        res.json({
            success: true,
            message: "Welcome to NGO Dashboard!"
        });
    }
);

// Admin Dashboard API
app.get(
    "/api/admin/dashboard",
    protect,
    authorizeRoles("admin"),
    (req, res) => {
        res.json({
            success: true,
            message: "Welcome to Admin Dashboard!"
        });
    }
);

// Export Express app for AWS Lambda
module.exports = app;

// Start server only during local development
if (require.main === module) {
    const startServer = async () => {
        try {
            await connectDB();

            const PORT = process.env.PORT || 5000;

            app.listen(PORT, () => {
                console.log(`WarmConnect server running on port ${PORT}`);
            });

        } catch (error) {
            console.error("Server startup failed:", error.message);
            process.exit(1);
        }
    };

    startServer();
}
