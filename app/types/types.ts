export type NutrientKey =
    | "cal"
    | "pro"
    | "fib"
    | "sug"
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
