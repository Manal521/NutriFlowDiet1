
 // ==========================================
 // NUTRIFLOW — HOME WORKOUT EXERCISE LIBRARY
 // Age + Level + Goal + 3D Animation Support
 // ==========================================

const ALL_AGES = ["18-29", "30-49", "50-64", "65+"];

const ALL_GOALS = [
    "Weight Loss",
    "Weight Gain",
    "Build Muscle",
    "Maintain Weight"
];

export const exerciseLibrary = [

    // ======================================
    // 1. UPPER BODY
    // ======================================

    {
        id: "wall-pushup",
        name: "Wall Push-Ups",
        category: "Upper Body",
        levels: ["Beginner"],
        ageGroups: ALL_AGES,
        goals: ALL_GOALS,
        duration: 3,
        sets: 2,
        reps: 10,
        rest: 45,
        equipment: "Wall",
        impact: "low",
        animation: null,
        instructions: [
            "Stand facing a wall at arm's length.",
            "Place both palms against the wall.",
            "Bend your elbows and bring your chest closer.",
            "Push gently back to the starting position."
        ],
        mistakes: [
            "Do not arch your lower back.",
            "Do not move too close to the wall.",
            "Avoid locking your elbows forcefully."
        ]
    },

    {
        id: "knee-pushup",
        name: "Knee Push-Ups",
        category: "Upper Body",
        levels: ["Intermediate", "Advanced"],
        ageGroups: ALL_AGES,
        goals: ALL_GOALS,
        duration: 4,
        sets: 2,
        reps: 8,
        rest: 60,
        equipment: "Exercise Mat",
        impact: "moderate",
        animation: null,
        instructions: [
            "Place your hands on the mat.",
            "Keep your knees resting on the floor.",
            "Maintain a straight line from knees to head.",
            "Lower your chest and push back up."
        ],
        mistakes: [
            "Do not let your hips sag.",
            "Avoid flaring your elbows excessively.",
            "Do not rush the movement."
        ]
    },

    {
        id: "push-up",
        name: "Push Up",
        category: "Upper Body",
        levels: ["Intermediate", "Advanced"],
        ageGroups: ALL_AGES,
        goals: ALL_GOALS,
        duration: 3,
        sets: 2,
        reps: 8,
        rest: 60,
        equipment: "Exercise Mat",
        impact: "moderate",
        animation: "push up",
        instructions: [
            "Start in a push-up position.",
            "Keep your body aligned.",
            "Bend your elbows and lower your chest.",
            "Push back up with control."
        ],
        mistakes: [
            "Do not let your hips sag.",
            "Do not flare your elbows excessively.",
            "Avoid rushing the movement."
        ]
    },

    {
        id: "arm-circles",
        name: "Arm Circles",
        category: "Upper Body",
        levels: ["Beginner", "Intermediate", "Advanced"],
        ageGroups: ALL_AGES,
        goals: ALL_GOALS,
        duration: 2,
        sets: 2,
        reps: 15,
        rest: 30,
        equipment: "None",
        impact: "low",
        animation: null,
        instructions: [
            "Stand upright with arms extended sideways.",
            "Make small controlled circles.",
            "Gradually increase the circle size.",
            "Reverse the direction."
        ],
        mistakes: [
            "Do not shrug your shoulders.",
            "Avoid swinging your arms.",
            "Keep your movements controlled."
        ]
    },

    {
        id: "pike-pushup",
        name: "Pike Push-Ups",
        category: "Upper Body",
        levels: ["Advanced"],
        ageGroups: ["18-29", "30-49"],
        goals: ALL_GOALS,
        duration: 3,
        sets: 2,
        reps: 8,
        rest: 60,
        equipment: "Exercise Mat",
        impact: "moderate",
        animation: null,
        instructions: [
            "Start in a downward-facing V position.",
            "Keep your hips raised.",
            "Bend your elbows and lower your head carefully.",
            "Push back to the starting position."
        ],
        mistakes: [
            "Do not force your neck.",
            "Avoid collapsing your shoulders.",
            "Do not perform if you feel shoulder pain."
        ]
    },

    // ======================================
    // 2. LOWER BODY
    // ======================================

    {
        id: "chair-squat",
        name: "Chair Squats",
        category: "Lower Body",
        levels: ["Beginner"],
        ageGroups: ALL_AGES,
        goals: ALL_GOALS,
        duration: 3,
        sets: 2,
        reps: 10,
        rest: 45,
        equipment: "Stable Chair",
        impact: "low",
        animation: null,
        instructions: [
            "Stand in front of a stable chair.",
            "Keep your feet shoulder-width apart.",
            "Bend your knees and lower toward the chair.",
            "Stand up slowly with control."
        ],
        mistakes: [
            "Do not let your knees collapse inward.",
            "Do not drop heavily onto the chair.",
            "Keep your feet flat."
        ]
    },

    {
        id: "squat",
        name: "Squat",
        category: "Lower Body",
        levels: ["Beginner", "Intermediate", "Advanced"],
        ageGroups: ALL_AGES,
        goals: ALL_GOALS,
        duration: 3,
        sets: 2,
        reps: 10,
        rest: 45,
        equipment: "None",
        impact: "low",
        animation: "squat",
        instructions: [
            "Stand with feet about shoulder-width apart.",
            "Keep your chest lifted.",
            "Bend your hips and knees to lower down.",
            "Push through your feet to stand up."
        ],
        mistakes: [
            "Do not let your knees collapse inward.",
            "Avoid lifting your heels.",
            "Do not round your back."
        ]
    },

    {
        id: "glute-bridge",
        name: "Glute Bridges",
        category: "Lower Body",
        levels: ["Beginner", "Intermediate", "Advanced"],
        ageGroups: ALL_AGES,
        goals: ALL_GOALS,
        duration: 3,
        sets: 2,
        reps: 12,
        rest: 45,
        equipment: "Exercise Mat",
        impact: "low",
        animation: null,
        instructions: [
            "Lie on your back with knees bent.",
            "Keep your feet flat on the mat.",
            "Lift your hips by squeezing your glutes.",
            "Lower your hips slowly."
        ],
        mistakes: [
            "Do not overarch your lower back.",
            "Avoid pushing through your neck.",
            "Do not rush the movement."
        ]
    },

    {
        id: "standing-calf-raise",
        name: "Standing Calf Raises",
        category: "Lower Body",
        levels: ["Beginner", "Intermediate", "Advanced"],
        ageGroups: ALL_AGES,
        goals: ALL_GOALS,
        duration: 2,
        sets: 2,
        reps: 12,
        rest: 30,
        equipment: "Wall or Chair Support",
        impact: "low",
        animation: null,
        instructions: [
            "Stand upright near a stable support.",
            "Keep your feet hip-width apart.",
            "Raise your heels slowly.",
            "Lower your heels with control."
        ],
        mistakes: [
            "Do not bounce.",
            "Avoid leaning heavily on the support.",
            "Maintain your balance."
        ]
    },

    {
        id: "lunge",
        name: "Lunge",
        category: "Lower Body",
        levels: ["Intermediate", "Advanced"],
        ageGroups: ["18-29", "30-49"],
        goals: ALL_GOALS,
        duration: 3,
        sets: 2,
        reps: 8,
        rest: 60,
        equipment: "None",
        impact: "moderate",
        animation: "lunge",
        instructions: [
            "Stand upright with feet hip-width apart.",
            "Step one foot forward.",
            "Bend both knees while keeping your torso upright.",
            "Push back to the starting position."
        ],
        mistakes: [
            "Do not let your front knee collapse inward.",
            "Avoid leaning too far forward.",
            "Maintain your balance."
        ]
    },

    {
        id: "reverse-lunge",
        name: "Reverse Lunges",
        category: "Lower Body",
        levels: ["Intermediate", "Advanced"],
        ageGroups: ["18-29", "30-49"],
        goals: ALL_GOALS,
        duration: 3,
        sets: 2,
        reps: 8,
        rest: 60,
        equipment: "Chair for Support",
        impact: "moderate",
        animation: null,
        instructions: [
            "Stand upright with feet hip-width apart.",
            "Step one foot backward.",
            "Bend both knees carefully.",
            "Push through the front foot to return."
        ],
        mistakes: [
            "Do not lose your balance.",
            "Avoid letting the front knee collapse inward.",
            "Do not rush the movement."
        ]
    },

    // ======================================
    // 3. CARDIO
    // ======================================

    {
        id: "marching",
        name: "Marching in Place",
        category: "Cardio",
        levels: ["Beginner", "Intermediate"],
        ageGroups: ALL_AGES,
        goals: ALL_GOALS,
        duration: 4,
        sets: 2,
        reps: 30,
        rest: 45,
        equipment: "None",
        impact: "low",
        animation: null,
        instructions: [
            "Stand upright with feet hip-width apart.",
            "Lift one knee gently.",
            "Lower it and lift the opposite knee.",
            "Continue at a comfortable pace."
        ],
        mistakes: [
            "Do not lean excessively.",
            "Avoid lifting knees beyond comfort.",
            "Keep breathing normally."
        ]
    },

    {
        id: "step-touch",
        name: "Step Touch",
        category: "Cardio",
        levels: ["Beginner", "Intermediate", "Advanced"],
        ageGroups: ALL_AGES,
        goals: ALL_GOALS,
        duration: 3,
        sets: 2,
        reps: 20,
        rest: 30,
        equipment: "None",
        impact: "low",
        animation: null,
        instructions: [
            "Stand upright with feet together.",
            "Step one foot to the side.",
            "Bring the other foot toward it.",
            "Repeat in the opposite direction."
        ],
        mistakes: [
            "Do not drag your feet.",
            "Avoid moving too quickly.",
            "Keep your knees relaxed."
        ]
    },

    {
        id: "jumping-jacks",
        name: "Jumping Jacks",
        category: "Cardio",
        levels: ["Intermediate", "Advanced"],
        ageGroups: ["18-29", "30-49"],
        goals: ALL_GOALS,
        duration: 3,
        sets: 2,
        reps: 15,
        rest: 60,
        equipment: "None",
        impact: "high",
        animation: "jumping jack",
        instructions: [
            "Stand upright with feet together.",
            "Jump while moving your feet apart.",
            "Raise both arms overhead.",
            "Jump back to the starting position."
        ],
        mistakes: [
            "Avoid landing with stiff knees.",
            "Keep your movements controlled.",
            "Stop if you feel pain or dizziness."
        ]
    },

    {
        id: "low-impact-step-jacks",
        name: "Low-Impact Step Jacks",
        category: "Cardio",
        levels: ["Beginner", "Intermediate"],
        ageGroups: ALL_AGES,
        goals: ALL_GOALS,
        duration: 3,
        sets: 2,
        reps: 20,
        rest: 45,
        equipment: "None",
        impact: "low",
        animation: null,
        instructions: [
            "Stand upright with feet together.",
            "Step one foot out to the side.",
            "Raise your arms comfortably.",
            "Return to the center and switch sides."
        ],
        mistakes: [
            "Do not jump.",
            "Avoid locking your knees.",
            "Keep the steps controlled."
        ]
    },

    // ======================================
    // 4. RECOVERY
    // ======================================

    {
        id: "stretch",
        name: "Stretch",
        category: "Recovery",
        levels: ["Beginner", "Intermediate", "Advanced"],
        ageGroups: ALL_AGES,
        goals: ALL_GOALS,
        duration: 3,
        sets: 1,
        reps: 10,
        rest: 15,
        equipment: "None",
        impact: "low",
        animation: "stretch",
        instructions: [
            "Stand comfortably with relaxed shoulders.",
            "Perform gentle controlled stretches.",
            "Breathe slowly throughout the movement.",
            "Never force a stretch beyond a comfortable range."
        ],
        mistakes: [
            "Do not bounce while stretching.",
            "Avoid forcing your joints.",
            "Do not hold your breath."
        ]
    },

    {
        id: "hamstring-stretch",
        name: "Standing Hamstring Stretch",
        category: "Recovery",
        levels: ["Beginner", "Intermediate", "Advanced"],
        ageGroups: ALL_AGES,
        goals: ALL_GOALS,
        duration: 3,
        sets: 1,
        reps: 20,
        rest: 15,
        equipment: "None",
        impact: "low",
        animation: null,
        instructions: [
            "Stand upright and place one heel slightly forward.",
            "Keep the front leg comfortably straight.",
            "Hinge gently at your hips.",
            "Return upright and switch sides."
        ],
        mistakes: [
            "Do not round your back excessively.",
            "Do not bounce.",
            "Avoid forcing the stretch."
        ]
    },

    {
        id: "shoulder-stretch",
        name: "Shoulder Stretch",
        category: "Recovery",
        levels: ["Beginner", "Intermediate", "Advanced"],
        ageGroups: ALL_AGES,
        goals: ALL_GOALS,
        duration: 2,
        sets: 1,
        reps: 20,
        rest: 15,
        equipment: "None",
        impact: "low",
        animation: null,
        instructions: [
            "Bring one arm gently across your chest.",
            "Use the opposite hand to support it.",
            "Hold without forcing the shoulder.",
            "Switch sides."
        ],
        mistakes: [
            "Do not pull aggressively.",
            "Avoid raising your shoulders.",
            "Stop if you feel pain."
        ]
    },

    // ======================================
    // 5. FULL BODY
    // ======================================

    {
        id: "standing-knee-raise",
        name: "Standing Knee Raise",
        category: "Full Body",
        levels: ["Beginner", "Intermediate"],
        ageGroups: ALL_AGES,
        goals: ALL_GOALS,
        duration: 3,
        sets: 2,
        reps: 12,
        rest: 45,
        equipment: "None",
        impact: "low",
        animation: null,
        instructions: [
            "Stand upright with feet hip-width apart.",
            "Lift one knee toward your waist comfortably.",
            "Lower it slowly.",
            "Repeat with the opposite leg."
        ],
        mistakes: [
            "Do not lean backward.",
            "Avoid lifting beyond your comfortable range.",
            "Maintain balance."
        ]
    },

    {
        id: "bird-dog",
        name: "Bird Dog",
        category: "Full Body",
        levels: ["Beginner", "Intermediate", "Advanced"],
        ageGroups: ALL_AGES,
        goals: ALL_GOALS,
        duration: 3,
        sets: 2,
        reps: 8,
        rest: 45,
        equipment: "Exercise Mat",
        impact: "low",
        animation: null,
        instructions: [
            "Start on your hands and knees.",
            "Extend one arm and the opposite leg.",
            "Keep your back steady.",
            "Return slowly and switch sides."
        ],
        mistakes: [
            "Do not rotate your hips.",
            "Avoid arching your lower back.",
            "Do not rush."
        ]
    },

    // ======================================
    // 6. CORE
    // ======================================

    {
        id: "standing-core",
        name: "Standing Core",
        category: "Core",
        levels: ["Beginner", "Intermediate", "Advanced"],
        ageGroups: ALL_AGES,
        goals: ALL_GOALS,
        duration: 3,
        sets: 2,
        reps: 10,
        rest: 45,
        equipment: "None",
        impact: "low",
        animation: null,
        instructions: [
            "Stand upright with feet hip-width apart.",
            "Gently engage your abdominal muscles.",
            "Maintain a neutral spine.",
            "Relax and repeat with control."
        ],
        mistakes: [
            "Do not hold your breath.",
            "Avoid leaning backward.",
            "Do not tense your neck."
        ]
    },

    {
        id: "plank",
        name: "Plank",
        category: "Core",
        levels: ["Intermediate", "Advanced"],
        ageGroups: ["18-29", "30-49"],
        goals: ALL_GOALS,
        duration: 3,
        sets: 2,
        reps: 20,
        rest: 45,
        equipment: "Exercise Mat",
        impact: "low",
        animation: "plank",
        instructions: [
            "Place your forearms on the mat.",
            "Keep your elbows below your shoulders.",
            "Align your head, hips and heels.",
            "Engage your core and hold steadily."
        ],
        mistakes: [
            "Do not let your hips drop.",
            "Avoid raising your hips too high.",
            "Keep breathing normally."
        ]
    }

];
