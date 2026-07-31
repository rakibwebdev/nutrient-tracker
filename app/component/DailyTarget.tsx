"use client";
import React, { useState, ChangeEvent } from "react";
import { X, Check, Loader2 } from "lucide-react";
import { NutrientKey, NutrientTotals } from "./NutrientTracker"; // Adjust import path if needed

interface DailyTargetProps {
    targets: NutrientTotals;
    updateAndSaveTargets: (newTargets: NutrientTotals) => Promise<void> | void;
    settingsRows: [NutrientKey, string, string][];
    setShowSettings: (show: boolean) => void;
}

export default function DailyTarget({
    targets,
    updateAndSaveTargets,
    settingsRows,
    setShowSettings,
}: DailyTargetProps) {
    // Buffer changes locally so DB updates only occur when clicking Save
    const [localTargets, setLocalTargets] = useState<NutrientTotals>(targets);
    const [isSaving, setIsSaving] = useState<boolean>(false);

    const handleInputChange = (
        k: NutrientKey,
        e: ChangeEvent<HTMLInputElement>,
    ) => {
        const val = e.target.value;
        const parsed = parseFloat(val);

        setLocalTargets((prev) => ({
            ...prev,
            [k]: isNaN(parsed) ? 0 : parsed,
        }));
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await updateAndSaveTargets(localTargets);
            setShowSettings(false);
        } catch (err) {
            console.error("Failed to save targets:", err);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div
            className='nt-settings-overlay'
            onClick={() => setShowSettings(false)}
        >
            <div
                className='nt-settings-panel'
                onClick={(e) => e.stopPropagation()}
            >
                <div className='nt-settings-title'>
                    Daily Targets
                    <button
                        type='button'
                        className='nt-close'
                        onClick={() => setShowSettings(false)}
                    >
                        <X size={18} />
                    </button>
                </div>

                <div
                    style={{
                        maxHeight: "60vh",
                        overflowY: "auto",
                        paddingRight: "8px",
                    }}
                >
                    {settingsRows.map(([k, label, unit]) => (
                        <div className='nt-settings-row' key={k}>
                            <label htmlFor={`target-${k}`}>
                                {label} ({unit})
                            </label>
                            <input
                                id={`target-${k}`}
                                type='number'
                                step='any'
                                value={localTargets[k] ?? 0}
                                onChange={(e) => handleInputChange(k, e)}
                            />
                        </div>
                    ))}
                </div>

                {/* Save Footer Action */}
                <div
                    style={{
                        marginTop: "16px",
                        paddingTop: "12px",
                        borderTop: "1px solid rgba(0,0,0,0.08)",
                        display: "flex",
                        justifyContent: "flex-end",
                        gap: "8px",
                    }}
                >
                    <button
                        type='button'
                        className='nt-icon-btn'
                        onClick={() => setShowSettings(false)}
                        disabled={isSaving}
                        style={{ padding: "8px 14px" }}
                    >
                        Cancel
                    </button>
                    <button
                        type='button'
                        className='nt-add-btn'
                        onClick={handleSave}
                        disabled={isSaving}
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                            padding: "8px 16px",
                        }}
                    >
                        {isSaving ? (
                            <>
                                <Loader2 size={16} className='animate-spin' />
                                Saving...
                            </>
                        ) : (
                            <>
                                <Check size={16} />
                                Save Targets
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
