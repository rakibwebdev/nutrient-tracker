"use client";
import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
    Plus,
    Trash2,
    Settings,
    ChevronLeft,
    ChevronRight,
    X,
    AlertTriangle,
    Sprout,
    Sparkles,
    Loader2,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/* CONFIGURATION & HELPER UTILITIES                                  */
/* ------------------------------------------------------------------ */

const NUTRIENT_KEYS = ["cal", "pro", "fib", "a", "c", "d", "b12", "fe", "ca"];

const EMPTY_TOTALS = () => ({
    cal: 0,
    pro: 0,
    fib: 0,
    a: 0,
    c: 0,
    d: 0,
    b12: 0,
    fe: 0,
    ca: 0,
});

const DEFAULT_TARGETS = {
    cal: 2000,
    pro: 50,
    fib: 28,
    a: 900,
    c: 90,
    d: 20,
    b12: 2.4,
    fe: 18,
    ca: 1000,
};

function addTotals(a, b) {
    const out = EMPTY_TOTALS();
    for (const k of NUTRIENT_KEYS)
        out[k] = Math.round(((a[k] || 0) + (b[k] || 0)) * 10) / 10;
    return out;
}

function toDateKey(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
}

function formatDateLabel(d, todayKey) {
    const key = toDateKey(d);
    if (key === todayKey) return "Today";
    const y = new Date(todayKey);
    y.setDate(y.getDate() - 1);
    if (key === toDateKey(y)) return "Yesterday";
    return d.toLocaleDateString(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric",
    });
}

