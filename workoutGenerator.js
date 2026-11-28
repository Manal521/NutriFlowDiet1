import { exerciseAnimationRegistry } from "./exerciseAnimationRegistry.js";
import { exerciseLibrary } from "./workoutData.js";

// ==========================================
// NUTRIFLOW — PERSONALIZED WORKOUT GENERATOR
// ==========================================

const weeklySchedule = [
    "Upper Body",
    "Lower Body",
    "Cardio",
    "Recovery",
    "Full Body",
    "Core",
    "Rest"
];

const validGoals = [
    "Weight Loss",
    "Weight Gain",
    "Build Muscle",
    "Maintain Weight"
];

function getAgeGroup(age) {
    if (age >= 18 && age <= 29) return "18-29";
    if (age >= 30 && age <= 49) return "30-49";
    if (age >= 50 && age <= 64) return "50-64";
    if (age >= 65 && age <= 100) return "65+";
    return null;
}

export function generateWeeklyWorkout(user) {

    const age = Number(user.age);
    const level = user.fitnessExperience || "Beginner";
    const goal = user.goal;

    if (!Number.isFinite(age) || age < 18 || age > 100) {
        throw new Error("Valid age between 18 and 100 is required.");
    }

    if (!["Beginner", "Intermediate", "Advanced"].includes(level)) {
        throw new Error("Invalid fitness experience level.");
    }

    if (!validGoals.includes(goal)) {
        throw new Error("Invalid workout goal.");
    }

    const ageGroup = getAgeGroup(age);

    const conditions = (user.healthConditions || [])
        .filter(condition => condition && condition !== "None");

    const hasHealthConditions = conditions.length > 0;

    const is50Plus = age >= 50;
    const is65Plus = age >= 65;

    const weeklyPlan = weeklySchedule.map((category, index) => {

        if (category === "Rest") {
            return {
                day: index + 1,
                category: "Rest",
                exercises: [],
                duration: 0,
                note: "Recovery day. Allow your body to rest."
            };
        }

        const exercises = exerciseLibrary.filter(exercise => {

            const levelMatch = exercise.levels.includes(level);

            const goalMatch = exercise.goals.includes(goal);

            const categoryMatch = exercise.category === category;

            const ageMatch = !exercise.ageGroups ||
                exercise.ageGroups.includes(ageGroup);

            // 50+ users avoid high-impact exercises.
            const ageImpactMatch = is50Plus
                ? exercise.impact !== "high"
                : true;

            // Existing health-condition safety filter.
            const healthImpactMatch = hasHealthConditions
                ? exercise.impact !== "high"
                : true;

            return (
                levelMatch &&
                goalMatch &&
                categoryMatch &&
                ageMatch &&
                ageImpactMatch &&
                healthImpactMatch
            );
        });

        const adjustedExercises = exercises.map(exercise => {

    let sets = exercise.sets;
    let reps = exercise.reps;

    // Health-condition adjustment.
    if (hasHealthConditions) {
        sets = Math.min(sets, 1);
    }

    // Age 50–64: maximum 2 sets and 12 reps.
    if (is50Plus) {
        sets = Math.min(sets, 2);
        reps = Math.min(reps, 12);
    }

    // Age 65+: maximum 2 sets and 10 reps.
    if (is65Plus) {
        sets = Math.min(sets, 2);
        reps = Math.min(reps, 10);
    }

    return {
        ...exercise,
        sets,
        reps,
        instructions: [...exercise.instructions],
        mistakes: [...exercise.mistakes]
    };

}).map(attachAnimationInfo);
        const duration = adjustedExercises.reduce(
            (total, exercise) => total + exercise.duration,
            0
        );

        let note = "Move at a comfortable pace and maintain proper form.";

        if (is50Plus) {
            note = "Choose comfortable movements, avoid high-impact exercise and take adequate rest.";
        }

        if (is65Plus) {
            note = "Use controlled movements, prioritize balance and stop if you feel discomfort.";
        }

        if (hasHealthConditions) {
            note += " Follow your healthcare professional's exercise guidance.";
        }

        return {
            day: index + 1,
            category,
            exercises: adjustedExercises,
            duration,
            note
        };
    });

    return weeklyPlan;
}

// ==========================================
// GET EXERCISE ANIMATION DETAILS
// ==========================================

function attachAnimationInfo(exercise) {

    const animationInfo = exerciseAnimationRegistry[exercise.id];

    if (!animationInfo) {
        return {
            ...exercise,
            animationClip: null,
            animationStatus: "asset-needed",
            has3DAnimation: false
        };
    }

    return {
        ...exercise,
        animationClip: animationInfo.clipName,
        animationStatus: animationInfo.status,
        has3DAnimation: Boolean(animationInfo.clipName)
    };
}