import React from "react";
import Ring from "./Ring";

interface VitaminBadgeProps {
    label: string;
    value: string;
    unit: string;
    target: number;
    color: string;
}

export default function VitaminBadge({
    label,
    value,
    unit,
    target,
    color,
}: VitaminBadgeProps) {
    const numericVal = parseFloat(value) || 0;
    const pct = target ? Math.round((numericVal / target) * 100) : 0;
    return (
        <div className='nt-vbadge'>
            <svg viewBox='-24 -24 48 48' width='52' height='52'>
                <circle
                    cx='0'
                    cy='0'
                    r='19'
                    fill='none'
                    stroke='rgba(201,191,165,0.35)'
                    strokeWidth='4'
                />
                <Ring pct={pct} color={color} radius={19} stroke={4} />
            </svg>
            <div className='nt-vbadge-text'>
                <div className='nt-vbadge-label'>{label}</div>
                <div className='nt-vbadge-value'>
                    {value}
                    <span className='nt-vbadge-unit'>{unit}</span>
                </div>
                <div className='nt-vbadge-pct'>{pct}% DV</div>
            </div>
        </div>
    );
}
