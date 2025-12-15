import mongoose from "mongoose";

const TemplateSchema = new mongoose.Schema({
    name: String,
    type: { type: String, enum: ["resume", "cover_letter"] },
    premium: { type: Boolean, default: false },
    template: String, // mustache template string
    htmlTemplate: String, // optional HTML for PDF export
    createdAt: { type: Date, default: Date.now }
});

export default mongoose.models.Template || mongoose.model("Template", TemplateSchema);
