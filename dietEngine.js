// NutriFlow Diet Engine. Meal wording and portions are kept in mealData.js.
export function getAgeGroup(age) {
    const value = Number(age);
    if (!Number.isFinite(value) || value < 18) return null;
    if (value <= 30) return "18-30";
    if (value <= 50) return "31-50";
    return "50+";
}

export function getDietPlan(dietPlans, profile) {
    const ageGroup = getAgeGroup(profile?.age);
    if (!ageGroup) return null;
    const goal = profile?.goal === "Weight Gain" ? "Weight Gain" : "Weight Loss";
    const preference = profile?.foodPreference === "Vegetarian" ? "Vegetarian" : "Non-Vegetarian";
    const meals = dietPlans?.[goal]?.[ageGroup]?.[preference];
    return meals ? { goal, ageGroup, preference, meals } : null;
}

const STRICT_CARE_TERMS = [
    "high blood pressure", "hypertension", "heart disease", "heart condition",
    "heart conditions", "kidney disease", "kidney condition", "kidney", "renal"
];

export function requiresStrictCare(profile) {
    const conditions = Array.isArray(profile?.healthConditions)
        ? profile.healthConditions.map(value => String(value).toLowerCase()) : [];
    const other = String(profile?.healthOther || "").toLowerCase();
    return STRICT_CARE_TERMS.some(term => [...conditions, other].join(" ").includes(term));
}

function mealText(meal) {
    return [meal?.name, meal?.description, ...(meal?.ingredients || []), ...(meal?.seasonings || [])]
        .filter(Boolean).join(" ").replace(/\[Allergen-Safe:[^\]]+\]/gi, "").toLowerCase();
}

function hasAllergen(meal, allergy) {
    const tags = (meal?.allergens || []).map(value => String(value).toLowerCase());
    if (tags.includes(String(allergy).toLowerCase())) return true;
    const text = mealText(meal);
    const patterns = {
        "Peanuts": /\bpeanut(s)?\b/,
        "Tree Nuts": /\b(almond|walnut|cashew|pistachio|pecan|hazelnut|mixed nuts)\b/,
        "Milk": /\b(milk|dahi|yogurt|yoghurt|cheese|paneer|butter|cream|lassi|whey)\b/,
        "Eggs": /\b(egg|eggs|omelet|omelette|anda)\b/,
        "Wheat / Gluten": /\b(wheat|roti|paratha|bread|toast|dalia|crackers)\b/,
        "Soy": /\b(soy|tofu|edamame)\b/,
        "Fish": /\b(fish|salmon)\b/,
        "Shellfish": /\b(shrimp|prawn|shellfish)\b/,
        "Sesame": /\b(sesame|tahini)\b/
    };
    return patterns[allergy] ? patterns[allergy].test(text) : false;
}

export function sanitizeStrictCareMeal(meal) {
    const copy = { ...meal };
    const replaceText = value => String(value || "")
        .replace(/\bchaat\s+masala\b/gi, "lemon, black pepper, or roasted cumin")
        .replace(/\bno salt\b/gi, "no added salt")
        .replace(/\b(light|low|little|pinch of)\s+salt\b/gi, "minimal/no added salt")
        .replace(/\bsalted\b/gi, "without added salt")
        .replace(/(?<!added )\bsalt\b/gi, "minimal/no added salt");
    copy.name = replaceText(copy.name);
    copy.description = replaceText(copy.description);
    if (Array.isArray(copy.ingredients)) copy.ingredients = copy.ingredients.map(replaceText);
    if (Array.isArray(copy.seasonings)) copy.seasonings = copy.seasonings.map(replaceText);
    return copy;
}

export function filterDietMeals(meals, profile) {
    const allergies = (profile?.allergies || []).filter(item => item && item !== "None" && item !== "Other");
    const strictCare = requiresStrictCare(profile);
    return (meals || []).filter(meal => {
        if (allergies.some(allergy => hasAllergen(meal, allergy))) return false;
        if (profile?.allergies?.includes("Lactose Intolerance") &&
            /\b(milk|dahi|yogurt|yoghurt|cheese|paneer|butter|cream|lassi|whey)\b/i.test(mealText(meal))) return false;
        return true;
    }).map(meal => strictCare ? sanitizeStrictCareMeal(meal) : meal);
}

export function getMealChoices(categoryData, profile) {
    if (!categoryData) return { core: [], replacements: [] };
    return {
        core: filterDietMeals(categoryData.core || [], profile),
        replacements: filterDietMeals(categoryData.replacements || [], profile),
        optional: categoryData.optional === true
    };
}
