"use client";
import React, { useState, useEffect, useMemo, FormEvent } from "react";
import {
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
import DailyTarget from "./DailyTarget";

/* ------------------------------------------------------------------ */
/* TYPES & INTERFACES                                                */
/* ------------------------------------------------------------------ */

export type NutrientKey =
    | "cal"
    | "pro"
    | "fib"
    | "a"
    | "c"
    | "d"
    | "e"
    | "k"
    | "b1"
    | "b2"
    | "b3"
    | "b6"
    | "b9"
    | "b12"
    | "fe"
    | "ca"
    | "mg"
    | "k_min"
    | "na"
    | "zn";

export type NutrientTotals = Record<NutrientKey, number>;

export interface EntryItem extends NutrientTotals {
    id: string;
    raw: string;
    foodName: string;
    grams: number;
    dateKey: string;
}

/* ------------------------------------------------------------------ */
/* EXPANDED NUTRIENT KEYS & DEFAULT TARGETS                           */
/* ------------------------------------------------------------------ */

const NUTRIENT_KEYS: NutrientKey[] = [
    "cal",
    "pro",
    "fib",
    "a",
    "c",
    "d",
    "e",
    "k",
    "b1",
    "b2",
    "b3",
    "b6",
    "b9",
    "b12",
    "fe",
    "ca",
    "mg",
    "k_min",
    "na",
    "zn",
];

const EMPTY_TOTALS = (): NutrientTotals => ({
    cal: 0,
    pro: 0,
    fib: 0,
    a: 0,
    c: 0,
    d: 0,
    e: 0,
    k: 0,
    b1: 0,
    b2: 0,
    b3: 0,
    b6: 0,
    b9: 0,
    b12: 0,
    fe: 0,
    ca: 0,
    mg: 0,
    k_min: 0,
    na: 0,
    zn: 0,
});

const DEFAULT_TARGETS: NutrientTotals = {
    // --- Macros & Calories (Customized for Weight Gain) ---
    cal: 2500, // Moderate caloric surplus (~300-400 kcal above maintenance)
    pro: 140, // ~2.0g per kg of body weight for muscle synthesis
    fib: 30, // High fiber for healthy digestion and gut health

    // --- Essential Vitamins (Optimal Daily Values) ---
    a: 900, // mcg (Immune function & vision)
    c: 90, // mg (Antioxidants & collagen synthesis)
    d: 20, // mcg / 800 IU (Bone strength & immune support)
    e: 15, // mg (Antioxidant support)
    k: 120, // mcg (Blood clotting & bone health)
    b1: 1.2, // mg (Energy & carbohydrate metabolism)
    b2: 1.3, // mg (Cellular energy production)
    b3: 16, // mg (Niacin - nutrient breakdown)
    b6: 1.7, // mg (Amino acid processing & protein synthesis)
    b9: 400, // mcg (Folate - cell growth & recovery)
    b12: 2.4, // mcg (Nerve function & red blood cell production)

    // --- Essential Minerals (Optimal Daily Values) ---
    fe: 18, // mg (Iron - oxygen transport for workouts)
    ca: 1000, // mg (Calcium - bone density & muscle contraction)
    mg: 420, // mg (Magnesium - muscle recovery & sleep quality)
    k_min: 3400, // mg (Potassium - hydration & muscle contraction)
    na: 2300, // mg (Sodium - fluid balance & workout pumps)
    zn: 11, // mg (Zinc - testosterone & muscle repair)
};

function addTotals(a: NutrientTotals, b: NutrientTotals): NutrientTotals {
    const out = EMPTY_TOTALS();
    for (const k of NUTRIENT_KEYS) {
        out[k] = Math.round(((a[k] || 0) + (b[k] || 0)) * 10) / 10;
    }
    return out;
}

function toDateKey(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
}

function formatDateLabel(d: Date, todayKey: string): string {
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

interface RingProps {
    pct: number;
    color: string;
    radius: number;
    stroke: number;
}

function Ring({ pct, color, radius, stroke }: RingProps) {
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

interface VitaminBadgeProps {
    label: string;
    value: string;
    unit: string;
    target: number;
    color: string;
}

function VitaminBadge({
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

/* ------------------------------------------------------------------ */
/* Main App Component                                                 */
/* ------------------------------------------------------------------ */
export default function NutrientTracker() {
    const todayKey = toDateKey(new Date());
    const [currentDate, setCurrentDate] = useState<Date>(new Date());
    const [entries, setEntries] = useState<EntryItem[]>([]);
    const [targets, setTargets] = useState<NutrientTotals>(DEFAULT_TARGETS);
    const [input, setInput] = useState<string>("");
    const [parsing, setParsing] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [parseError, setParseError] = useState<string | null>(null);
    const [showSettings, setShowSettings] = useState<boolean>(false);
    const [dbError, setDbError] = useState<boolean>(false);

    const dateKey = toDateKey(currentDate);

    // Load Targets from MongoDB on mount
    useEffect(() => {
        async function fetchTargets() {
            try {
                const res = await fetch("/api/targets");
                const data = await res.json();
                if (res.ok && data.targets) {
                    setTargets({ ...DEFAULT_TARGETS, ...data.targets });
                }
            } catch (err) {
                console.error("Failed to load targets from DB:", err);
            }
        }
        fetchTargets();
    }, []);

    // Save Target updates to MongoDB
    const updateAndSaveTargets = async (newTargets: NutrientTotals) => {
        setTargets(newTargets);
        try {
            const res = await fetch("/api/targets", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newTargets),
            });
            if (!res.ok) throw new Error("Failed to save targets");
        } catch (err) {
            console.error("Error saving targets:", err);
            setDbError(true);
        }
    };

    // Fetch entries from MongoDB when date changes
    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setDbError(false);

        async function fetchEntries() {
            try {
                const res = await fetch(`/api/entries?dateKey=${dateKey}`);
                const data = await res.json();

                if (!res.ok) throw new Error(data.error);

                if (!cancelled) setEntries(data.entries || []);
            } catch (err) {
                console.error("Failed to fetch entries:", err);
                if (!cancelled) setDbError(true);
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        fetchEntries();
        return () => {
            cancelled = true;
        };
    }, [dateKey]);

    // Handle Gemini API Food Analysis Request
    async function handleSubmit(e?: FormEvent) {
        if (e) e.preventDefault();
        if (!input.trim() || parsing) return;

        setParsing(true);
        setParseError(null);

        const formattedPrompt = `Analyze the nutritional content of the following meal: "${input}".
Respond strictly with a JSON object containing:
- foodName (string)
- grams (number)
- cal (calories, number)
- pro (protein in g, number)
- fib (fiber in g, number)
- a (Vitamin A in mcg, number)
- c (Vitamin C in mg, number)
- d (Vitamin D in mcg, number)
- e (Vitamin E in mg, number)
- k (Vitamin K in mcg, number)
- b1 (Thiamin B1 in mg, number)
- b2 (Riboflavin B2 in mg, number)
- b3 (Niacin B3 in mg, number)
- b6 (Vitamin B6 in mg, number)
- b9 (Folate B9 in mcg, number)
- b12 (Vitamin B12 in mcg, number)
- fe (Iron in mg, number)
- ca (Calcium in mg, number)
- mg (Magnesium in mg, number)
- k_min (Potassium in mg, number)
- na (Sodium in mg, number)
- zn (Zinc in mg, number)

Return ONLY the raw valid JSON object without markdown code blocks.`;

        try {
            const geminiRes = await fetch("/api/gemini", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ prompt: formattedPrompt }),
            });

            const geminiData = await geminiRes.json();
            if (!geminiRes.ok)
                throw new Error(geminiData.error || "Failed to analyze meal.");

            const jsonText = geminiData.text.replace(/```json|```/g, "").trim();
            const p = JSON.parse(jsonText);

            const payload = {
                dateKey,
                raw: input,
                foodName: p.foodName || input,
                grams: Number(p.grams) || 100,
                cal: Number(p.cal) || 0,
                pro: Number(p.pro) || 0,
                fib: Number(p.fib) || 0,
                a: Number(p.a) || 0,
                c: Number(p.c) || 0,
                d: Number(p.d) || 0,
                e: Number(p.e) || 0,
                k: Number(p.k) || 0,
                b1: Number(p.b1) || 0,
                b2: Number(p.b2) || 0,
                b3: Number(p.b3) || 0,
                b6: Number(p.b6) || 0,
                b9: Number(p.b9) || 0,
                b12: Number(p.b12) || 0,
                fe: Number(p.fe) || 0,
                ca: Number(p.ca) || 0,
                mg: Number(p.mg) || 0,
                k_min: Number(p.k_min) || 0,
                na: Number(p.na) || 0,
                zn: Number(p.zn) || 0,
            };

            const saveRes = await fetch("/api/entries", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            const saveData = await saveRes.json();
            if (!saveRes.ok)
                throw new Error(
                    saveData.error || "Failed to save entry to database.",
                );

            setEntries((prev) => [...prev, saveData.entry]);
            setInput("");
        } catch (err: unknown) {
            const errorMessage =
                err instanceof Error
                    ? err.message
                    : "An error occurred while analyzing the item.";
            setParseError(errorMessage);
        } finally {
            setParsing(false);
        }
    }

    const handleDelete = async (id: string) => {
        try {
            const res = await fetch(`/api/entries/${id}`, { method: "DELETE" });
            if (!res.ok) throw new Error("Failed to delete entry.");

            setEntries((prev) => prev.filter((e) => e.id !== id));
        } catch (err) {
            console.error("Delete failed:", err);
            setDbError(true);
        }
    };

    const totals = useMemo(
        () => entries.reduce((acc, e) => addTotals(acc, e), EMPTY_TOTALS()),
        [entries],
    );

    const shiftDate = (days: number) => {
        const d = new Date(currentDate);
        d.setDate(d.getDate() + days);
        setCurrentDate(d);
    };

    const pct = (key: NutrientKey) =>
        targets[key]
            ? Math.min(100, Math.round((totals[key] / targets[key]) * 100))
            : 0;

    const settingsRows: [NutrientKey, string, string][] = [
        ["cal", "Calories", "kcal"],
        ["pro", "Protein", "g"],
        ["fib", "Fiber", "g"],
        ["a", "Vitamin A", "mcg"],
        ["c", "Vitamin C", "mg"],
        ["d", "Vitamin D", "mcg"],
        ["e", "Vitamin E", "mg"],
        ["k", "Vitamin K", "mcg"],
        ["b1", "Thiamin B1", "mg"],
        ["b2", "Riboflavin B2", "mg"],
        ["b3", "Niacin B3", "mg"],
        ["b6", "Vitamin B6", "mg"],
        ["b9", "Folate B9", "mcg"],
        ["b12", "Vitamin B12", "mcg"],
        ["ca", "Calcium", "mg"],
        ["fe", "Iron", "mg"],
        ["mg", "Magnesium", "mg"],
        ["k_min", "Potassium", "mg"],
        ["na", "Sodium", "mg"],
        ["zn", "Zinc", "mg"],
    ];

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

                {/* Vitamins Section */}
                <div className='nt-section-title'>Vitamins</div>
                <div className='nt-vbadges'>
                    <VitaminBadge
                        label='Vit A'
                        value={totals.a.toFixed(0)}
                        unit='mcg'
                        target={targets.a}
                        color='#9b5de5'
                    />
                    <VitaminBadge
                        label='Vit C'
                        value={totals.c.toFixed(0)}
                        unit='mg'
                        target={targets.c}
                        color='#9b5de5'
                    />
                    <VitaminBadge
                        label='Vit D'
                        value={totals.d.toFixed(1)}
                        unit='mcg'
                        target={targets.d}
                        color='#9b5de5'
                    />
                    <VitaminBadge
                        label='Vit E'
                        value={totals.e.toFixed(1)}
                        unit='mg'
                        target={targets.e}
                        color='#9b5de5'
                    />
                    <VitaminBadge
                        label='Vit K'
                        value={totals.k.toFixed(0)}
                        unit='mcg'
                        target={targets.k}
                        color='#9b5de5'
                    />
                    <VitaminBadge
                        label='B1 (Thia)'
                        value={totals.b1.toFixed(1)}
                        unit='mg'
                        target={targets.b1}
                        color='#9b5de5'
                    />
                    <VitaminBadge
                        label='B2 (Ribo)'
                        value={totals.b2.toFixed(1)}
                        unit='mg'
                        target={targets.b2}
                        color='#9b5de5'
                    />
                    <VitaminBadge
                        label='B3 (Nia)'
                        value={totals.b3.toFixed(1)}
                        unit='mg'
                        target={targets.b3}
                        color='#9b5de5'
                    />
                    <VitaminBadge
                        label='Vit B6'
                        value={totals.b6.toFixed(1)}
                        unit='mg'
                        target={targets.b6}
                        color='#9b5de5'
                    />
                    <VitaminBadge
                        label='B9 (Fol)'
                        value={totals.b9.toFixed(0)}
                        unit='mcg'
                        target={targets.b9}
                        color='#9b5de5'
                    />
                    <VitaminBadge
                        label='Vit B12'
                        value={totals.b12.toFixed(1)}
                        unit='mcg'
                        target={targets.b12}
                        color='#9b5de5'
                    />
                </div>

                {/* Minerals Section */}
                <div className='nt-section-title'>Minerals</div>
                <div className='nt-vbadges'>
                    <VitaminBadge
                        label='Calcium'
                        value={totals.ca.toFixed(0)}
                        unit='mg'
                        target={targets.ca}
                        color='#2a9d8f'
                    />
                    <VitaminBadge
                        label='Iron'
                        value={totals.fe.toFixed(1)}
                        unit='mg'
                        target={targets.fe}
                        color='#2a9d8f'
                    />
                    <VitaminBadge
                        label='Magnesium'
                        value={totals.mg.toFixed(0)}
                        unit='mg'
                        target={targets.mg}
                        color='#2a9d8f'
                    />
                    <VitaminBadge
                        label='Potassium'
                        value={totals.k_min.toFixed(0)}
                        unit='mg'
                        target={targets.k_min}
                        color='#2a9d8f'
                    />
                    <VitaminBadge
                        label='Sodium'
                        value={totals.na.toFixed(0)}
                        unit='mg'
                        target={targets.na}
                        color='#2a9d8f'
                    />
                    <VitaminBadge
                        label='Zinc'
                        value={totals.zn.toFixed(1)}
                        unit='mg'
                        target={targets.zn}
                        color='#2a9d8f'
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
                    {dbError && (
                        <div style={{ color: "#D9846A", marginBottom: 6 }}>
                            Database operation failed — please check your
                            connection.
                        </div>
                    )}
                    Nutritional values estimated in real time using Gemini AI.
                </div>
            </div>

            {showSettings && (
                <DailyTarget
                    targets={targets}
                    updateAndSaveTargets={updateAndSaveTargets}
                    settingsRows={settingsRows}
                    setShowSettings={setShowSettings}
                />
            )}
        </div>
    );
}
