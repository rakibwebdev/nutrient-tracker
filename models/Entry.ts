import mongoose, { Schema, model, models } from "mongoose";

const EntrySchema = new Schema(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        dateKey: { type: String, required: true, index: true },
        raw: { type: String, required: true },
        foodName: { type: String, required: true },
        grams: { type: Number, default: 0 },
        cal: { type: Number, default: 0 },
        pro: { type: Number, default: 0 },
        fib: { type: Number, default: 0 },
        sug: { type: Number, default: 0 },
        a: { type: Number, default: 0 },
        c: { type: Number, default: 0 },
        d: { type: Number, default: 0 },
        e: { type: Number, default: 0 },
        k: { type: Number, default: 0 },
        b1: { type: Number, default: 0 },
        b2: { type: Number, default: 0 },
        b3: { type: Number, default: 0 },
        b6: { type: Number, default: 0 },
        b9: { type: Number, default: 0 },
        b12: { type: Number, default: 0 },
        fe: { type: Number, default: 0 },
        ca: { type: Number, default: 0 },
        mg: { type: Number, default: 0 },
        k_min: { type: Number, default: 0 },
        na: { type: Number, default: 0 },
        zn: { type: Number, default: 0 },
    },
    { timestamps: true },
);

export default models.Entry || model("Entry", EntrySchema);
