import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
    email: { type: String, unique: true },
    password: String,

    // Freemium
    isPremium: { type: Boolean, default: false },
    dailyGenerations: { type: Number, default: 0 },
    lastReset: { type: Date, default: new Date() },

    // Ads
    adsEnabled: { type: Boolean, default: true },

    createdAt: { type: Date, default: Date.now }
});

export default mongoose.models.User || mongoose.model("User", UserSchema);
