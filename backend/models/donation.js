
const mongoose = require("mongoose");

const donationSchema = new mongoose.Schema(
    {
        donor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        itemName: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            trim: true
        },

        category: {
            type: String,
            enum: [
                "Clothes",
                "Blankets",
                "Food",
                "Books",
                "Other"
            ],
            required: true
        },

        quantity: {
            type: Number,
            required: true,
            min: 1
        },

        pickupAddress: {
            type: String,
            required: true
        },

        status: {
            type: String,
            enum: [
                "Pending",
                "Accepted",
                "Picked Up",
                "Delivered",
                "Rejected"
            ],
            default: "Pending"
        },
        statusHistory: [
    {
        status: {
            type: String,
            enum: ["Pending", "Accepted", "Picked Up", "Delivered", "Rejected"]
        },
        updatedAt: {
            type: Date,
            default: Date.now
        }
    }
],
        
    },
    
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Donation", donationSchema);
