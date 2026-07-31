import mongoose, { Schema, model, models } from "mongoose";

const TargetSchema = new Schema(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true,
        },
        cal: { type: Number, default: 2000 },
        pro: { type: Number, default: 50 },
        fib: { type: Number, default: 28 },
        a: { type: Number, default: 900 },
        c: { type: Number, default: 90 },
        d: { type: Number, default: 20 },
        e: { type: Number, default: 15 },
        k: { type: Number, default: 120 },
        b1: { type: Number, default: 1.2 },
        b2: { type: Number, default: 1.3 },
        b3: { type: Number, default: 16 },
        b6: { type: Number, default: 1.7 },
        b9: { type: Number, default: 400 },
        b12: { type: Number, default: 2.4 },
        fe: { type: Number, default: 18 },
        ca: { type: Number, default: 1000 },
        mg: { type: Number, default: 420 },
        k_min: { type: Number, default: 3400 },
        na: { type: Number, default: 2300 },
        zn: { type: Number, default: 11 },
    },
    { timestamps: true },
);

export default models.Target || model("Target", TargetSchema);
