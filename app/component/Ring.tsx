import React from "react";

interface RingProps {
    pct: number;
    color: string;
    radius: number;
    stroke: number;
}

export default function Ring({ pct, color, radius, stroke }: RingProps) {
    const r = radius;
    const c = 2 * Math.PI * r;
    const clamped = Math.max(0, Math.min(100, pct));
    return (
        <circle
            cx='0'
            cy='0'
            r={r}
            fill='none'
            stroke={color}
            strokeWidth={stroke}
            strokeDasharray={`${c} ${c}`}
            strokeDashoffset={c - (clamped / 100) * c}
            strokeLinecap='round'
            transform='rotate(-90)'
            style={{ transition: "stroke-dashoffset 0.6s ease" }}
        />
    );
}