/* ------------------------------------------------------------------ */
/* UI Subcomponents                                                   */
/* ------------------------------------------------------------------ */
function Ring({ pct, color, radius, stroke }) {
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

function VitaminBadge({ label, value, unit, target, color }) {
    const pct = target ? Math.round((value / target) * 100) : 0;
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

/* ------------------------------------------------------------------ */
/* Main App Component                                                 */
/* ------------------------------------------------------------------ */
export default function NutrientTracker() {
    const todayKey = toDateKey(new Date());
    const [currentDate, setCurrentDate] = useState(new Date());
    const [entries, setEntries] = useState([]);
    const [targets, setTargets] = useState(DEFAULT_TARGETS);
    const [input, setInput] = useState("");
    const [parsing, setParsing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [parseError, setParseError] = useState(null);
    const [showSettings, setShowSettings] = useState(false);
    const [storageError, setStorageError] = useState(false);

    const dateKey = toDateKey(currentDate);

    // Persistence Handlers
    const persistEntries = useCallback(async (next, key) => {
        setEntries(next);
        try {
            if (window.storage) {
                const ok = await window.storage.set(
                    `entries:${key}`,
                    JSON.stringify(next),
                );
                if (!ok) setStorageError(true);
            } else {
                localStorage.setItem(`entries:${key}`, JSON.stringify(next));
            }
        } catch {
            setStorageError(true);
        }
    }, []);

    const persistTargets = useCallback(async (next) => {
        setTargets(next);
        try {
            if (window.storage) {
                await window.storage.set("targets", JSON.stringify(next));
            } else {
                localStorage.setItem("targets", JSON.stringify(next));
            }
        } catch {
            setStorageError(true);
        }
    }, []);

    // Load Targets on mount
    useEffect(() => {
        (async () => {
            try {
                if (window.storage) {
                    const res = await window.storage.get("targets", false);
                    if (res?.value)
                        setTargets({
                            ...DEFAULT_TARGETS,
                            ...JSON.parse(res.value),
                        });
                } else {
                    const local = localStorage.getItem("targets");
                    if (local)
                        setTargets({
                            ...DEFAULT_TARGETS,
                            ...JSON.parse(local),
                        });
                }
            } catch {
                // Default targets retained
            }
        })();
    }, []);

    // Load Entries on date change
    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        (async () => {
            try {
                if (window.storage) {
                    const res = await window.storage.get(
                        `entries:${dateKey}`,
                        false,
                    );
                    if (!cancelled)
                        setEntries(res?.value ? JSON.parse(res.value) : []);
                } else {
                    const local = localStorage.getItem(`entries:${dateKey}`);
                    if (!cancelled) setEntries(local ? JSON.parse(local) : []);
                }
            } catch {
                if (!cancelled) setEntries([]);
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [dateKey]);

    // Handle Gemini API Food Analysis Request
    async function handleSubmit(e) {
        if (e) e.preventDefault();
        if (!input.trim() || parsing) return;

        setParsing(true);
        setParseError(null);

        // Instruct Gemini to produce standard JSON output
        const formattedPrompt = `Analyze the nutritional content of the following meal: "${input}".
Respond strictly with a JSON object containing:
- foodName (string, concise descriptive name)
- grams (number, estimated total weight in grams)
- cal (number, calories)
- pro (number, protein in grams)
- fib (number, dietary fiber in grams)
- a (number, Vitamin A in mcg)
- c (number, Vitamin C in mg)
- d (number, Vitamin D in mcg)
- b12 (number, Vitamin B12 in mcg)
- fe (number, Iron in mg)
- ca (number, Calcium in mg)
Return ONLY the raw valid JSON object without markdown formatting or code blocks.`;

        try {
            const res = await fetch("/api/gemini", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ prompt: formattedPrompt }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(
                    data.error || "Failed to parse nutritional data.",
                );
            }

            // Clean code block ticks if present in model output
            const jsonText = data.text.replace(/```json|```/g, "").trim();
            const parsedData = JSON.parse(jsonText);

            const newEntry = {
                id: Date.now().toString(),
                raw: input,
                foodName: parsedData.foodName || input,
                grams: Number(parsedData.grams) || 100,
                cal: Number(parsedData.cal) || 0,
                pro: Number(parsedData.pro) || 0,
                fib: Number(parsedData.fib) || 0,
                a: Number(parsedData.a) || 0,
                c: Number(parsedData.c) || 0,
                d: Number(parsedData.d) || 0,
                b12: Number(parsedData.b12) || 0,
                fe: Number(parsedData.fe) || 0,
                ca: Number(parsedData.ca) || 0,
            };

            const updatedEntries = [...entries, newEntry];
            persistEntries(updatedEntries, dateKey);
            setInput("");
        } catch (err) {
            setParseError(
                err.message || "An error occurred while analyzing the item.",
            );
        } finally {
            setParsing(false);
        }
    }

    const handleDelete = (id) => {
        persistEntries(
            entries.filter((e) => e.id !== id),
            dateKey,
        );
    };

    const totals = useMemo(
        () => entries.reduce((acc, e) => addTotals(acc, e), EMPTY_TOTALS()),
        [entries],
    );

    const shiftDate = (days) => {
        const d = new Date(currentDate);
        d.setDate(d.getDate() + days);
        setCurrentDate(d);
    };

    const pct = (key) =>
        targets[key]
            ? Math.min(100, Math.round((totals[key] / targets[key]) * 100))
            : 0;

    return (
        <div className='nt-root'>
            <div className='nt-wrap'>
                {/* Header */}
                <div className='nt-header'>
                    <div>
                        <div className='nt-brand'>
                            <Sprout size={22} color='#D9A628' /> Ration AI
                        </div>
                        <div className='nt-brand-sub'>
                            Gemini-powered calorie · macro · micronutrient log
                        </div>
                    </div>
                    <button
                        className='nt-icon-btn'
                        onClick={() => setShowSettings(true)}
                        aria-label='Settings'
                    >
                        <Settings size={18} />
                    </button>
                </div>

                {/* Date Bar */}
                <div className='nt-datebar'>
                    <button
                        onClick={() => shiftDate(-1)}
                        aria-label='Previous day'
                    >
                        <ChevronLeft size={18} />
                    </button>
                    <div className='nt-datebar-label'>
                        {formatDateLabel(currentDate, todayKey)}
                    </div>
                    <button onClick={() => shiftDate(1)} aria-label='Next day'>
                        <ChevronRight size={18} />
                    </button>
                </div>

                {/* Hero Macro Dashboard */}
                <div className='nt-hero'>
                    <div className='nt-rings'>
                        <svg viewBox='-84 -84 168 168' width='168' height='168'>
                            <circle
                                cx='0'
                                cy='0'
                                r='76'
                                fill='none'
                                stroke='rgba(43,43,34,0.08)'
                                strokeWidth='12'
                            />
                            <Ring
                                pct={pct("cal")}
                                color='var(--calorie, #e05638)'
                                radius={76}
                                stroke={12}
                            />
                            <circle
                                cx='0'
                                cy='0'
                                r='58'
                                fill='none'
                                stroke='rgba(43,43,34,0.08)'
                                strokeWidth='12'
                            />
                            <Ring
                                pct={pct("pro")}
                                color='var(--protein, #2a9d8f)'
                                radius={58}
                                stroke={12}
                            />
                            <circle
                                cx='0'
                                cy='0'
                                r='40'
                                fill='none'
                                stroke='rgba(43,43,34,0.08)'
                                strokeWidth='12'
                            />
                            <Ring
                                pct={pct("fib")}
                                color='var(--fiber, #e9c46a)'
                                radius={40}
                                stroke={12}
                            />
                        </svg>
                        <div className='nt-rings-center'>
                            <div className='nt-rings-cal'>
                                {Math.round(totals.cal)}
                            </div>
                            <div className='nt-rings-cal-label'>
                                of {targets.cal} kcal
                            </div>
                        </div>
                    </div>
                    <div className='nt-legend'>
                        <div className='nt-legend-row'>
                            <span
                                className='nt-legend-dot'
                                style={{
                                    background: "var(--calorie, #e05638)",
                                }}
                            />
                            <span className='nt-legend-num'>
                                {Math.round(totals.cal)} kcal
                            </span>
                            <span className='nt-legend-sub'>
                                / {targets.cal}
                            </span>
                        </div>
                        <div className='nt-legend-row'>
                            <span
                                className='nt-legend-dot'
                                style={{
                                    background: "var(--protein, #2a9d8f)",
                                }}
                            />
                            <span className='nt-legend-num'>
                                {totals.pro.toFixed(1)} g
                            </span>
                            <span className='nt-legend-sub'>
                                protein / {targets.pro}
                            </span>
                        </div>
                        <div className='nt-legend-row'>
                            <span
                                className='nt-legend-dot'
                                style={{ background: "var(--fiber, #e9c46a)" }}
                            />
                            <span className='nt-legend-num'>
                                {totals.fib.toFixed(1)} g
                            </span>
                            <span className='nt-legend-sub'>
                                fiber / {targets.fib}
                            </span>
                        </div>
                    </div>
                </div>

                {/* AI Input Row */}
                <form onSubmit={handleSubmit} className='nt-input-row'>
                    <input
                        className='nt-input'
                        placeholder='Ask Gemini: e.g. "3 eggs", "1 bowl of oatmeal", "150g steak"'
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        disabled={parsing}
                    />
                    <button
                        type='submit'
                        className='nt-add-btn'
                        disabled={!input.trim() || parsing}
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                        }}
                    >
                        {parsing ? (
                            <>
                                <Loader2 size={16} className='animate-spin' />{" "}
                                Analyzing...
                            </>
                        ) : (
                            <>
                                <Sparkles size={16} /> Analyze
                            </>
                        )}
                    </button>
                </form>

                {parseError && (
                    <div className='nt-preview' style={{ color: "#D9846A" }}>
                        <AlertTriangle
                            size={14}
                            style={{ display: "inline", marginRight: "4px" }}
                        />
                        {parseError}
                    </div>
                )}

                {/* Micronutrients Section */}
                <div className='nt-section-title'>Vitamins &amp; Minerals</div>
                <div className='nt-vbadges'>
                    <VitaminBadge
                        label='Vit A'
                        value={totals.a.toFixed(0)}
                        unit='mcg'
                        target={targets.a}
                        color='var(--vitamin, #9b5de5)'
                    />
                    <VitaminBadge
                        label='Vit C'
                        value={totals.c.toFixed(0)}
                        unit='mg'
                        target={targets.c}
                        color='var(--vitamin, #9b5de5)'
                    />
                    <VitaminBadge
                        label='Vit D'
                        value={totals.d.toFixed(1)}
                        unit='mcg'
                        target={targets.d}
                        color='var(--vitamin, #9b5de5)'
                    />
                    <VitaminBadge
                        label='B12'
                        value={totals.b12.toFixed(1)}
                        unit='mcg'
                        target={targets.b12}
                        color='var(--vitamin, #9b5de5)'
                    />
                    <VitaminBadge
                        label='Iron'
                        value={totals.fe.toFixed(1)}
                        unit='mg'
                        target={targets.fe}
                        color='var(--protein, #2a9d8f)'
                    />
                    <VitaminBadge
                        label='Calcium'
                        value={totals.ca.toFixed(0)}
                        unit='mg'
                        target={targets.ca}
                        color='var(--fiber, #e9c46a)'
                    />
                </div>

                {/* Daily Log List */}
                <div className='nt-section-title'>Today's Log</div>
                <div className='nt-log'>
                    {loading && <div className='nt-empty'>loading…</div>}
                    {!loading && entries.length === 0 && (
                        <div className='nt-empty'>
                            Nothing logged yet. Describe any meal above (e.g.
                            "grilled salmon with rice").
                        </div>
                    )}
                    {!loading &&
                        entries
                            .slice()
                            .reverse()
                            .map((e) => (
                                <div className='nt-stub' key={e.id}>
                                    <div className='nt-stub-left'>
                                        <div className='nt-stub-name'>
                                            {e.foodName}
                                        </div>
                                        <div className='nt-stub-meta'>
                                            "{e.raw}" · {e.grams}g
                                        </div>
                                    </div>
                                    <div className='nt-stub-right'>
                                        <div className='nt-stub-macros'>
                                            <span>
                                                <span className='nt-stub-macro-val'>
                                                    {Math.round(e.cal)}
                                                </span>{" "}
                                                kcal
                                            </span>
                                            <span>
                                                <span className='nt-stub-macro-val'>
                                                    {e.pro.toFixed(1)}
                                                </span>
                                                g pro
                                            </span>
                                            <span>
                                                <span className='nt-stub-macro-val'>
                                                    {e.fib.toFixed(1)}
                                                </span>
                                                g fib
                                            </span>
                                        </div>
                                        <button
                                            className='nt-del-btn'
                                            onClick={() => handleDelete(e.id)}
                                            aria-label='Delete entry'
                                        >
                                            <Trash2 size={15} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                </div>

                <div className='nt-footnote'>
                    {storageError && (
                        <div style={{ color: "#D9846A", marginBottom: 6 }}>
                            Storage is temporarily unavailable — changes may not
                            be saved.
                        </div>
                    )}
                    Nutritional values estimated in real time using Gemini AI.
                </div>
            </div>

            {/* Settings Overlay */}
            {showSettings && (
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
                                className='nt-close'
                                onClick={() => setShowSettings(false)}
                            >
                                <X size={18} />
                            </button>
                        </div>
                        {[
                            ["cal", "Calories", "kcal"],
                            ["pro", "Protein", "g"],
                            ["fib", "Fiber", "g"],
                            ["a", "Vitamin A", "mcg"],
                            ["c", "Vitamin C", "mg"],
                            ["d", "Vitamin D", "mcg"],
                            ["b12", "Vitamin B12", "mcg"],
                            ["fe", "Iron", "mg"],
                            ["ca", "Calcium", "mg"],
                        ].map(([k, label, unit]) => (
                            <div className='nt-settings-row' key={k}>
                                <label>
                                    {label} ({unit})
                                </label>
                                <input
                                    type='number'
                                    value={targets[k]}
                                    onChange={(e) =>
                                        persistTargets({
                                            ...targets,
                                            [k]:
                                                parseFloat(e.target.value) || 0,
                                        })
                                    }
                                />
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
