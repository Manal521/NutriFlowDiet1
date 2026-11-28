import { auth, db } from "./firebase.js";

import { generateWeeklyWorkout } from "./workoutGenerator.js";
import { initTrainer3D, setTrainerExercise } from "./trainer3D.js";
import {
    getDietPlan,
    getMealChoices,
    requiresStrictCare
} from "./dietEngine.js";

import { dietPlans } from "./mealData.js";

import {
    doc,
    setDoc,
    getDoc,
    serverTimestamp,
    collection,
    getDocs
} from "firebase/firestore";

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    GoogleAuthProvider,
    signInWithPopup,
    sendPasswordResetEmail,
    sendEmailVerification,
    updateProfile,
    onAuthStateChanged,
    signOut
} from "firebase/auth";
// =================================
// NUTRIFLOW - ONBOARDING SYSTEM
// =================================


// 1. GET HTML ELEMENTS

const startButton = document.getElementById("startButton");
const authSection = document.getElementById("authSection");
const dashboard = document.getElementById("dashboard");
const dashboardName = document.getElementById("dashboardName");
const dashboardLogout = document.getElementById("dashboardLogout");

const welcomeSection = document.getElementById("welcome");

const onboarding = document.getElementById("onboarding");

const stepCount = document.getElementById("stepCount");

const progressBar = document.getElementById("progressBar");

const questionIcon = document.getElementById("questionIcon");

const questionTitle = document.getElementById("questionTitle");

const questionDescription = document.getElementById("questionDescription");

const answerArea = document.getElementById("answerArea");

const backButton = document.getElementById("backButton");

const continueButton = document.getElementById("continueButton");



// =================================
// NUTRIFLOW - COMPLETE ONBOARDING
// =================================

// 1. USER DATA

const userData = {
    name: "",
    motivation: [],
    motivationOther: "",
    gender: "",
    age: "",
    height: "",
    weight: "",
    goalWeight: "",
    goal: "",
    activityLevel: "",
    fitnessExperience: "",
    timeline: "",
    healthConditions: [],
    healthOther: "",
    foodPreference: "",
    allergies: [],
    allergyOther: "",
    workoutStartDate: ""
};

let currentUserGender = "";
/* =====================================
   LOAD USER PROFILE
===================================== */

async function loadProfilePage() {

    const user = auth.currentUser;

    if (!user) return;

    try {

        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);

        if (!userSnap.exists()) return;

        const profile = userSnap.data();

        // Safely display profile values
        function setProfileValue(id, value) {

            const element = document.getElementById(id);

            if (element) {
                element.textContent =
                    value !== undefined && value !== null && value !== ""
                        ? value
                        : "Not provided";
            }
        }

        // BASIC INFORMATION
        setProfileValue("profileName", profile.name);
        setProfileValue("profileFullName", profile.name);
        setProfileValue("profileEmail", user.email);
        setProfileValue("profileGender", profile.gender);
        setProfileValue(
            "profileAge",
            profile.age ? `${profile.age} years` : ""
        );
        setProfileValue(
            "profileHeight",
            profile.height ? `${profile.height} cm` : ""
        );
        setProfileValue(
            "profileWeight",
            profile.weight ? `${profile.weight} kg` : ""
        );
        setProfileValue(
            "profileGoalWeight",
            profile.goalWeight ? `${profile.goalWeight} kg` : ""
        );

        // FITNESS INFORMATION
        setProfileValue("profileGoal", profile.goal);
        setProfileValue("profileGoalBadge", profile.goal);
        setProfileValue("profileExperience", profile.fitnessExperience);
        setProfileValue("profileTimeline", profile.timeline);

        const activityNames = {
            "1.2": "Sedentary",
            "1.375": "Lightly Active",
            "1.55": "Moderately Active",
            "1.725": "Very Active",
            "1.9": "Extra Active"
        };

        setProfileValue(
            "profileActivity",
            activityNames[String(profile.activityLevel)]
        );

        // MOTIVATION
        const motivation = [
            ...(Array.isArray(profile.motivation)
                ? profile.motivation
                : [])
        ];

        if (profile.motivationOther) {
            motivation.push(profile.motivationOther);
        }

        setProfileValue(
            "profileMotivation",
            motivation.length ? motivation.join(", ") : "Not provided"
        );

        // HEALTH CONDITIONS
        const health = [
            ...(Array.isArray(profile.healthConditions)
                ? profile.healthConditions
                : [])
        ];

        if (profile.healthOther) {
            health.push(profile.healthOther);
        }

        setProfileValue(
            "profileHealth",
            health.length ? health.join(", ") : "None"
        );

        // FOOD PREFERENCE
        setProfileValue(
            "profileFoodPreference",
            profile.foodPreference
        );

        // ALLERGIES
        const allergies = [
            ...(Array.isArray(profile.allergies)
                ? profile.allergies
                : [])
        ];

        if (profile.allergyOther) {
            allergies.push(profile.allergyOther);
        }

        setProfileValue(
            "profileAllergies",
            allergies.length ? allergies.join(", ") : "None"
        );

        // Refresh icons
        if (window.lucide) {
            window.lucide.createIcons();
        }

    } catch (error) {

        console.error("Profile loading error:", error);

    }
}


// 2. ONBOARDING QUESTIONS

const questions = [

    {
        icon: "👋",
        title: "What's your name?",
        description: "Let's get to know you.",
        field: "name",
        type: "text",
        placeholder: "Enter your full name"
    },

    {
        icon: "💚",
        title: "What's your motivation?",
        description: "Select all reasons that motivate you.",
        field: "motivation",
        type: "multi",
        options: [
            "Improve health",
            "Build confidence",
            "Improve appearance",
            "Sports performance",
            "Doctor's advice",
            "Other"
        ],
        otherField: "motivationOther"
    },

    {
        icon: "🌸",
        title: "What's your gender?",
        description: "This helps us personalize your estimates.",
        field: "gender",
        type: "select",
        options: ["Female", "Male", "Other"]
    },

    {
        icon: "🎂",
        title: "How old are you?",
        description: "Enter your age in years.",
        field: "age",
        type: "number",
        placeholder: "Example: 25"
    },

    {
        icon: "📏",
        title: "What's your height?",
        description: "Enter your height in centimeters.",
        field: "height",
        type: "number",
        placeholder: "Example: 165"
    },

    {
        icon: "⚖️",
        title: "What's your current weight?",
        description: "Enter your weight in kilograms.",
        field: "weight",
        type: "number",
        placeholder: "Example: 65"
    },

    {
        icon: "🎯",
        title: "What's your goal weight?",
        description: "Enter your target weight in kilograms.",
        field: "goalWeight",
        type: "number",
        placeholder: "Example: 60"
    },


    {
        icon: "🚶",
        title: "What's your activity level?",
        description: "Choose the option that best describes your routine.",
        field: "activityLevel",
        type: "select",
        options: [
            { label: "Sedentary — Little or no exercise", value: "1.2" },
            { label: "Lightly Active — 1–3 days/week", value: "1.375" },
            { label: "Moderately Active — 3–5 days/week", value: "1.55" },
            { label: "Very Active — 6–7 days/week", value: "1.725" },
            { label: "Extra Active — Very intense activity", value: "1.9" }
        ]
    },

    {
        icon: "💪",
        title: "What's your fitness experience?",
        description: "This helps us choose suitable workouts.",
        field: "fitnessExperience",
        type: "select",
        options: [
            "Beginner",
            "Intermediate",
            "Advanced"
        ]
    },

    {
        icon: "📅",
        title: "What's your preferred timeline?",
        description: "Choose a timeline that feels realistic.",
        field: "timeline",
        type: "select",
        options: [
            "1 month",
            "3 months",
            "6 months",
            "12 months",
            "No fixed timeline"
        ]
    },

    {
        icon: "🩺",
        title: "Do you have any health conditions?",
        description: "Select all that apply. This helps us show appropriate safety guidance.",
        field: "healthConditions",
        type: "multi",
        options: [
            "Diabetes",
            "Thyroid",
            "High Blood Pressure",
            "PCOS",
            "Heart Conditions",
            "Asthma",
            "Joint / Back Problems",
            "Other",
            "None"
        ],
        otherField: "healthOther"
    },

    {
        icon: "🥗",
        title: "What's your food preference?",
        description: "Choose the type of food you usually prefer.",
        field: "foodPreference",
        type: "select",
        options: [
            "Vegetarian",
            "Non-Vegetarian",
        ]
    },

    {
        icon: "⚠️",
        title: "Do you have any food allergies?",
        description: "Select all allergies and intolerances that apply.",
        field: "allergies",
        type: "multi",
        options: [
            "Peanuts",
            "Tree Nuts",
            "Milk",
            "Eggs",
            "Wheat / Gluten",
            "Soy",
            "Fish",
            "Shellfish",
            "Sesame",
            "Lactose Intolerance",
            "Other",
            "None"
        ],
        otherField: "allergyOther"
    }

];


// 3. CURRENT QUESTION

let currentStep = 0;


// 4. START BUTTON

startButton.addEventListener("click", function () {

    welcomeSection.style.display = "none";
    onboarding.style.display = "none";
    authSection.style.display = "flex";

    window.scrollTo(0, 0);

});


// 5. DISPLAY QUESTION

function showQuestion() {

    const question = questions[currentStep];

    questionIcon.textContent = question.icon;
    questionTitle.textContent = question.title;
    questionDescription.textContent = question.description;

    stepCount.textContent =
        `STEP ${currentStep + 1} OF ${questions.length}`;

    progressBar.style.width =
        `${((currentStep + 1) / questions.length) * 100}%`;


    // SINGLE SELECT

    if (question.type === "select") {

        let optionsHTML = `
            <option value="">Select an option</option>
        `;

        question.options.forEach(function (option) {

            const label =
                typeof option === "string" ? option : option.label;

            const value =
                typeof option === "string" ? option : option.value;

            optionsHTML += `
                <option value="${value}">
                    ${label}
                </option>
            `;

        });

        answerArea.innerHTML = `
            <select id="userAnswer">
                ${optionsHTML}
            </select>
        `;

        document.getElementById("userAnswer").value =
            userData[question.field];

    }


    // MULTIPLE SELECT

    else if (question.type === "multi") {

        const savedAnswers = userData[question.field];

        let optionsHTML = "";

        question.options.forEach(function (option) {

            const checked = savedAnswers.includes(option)
                ? "checked"
                : "";

            optionsHTML += `
                <label class="onboarding-option">
                    <input
                        type="checkbox"
                        name="userAnswer"
                        value="${option}"
                        ${checked}
                    >
                    <span>${option}</span>
                </label>
            `;

        });

        const otherValue = question.otherField
            ? userData[question.otherField]
            : "";

        const showOther = savedAnswers.includes("Other")
            ? "block"
            : "none";

        answerArea.innerHTML = `
            <div class="onboarding-options">
                ${optionsHTML}
            </div>

            <input
                type="text"
                id="otherAnswer"
                placeholder="Please specify..."
                value="${otherValue}"
                style="display:${showOther}; margin-top:12px;"
            >
        `;

    }


    // TEXT / NUMBER

    else {

        answerArea.innerHTML = `
            <input
                type="${question.type}"
                id="userAnswer"
                placeholder="${question.placeholder}"
                ${question.type === "number" ? 'min="0" step="any"' : ""}
            >
        `;

        document.getElementById("userAnswer").value =
            userData[question.field];

    }


    // BACK BUTTON
    backButton.style.display =
        currentStep === 0 ? "none" : "block";


    // LAST BUTTON

    continueButton.textContent =
        currentStep === questions.length - 1
            ? "Finish →"
            : "Continue →";

}


// 6. HANDLE MULTI-SELECT OPTIONS

answerArea.addEventListener("change", function (event) {

    if (event.target.type !== "checkbox") return;

    const question = questions[currentStep];

    if (question.type !== "multi") return;

    const checkboxes =
        answerArea.querySelectorAll('input[type="checkbox"]');

    const selected = event.target.value;

    const noneCheckbox = [...checkboxes].find(
        checkbox => checkbox.value === "None"
    );

    const otherCheckbox = [...checkboxes].find(
        checkbox => checkbox.value === "Other"
    );

    // None cannot be selected with other options

    if (selected === "None" && event.target.checked) {

        checkboxes.forEach(function (checkbox) {
            if (checkbox.value !== "None") {
                checkbox.checked = false;
            }
        });

    } else if (selected !== "None" && event.target.checked) {

        if (noneCheckbox) {
            noneCheckbox.checked = false;
        }

    }

    // Show Other text input only when Other is selected

    if (otherCheckbox) {

        const otherInput =
            document.getElementById("otherAnswer");

        if (otherInput) {

            otherInput.style.display =
                otherCheckbox.checked ? "block" : "none";

        }

    }

});


// 7. SAVE ANSWER AND CONTINUE

continueButton.addEventListener("click", function () {

    const question = questions[currentStep];

    let answer;


    // MULTI-SELECT ANSWER

    if (question.type === "multi") {

        answer = [
            ...answerArea.querySelectorAll(
                'input[type="checkbox"]:checked'
            )
        ].map(checkbox => checkbox.value);

        if (answer.length === 0) {

            alert("Please select at least one option.");
            return;

        }

        if (answer.includes("Other")) {

            const otherInput =
                document.getElementById("otherAnswer");

            const otherValue = otherInput.value.trim();

            if (!otherValue) {

                alert("Please specify your Other answer.");
                otherInput.focus();
                return;

            }

            userData[question.otherField] = otherValue;

        } else if (question.otherField) {

            userData[question.otherField] = "";

        }

    }

    // TEXT / NUMBER / SELECT ANSWER

    else {

        const input =
            document.getElementById("userAnswer");

        if (!input) {

            console.error("User answer input not found.");
            return;

        }

        answer = input.value.trim();

        if (!answer) {

            alert("Please enter or select your answer.");
            input.focus();
            return;

        }

    }


    // VALIDATION

    if (question.field === "name" && answer.length < 2) {

        alert("Please enter a valid name.");
        return;

    }

    if (question.field === "age") {

        if (Number(answer) < 18 || Number(answer) > 100) {
            alert("Please enter an age between 18 and 100.");
            return;
        }

    }

    if (question.field === "height") {

        if (Number(answer) < 100 || Number(answer) > 250) {
            alert("Please enter a valid height in cm.");
            return;
        }

    }

    if (question.field === "weight" ||
        question.field === "goalWeight") {

        if (Number(answer) < 20 || Number(answer) > 300) {
            alert("Please enter a weight between 20 and 300 kg.");
            return;
        }

    }

    if (question.field === "goalWeight") {

    const currentWeight = Number(userData.weight);
    const targetWeight = Number(answer);

    if (targetWeight === currentWeight) {
        alert("Your target weight must be different from your current weight. Choose Weight Loss or Weight Gain.");
        return;
    }

}

    // SAVE ANSWER

    userData[question.field] = answer;


    // NEXT QUESTION

    if (currentStep < questions.length - 1) {

        currentStep++;
        showQuestion();

    } else {

        finishOnboarding();

    }

});


// 8. BACK BUTTON

backButton.addEventListener("click", function () {

    if (currentStep > 0) {

        currentStep--;
        showQuestion();

    }

});



// 9. FINISH ONBOARDING

async function finishOnboarding() {

    try {

       // Automatically detect user's fitness goal
const currentWeight = Number(userData.weight);
const targetWeight = Number(userData.goalWeight);

if (targetWeight === currentWeight) {
    throw new Error("Target weight must be different from current weight.");
}

userData.goal = targetWeight > currentWeight
    ? "Weight Gain"
    : "Weight Loss";

        // Show Saving Profile Message
        questionIcon.textContent = "⏳";
        questionTitle.textContent = "Saving your profile...";
        questionDescription.textContent =
            "Please wait while we save your information.";

        answerArea.innerHTML = "";

        // Hide Continue and Back buttons while saving
        continueButton.style.display = "none";
        backButton.style.display = "none";

        userData.workoutStartDate = getTodayDate();

        await setDoc(
            doc(db, "users", auth.currentUser.uid),
            {
                name: userData.name,

                motivation: userData.motivation,
                motivationOther: userData.motivationOther,

                gender: userData.gender,
                age: Number(userData.age),
                height: Number(userData.height),
                weight: Number(userData.weight),
                goalWeight: Number(userData.goalWeight),

                goal: userData.goal,
                activityLevel: Number(userData.activityLevel),

                fitnessExperience: userData.fitnessExperience,
                timeline: userData.timeline,

                healthConditions: userData.healthConditions,
                healthOther: userData.healthOther,

                foodPreference: userData.foodPreference,

                allergies: userData.allergies,
                allergyOther: userData.allergyOther,

                workoutStartDate: userData.workoutStartDate,
                createdAt: serverTimestamp()
            },
            { merge: true }
        );

        currentUserGender = userData.gender;

        await loadWorkoutProgress(auth.currentUser.uid);

        await initializeWorkoutPlan();

        // Open Dashboard
        onboarding.style.display = "none";
        authSection.style.display = "none";
        welcomeSection.style.display = "none";

        dashboard.style.display = "grid";

        dashboardName.textContent = userData.name;

        // Load saved profile information
        await loadProfilePage();

        // Load water intake
        await loadWaterIntake(auth.currentUser.uid);
        // Load nutrition dashboard
        await initializeNutritionDashboard(auth.currentUser.uid);

        window.scrollTo(0, 0);

    } catch (error) {

        console.log("Onboarding Error:", error);

        questionIcon.textContent = "⚠️";
        questionTitle.textContent = "Something went wrong";
        questionDescription.textContent = error.message;

        // Show buttons again if saving fails
        continueButton.style.display = "block";
        backButton.style.display =
            currentStep === 0 ? "none" : "block";
    }
}

// ===================================
// NUTRIFLOW AUTHENTICATION
// ===================================


const loginTab = document.getElementById("loginTab");
const signupTab = document.getElementById("signupTab");
const authForm = document.getElementById("authForm");
const nameField = document.getElementById("nameField");
const authName = document.getElementById("authName");
const authEmail = document.getElementById("authEmail");
const authPassword = document.getElementById("authPassword");
const authSubmit = document.getElementById("authSubmit");
const googleLogin = document.getElementById("googleLogin");
const forgotPassword = document.getElementById("forgotPassword");
const authMessage = document.getElementById("authMessage");

let isSignup = false;

// Dashboard Logout

dashboardLogout.addEventListener("click", async function () {

    try {

        await signOut(auth);

        dashboard.style.display = "none";
        onboarding.style.display = "none";
        authSection.style.display = "none";
        welcomeSection.style.display = "flex";

        window.scrollTo(0, 0);

    } catch (error) {

        alert(error.message);

    }

});

// ==========================================
// SWITCH BETWEEN LOGIN AND SIGNUP
// ==========================================

loginTab.addEventListener("click", function () {

    isSignup = false;

    loginTab.classList.add("active");
    signupTab.classList.remove("active");

    nameField.style.display = "none";
    authName.required = false;

    authSubmit.textContent = "Login";
    authMessage.textContent = "";

    // Show Forgot Password on Login
    forgotPassword.style.display = "block";

});

signupTab.addEventListener("click", function () {

    isSignup = true;

    signupTab.classList.add("active");
    loginTab.classList.remove("active");

    nameField.style.display = "block";
    authName.required = true;

    authSubmit.textContent = "Create Account";
    authMessage.textContent = "";

    // Hide Forgot Password on Signup
    forgotPassword.style.display = "none";

});


// ==========================================
// SIGNUP / LOGIN FORM SUBMIT
// ==========================================
authForm.addEventListener("submit", async function (e) {

    e.preventDefault();

    const name = authName.value.trim();
    const email = authEmail.value.trim();
    const password = authPassword.value;

    authMessage.textContent = "";
    authSubmit.disabled = true;

    try {

        if (isSignup) {

            const cred = await createUserWithEmailAndPassword(auth, email, password);

            await updateProfile(cred.user, { displayName: name });
            await sendEmailVerification(cred.user);

            // Switch to the Login tab
            loginTab.click();
            authMessage.textContent =
                "Account created! A verification email has been sent. Please verify your email, then log in.";

        } else {

            const cred = await signInWithEmailAndPassword(auth, email, password);

            // Get the latest verification status
            await cred.user.reload();

            if (!auth.currentUser.emailVerified) {
                authMessage.textContent =
                    "Please verify your email first (check your inbox and spam folder), then log in again.";
                return;
            }

            // Email is verified: open the dashboard or onboarding
            await handleAuthState(auth.currentUser);
        }

    } catch (error) {

        console.error("Auth Error:", error);

        if (error.code === "auth/email-already-in-use") {
            authMessage.textContent = "An account with this email already exists.";
        } else if (error.code === "auth/invalid-credential" ||
                   error.code === "auth/wrong-password" ||
                   error.code === "auth/user-not-found") {
            authMessage.textContent = "Incorrect email or password.";
        } else if (error.code === "auth/weak-password") {
            authMessage.textContent = "Password must be at least 6 characters long.";
        } else {
            authMessage.textContent = error.message;
        }

    } finally {

        authSubmit.disabled = false;

    }

});

// ==========================================
// GOOGLE LOGIN
// ==========================================

googleLogin.addEventListener("click", async function () {

    const provider = new GoogleAuthProvider();

    provider.setCustomParameters({
        prompt: "select_account"
    });

    googleLogin.disabled = true;
    authMessage.textContent = "";

    try {

        await signInWithPopup(auth, provider);

    } catch (error) {

        console.error("Google Login Error:", error);

        authMessage.textContent = error.message;

    } finally {

        googleLogin.disabled = false;

    }

});

// ==========================================
// FORGOT PASSWORD
// ==========================================

forgotPassword.addEventListener("click", async function () {

    const email = authEmail.value.trim();

    authMessage.textContent = "";

    if (!email) {
        authMessage.textContent = "Please enter your email address first.";
        authEmail.focus();
        return;
    }

    forgotPassword.disabled = true;

    try {

        await sendPasswordResetEmail(auth, email);

        authMessage.textContent =
            "Password reset email sent! Please check your inbox.";

    } catch (error) {

        console.error("Password Reset Error:", error);

        if (error.code === "auth/user-not-found") {
            authMessage.textContent = "No account found with this email.";
        } else if (error.code === "auth/invalid-email") {
            authMessage.textContent = "Please enter a valid email address.";
        } else {
            authMessage.textContent = error.message;
        }

    } finally {

        forgotPassword.disabled = false;

    }

});

// ==========================================
// CHECK LOGIN STATUS
// ==========================================

let lastAuthKey = null;

async function handleAuthState(user) {

    // Do not process the same user and verification status twice
    const authKey = user ? user.uid + ":" + user.emailVerified : "out";
    if (authKey === lastAuthKey) return;
    lastAuthKey = authKey;

    resetNutriFlowSession();

    if (user) {

        // Block users with unverified email addresses
        if (!user.emailVerified) {

            welcomeSection.style.display = "none";
            dashboard.style.display = "none";
            onboarding.style.display = "none";
            authSection.style.display = "flex";

            // Block users with unverified email addresses


            return;
        }

        // Show loading screen (hide the login/signup and welcome sections)
        welcomeSection.style.display = "none";
        authSection.style.display = "none";
        dashboard.style.display = "none";
        onboarding.style.display = "flex";
        

questionIcon.textContent = "⏳";
questionTitle.textContent = "Loading your profile...";
questionDescription.textContent =
    "Please wait while we prepare your NutriFlow experience.";

answerArea.innerHTML = "";

// Fill progress bar completely during loading
document.getElementById("progressBar").style.width = "100%";

// Hide onboarding buttons while profile is loading
continueButton.style.display = "none";
backButton.style.display = "none";

        try {

            // Get user profile from Firestore
            const userRef = doc(db, "users", user.uid);
            const userSnap = await getDoc(userRef);

            if (userSnap.exists()) {

                // ==================================
                // EXISTING USER
                // ==================================

                const savedData = userSnap.data();

                // Set workout start date if missing
                if (!savedData.workoutStartDate) {

                    savedData.workoutStartDate = getTodayDate();

                    await setDoc(userRef, {
                        workoutStartDate: savedData.workoutStartDate
                    }, { merge: true });

                }

                // Restore saved profile
                Object.assign(userData, savedData);

                // Restore gender
                currentUserGender = savedData.gender || "";

                // Restore fitness experience
                userData.fitnessExperience =
                    savedData.fitnessExperience || "Beginner";

                // Load workout progress
                await loadWorkoutProgress(user.uid);

                // Initialize workout plan
                await initializeWorkoutPlan();

// ==================================
// RESTORE A DIET ONLY IF ONE WAS SAVED
// ==================================

const activity = Number(savedData.activityLevel);
if ([1.2, 1.375, 1.55, 1.725, 1.9].includes(activity)) {
    const savedDietSnap = await getDoc(getDailyNutritionRef(user.uid));

    // A profile/calorie target alone does NOT mean a diet was generated.
    if (savedDietSnap.exists()) {
        prepareDietPlan(savedData);

        if (currentMealOptions.length > 0) {
            dailyCaloriesTarget = getDietCalories(savedData, activity);
            updateMacroTargets(dailyCaloriesTarget);

            if (dietTarget) {
                dietTarget.textContent =
                    `Your estimated daily calorie target: ${dailyCaloriesTarget} kcal | Goal: ${savedData.goal}`;
            }

            await loadDailyNutrition(user.uid);
            displayDietPlan();
            updateNutritionTracker();

            currentDietGenerated = true;
            if (generateDiet) {
                generateDiet.disabled = true;
                generateDiet.textContent = "Diet Plan Generated ✓";
            }
        } else {
            // Prevent a false generated status if no meal categories loaded.
            currentDietGenerated = false;
            if (generateDiet) {
                generateDiet.disabled = false;
                generateDiet.textContent = "Generate My Diet Plan →";
            }
            displayDietPlan();
        }
    } else {
        // No saved daily plan: wait for the user's Generate button click.
        currentDietGenerated = false;
        currentMealOptions = [];
        selectedMeals = [];
        eatenMeals = [];
        if (dietTarget) {
            dietTarget.textContent = "Generate your personalized diet plan to view your daily calorie target.";
        }
        if (generateDiet) {
            generateDiet.disabled = false;
            generateDiet.textContent = "Generate My Diet Plan →";
        }
        displayDietPlan();
        updateNutritionTracker();
    }
}


                // ==================================
// SHOW DASHBOARD HOME AFTER LOGIN
// ==================================

                 onboarding.style.display = "none";
                 authSection.style.display = "none";
                 welcomeSection.style.display = "none";

                 dashboard.style.display = "grid";

                 // Reset all dashboard pages
                 dashboardPages.forEach(page => {
                     page.classList.remove("active");
                 });

                 // Open Dashboard Home
                 document.getElementById("dashboardHome").classList.add("active");

                 // Reset sidebar active link
                 sidebarLinks.forEach(link => {
                     link.classList.remove("active");
                 });

                 document.querySelector(
                     '.sidebar-link[data-page="dashboardHome"]'
                 ).classList.add("active");

                 dashboardName.textContent =
                     savedData.name || user.displayName || "User";

                 // Load profile information
                 await loadProfilePage();

                // Load water intake
                await loadWaterIntake(user.uid);
                // Load nutrition dashboard
                await initializeNutritionDashboard(user.uid);

                window.scrollTo(0, 0);

            } else {

    // ==================================
    // NEW USER
    // ==================================

    welcomeSection.style.display = "none";
    authSection.style.display = "none";
    dashboard.style.display = "none";

    onboarding.style.display = "flex";

    continueButton.style.display = "block";
    backButton.style.display = "none";

    currentStep = 0;
    showQuestion();

    window.scrollTo(0, 0);
}
        } catch (error) {

            console.log("Profile Error:", error);
            lastAuthKey = null; // allow retrying

            questionIcon.textContent = "⚠️";
            questionTitle.textContent = "Unable to load profile";
            questionDescription.textContent = error.message;

        }

    } else {

        // ==================================
        // LOGGED OUT USER
        // ==================================

        console.log("No user logged in.");

        dashboard.style.display = "none";
        onboarding.style.display = "none";

        // If the user is already on the login/signup page, do not send them back to Get Started
        if (authSection.style.display === "flex") {
            return;
        }

        authSection.style.display = "none";
        welcomeSection.style.display = "flex";

    }

}

onAuthStateChanged(auth, handleAuthState);


/* ==============================
   BMI & CALORIE CALCULATOR
============================== */

const calculateHealth =
    document.getElementById("calculateHealth");

calculateHealth.addEventListener("click", async function () {

    try {

        const user = auth.currentUser;

        if (!user) {
            alert("Please login first.");
            return;
        }

        // Get saved user profile
        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);

        if (!userSnap.exists()) {
            alert("Please complete your profile first.");
            return;
        }

        const profile = userSnap.data();

        const age = Number(profile.age);
        const height = Number(profile.height);
        const weight = Number(profile.weight);
        const gender = profile.gender;
        const goal = profile.goal;

        // Get activity level from dashboard dropdown
        const activity = Number(
            document.getElementById("activityLevel").value
        );

        if (![1.2, 1.375, 1.55, 1.725, 1.9].includes(activity)) {
            alert("Please check your activity level in your profile.");
            return;
        }

        // Validate profile data
        if (
            !Number.isFinite(age) || age <= 0 ||
            !Number.isFinite(height) || height <= 0 ||
            !Number.isFinite(weight) || weight <= 0
        ) {
            alert("Your saved profile information is incomplete.");
            return;
        }

        // BMI Calculation
        const heightInMeters = height / 100;

        const bmi = weight /
            (heightInMeters * heightInMeters);

        let category = "";

        if (bmi < 18.5) {
            category = "Underweight";
        } else if (bmi < 25) {
            category = "Healthy range";
        } else if (bmi < 30) {
            category = "Overweight";
        } else {
            category = "Obesity range";
        }

        // BMR Calculation (Mifflin-St Jeor estimate)
        let genderConstant;

        if (gender === "Male") {
            genderConstant = 5;
        } else if (gender === "Female") {
            genderConstant = -161;
        } else {
            genderConstant = -78;
        }

        const bmr =
            (10 * weight) +
            (6.25 * height) -
            (5 * age) +
            genderConstant;

        // Estimated daily energy requirement
        const maintenanceCalories = bmr * activity;

        // Goal-based estimate
        let calorieTarget = maintenanceCalories;

        if (goal === "Weight Loss" && bmi >= 18.5) {
        calorieTarget -= 250;
        } else if (goal === "Weight Gain") {
        calorieTarget += 250;
        }

        // Display results
        document.getElementById("bmiValue").textContent =
            bmi.toFixed(1);

        document.getElementById("bmiCategory").textContent =
            category;

        document.getElementById("bmrValue").textContent =
            Math.round(bmr);

        document.getElementById("calorieValue").textContent =
            Math.round(calorieTarget);

        const healthNote =
            document.getElementById("healthNote");

        healthNote.textContent =
            `Your selected goal: ${goal}. These are general estimates, not a medical prescription.`;

        document.getElementById("healthResults").style.display =
            "grid";
            // Disable button after successful calculation
        calculateHealth.disabled = true;
        calculateHealth.textContent = "Results Calculated ✓";

    } catch (error) {

        console.log("Calculator Error:", error);

        alert("Unable to calculate your results. Please try again.");

    }

});

// Enable calculation again when activity level changes
document.getElementById("activityLevel").addEventListener("change", function () {

    calculateHealth.disabled = false;
    calculateHealth.textContent = "Calculate My Results →";

});



/* ==============================
   PERSONALIZED DIET PLAN
   + DAILY NUTRITION TRACKER
============================== */

const generateDiet = document.getElementById("generateDiet");
const dietPlanContainer = document.getElementById("dietPlanContainer");
const dietTarget = document.getElementById("dietTarget");

const summaryCalories = document.getElementById("summaryCalories");
const summaryProtein = document.getElementById("summaryProtein");
const summaryCarbs = document.getElementById("summaryCarbs");
const summaryFats = document.getElementById("summaryFats");
const caloriesProgressText = document.getElementById("caloriesProgressText");
const proteinProgressText = document.getElementById("proteinProgressText");
const carbsProgressText = document.getElementById("carbsProgressText");
const fatsProgressText = document.getElementById("fatsProgressText");
const caloriesProgressBar = document.getElementById("caloriesProgressBar");
const proteinProgressBar = document.getElementById("proteinProgressBar");
const carbsProgressBar = document.getElementById("carbsProgressBar");
const fatsProgressBar = document.getElementById("fatsProgressBar");
const remainingCalories = document.getElementById("remainingCalories");

let currentMealOptions = [];
let currentDietMeta = null;
let currentDietProfile = null;
let selectedMeals = [];
let eatenMeals = [];
let currentDietGenerated = false;
let dailyCaloriesTarget = 2000;
let macroTargets = {
    protein: 0,
    carbs: 0,
    fats: 0
};

// Nutrition values are not present in the supplied meal PDF.
// Do not invent calories or macro values for individual meals.
function updateMacroTargets(calories) {
    macroTargets = {
        protein: Math.round(calories * 0.25 / 4),
        carbs: Math.round(calories * 0.45 / 4),
        fats: Math.round(calories * 0.30 / 9)
    };
}

function getTodayDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function getDailyNutritionRef(userId) {
    return doc(db, "users", userId, "dailyNutrition", getTodayDate());
}

function getDietCalories(profile, activity) {
    const age = Number(profile.age);
    const height = Number(profile.height);
    const weight = Number(profile.weight);
    let genderConstant = -78;
    if (profile.gender === "Male") genderConstant = 5;
    else if (profile.gender === "Female") genderConstant = -161;

    const bmr = (10 * weight) + (6.25 * height) - (5 * age) + genderConstant;
    const bmi = weight / ((height / 100) ** 2);
    let calories = bmr * activity;
    if (profile.goal === "Weight Loss" && bmi >= 18.5) calories -= 250;
    else if (profile.goal === "Weight Gain") calories += 250;
    return Math.round(calories);
}

function escapeDietText(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
}

function prepareDietPlan(profile) {
    currentDietProfile = profile;
    const result = getDietPlan(dietPlans, profile);
    if (!result) throw new Error("Diet plan is available only for ages 18 and above.");

    currentDietMeta = {
        goal: result.goal,
        ageGroup: result.ageGroup,
        preference: result.preference
    };

    currentMealOptions = Object.entries(result.meals).map(([category, categoryData]) => {
        const choices = getMealChoices(categoryData, profile);
        const core = choices.core.map(meal => ({ ...meal, optionType: "Core meal" }));
        const replacements = choices.replacements.map(meal => ({ ...meal, optionType: "Replacement meal" }));
        return {
            key: category,
            time: category,
            optional: choices.optional,
            coreCount: core.length,
            replacementCount: replacements.length,
            meals: [...core, ...replacements]
        };
    });

    selectedMeals = currentMealOptions.map(() => 0);
    eatenMeals = currentMealOptions.map(() => false);
    return result;
}

function filterMealsByProfile(profile) {
    const allergies = Array.isArray(profile.allergies) ? profile.allergies : [];
    return {
        hasOtherAllergy: allergies.includes("Other") || Boolean(profile.allergyOther?.trim()),
        needsManualCheck: ["Soy", "Shellfish", "Sesame"].some(item => allergies.includes(item))
    };
}

function calculateNutrition() {
    const totals = {
        calories: 0,
        protein: 0,
        carbs: 0,
        fats: 0
    };
    const missing = {
        calories: 0,
        protein: 0,
        carbs: 0,
        fats: 0
    };
    let eatenCount = 0;
    let estimatedCount = 0;

    currentMealOptions.forEach((slot, index) => {
        if (eatenMeals[index] !== true) return;

        const selectedIndex = Number(selectedMeals[index] || 0);
        const meal = slot.meals[selectedIndex];
        if (!meal) return;

        eatenCount += 1;
        if (meal.nutritionEstimated === true) estimatedCount += 1;
        Object.keys(totals).forEach(key => {
            const value = meal[key];
            if (typeof value === "number" && Number.isFinite(value)) {
                totals[key] += value;
            } else {
                missing[key] += 1;
            }
        });
    });

    return {
        ...totals,
        missing,
        eatenCount,
        estimatedCount,
        hasMissingData: Object.values(missing).some(count => count > 0)
    };
}

function updateNutritionTracker() {
    const nutrition = calculateNutrition();
    const format = value => Number.isInteger(value) ? String(value) : value.toFixed(1);
    const partialLabel = count => count > 0 ? "*" : "";

    if (summaryCalories) {
        summaryCalories.innerHTML =
            `${format(nutrition.calories)}${partialLabel(nutrition.missing.calories)} <small>/ ${dailyCaloriesTarget} kcal</small>`;
    }
    if (summaryProtein) {
        summaryProtein.innerHTML =
            `${format(nutrition.protein)}${partialLabel(nutrition.missing.protein)} <small>/ ${macroTargets.protein} g</small>`;
    }
    if (summaryCarbs) {
        summaryCarbs.innerHTML =
            `${format(nutrition.carbs)}${partialLabel(nutrition.missing.carbs)} <small>/ ${macroTargets.carbs} g</small>`;
    }
    if (summaryFats) {
        summaryFats.innerHTML =
            `${format(nutrition.fats)}${partialLabel(nutrition.missing.fats)} <small>/ ${macroTargets.fats} g</small>`;
    }

    const progressItems = [
        [caloriesProgressText, caloriesProgressBar, nutrition.calories, dailyCaloriesTarget, "kcal", nutrition.missing.calories],
        [proteinProgressText, proteinProgressBar, nutrition.protein, macroTargets.protein, "g", nutrition.missing.protein],
        [carbsProgressText, carbsProgressBar, nutrition.carbs, macroTargets.carbs, "g", nutrition.missing.carbs],
        [fatsProgressText, fatsProgressBar, nutrition.fats, macroTargets.fats, "g", nutrition.missing.fats]
    ];

    progressItems.forEach(([textElement, bar, value, target, unit, missingCount]) => {
        const partial = missingCount > 0 ? " (partial*)" : "";
        if (textElement) {
            textElement.textContent = `${format(value)}${partial} / ${target} ${unit}`;
        }
        if (bar) {
            const percentage = target > 0 ? Math.min(100, (value / target) * 100) : 0;
            bar.style.width = `${percentage}%`;
        }
    });

    if (remainingCalories) {
        if (nutrition.missing.calories > 0) {
            remainingCalories.textContent =
                `Known calories eaten: ${format(nutrition.calories)} kcal. Remaining calories cannot be calculated because ${nutrition.missing.calories} eaten meal(s) have no supplied calorie value.`;
        } else {
            const remaining = dailyCaloriesTarget - nutrition.calories;
            remainingCalories.textContent = remaining >= 0
                ? `${format(remaining)} kcal remaining`
                : `${format(Math.abs(remaining))} kcal over your estimated target`;
        }
        if (nutrition.hasMissingData && nutrition.missing.calories === 0) {
            remainingCalories.textContent += " · *Some macro totals are partial because an eaten meal has no supplied value for that nutrient.";
        } else if (nutrition.missing.calories > 0) {
            remainingCalories.textContent += " *Known totals only; missing values are not estimated.";
        }
        if (nutrition.eatenCount > 0 && nutrition.estimatedCount > 0) {
            remainingCalories.textContent += ` · Includes approximate nutrition estimates for ${nutrition.estimatedCount} eaten meal(s).`;
        }
        if (nutrition.eatenCount === 0) {
            remainingCalories.textContent = `${dailyCaloriesTarget} kcal estimated daily target · Mark a meal as eaten to track your intake.`;
        }
    }
}

async function saveDailyNutrition() {
    const user = auth.currentUser;
    if (!user) return;
    await setDoc(getDailyNutritionRef(user.uid), {
        date: getTodayDate(),
        selectedMeals,
        eatenMeals,
        categoryKeys: currentMealOptions.map(item => item.key),
        dietMeta: currentDietMeta,
        updatedAt: serverTimestamp()
    }, { merge: true });
}

function displayDietPlan() {
    if (!dietPlanContainer) return;

    if (!currentMealOptions.length) {
        dietPlanContainer.innerHTML = `
            <p class="diet-placeholder">
                Generate your personalized diet plan to view meals.
            </p>`;
        return;
    }

    const cards = currentMealOptions.map((slot, index) => {
        if (!slot.meals.length) {
            return `
                <article class="diet-card">
                    <h3>No matching meal available</h3>
                    <p>Please review your food preference and allergy selections.</p>
                </article>`;
        }

        const selectedIndex = Math.min(
            selectedMeals[index] || 0,
            slot.meals.length - 1
        );

        const meal = slot.meals[selectedIndex];
        const description = meal.description || meal.name || "Meal details unavailable";
        const optionalLabel = slot.optional ? "Optional" : "";

        const mealParts = description
            .split(/\s+\+\s+/)
            .map(part => part.trim())
            .filter(Boolean);


const mealDetails = `
    <ul class="meal-components">
        ${mealParts.map(part => `
            <li>${escapeDietText(part)}</li>
        `).join("")}
    </ul>
`;
        const macroItems = [
            ["Calories", meal.calories, "kcal"],
            ["Protein", meal.protein, "g"],
            ["Carbs", meal.carbs, "g"],
            ["Fats", meal.fats, "g"]
        ];

        return `
            <article class="diet-card">

                <div class="meal-heading-row">
                    <h3>
                        ${escapeDietText(
                            slot.time.toLowerCase().replace(/\b\w/g, c => c.toUpperCase())
                        )}
                    </h3>

                    ${optionalLabel
                        ? `<span class="meal-optional-label">${optionalLabel}</span>`
                        : ""}
                </div>

                ${mealDetails}

                <p class="diet-option-label">
                    ${escapeDietText(meal.optionType)}
                    · Option ${selectedIndex + 1} of ${slot.meals.length}
                </p>

                <div class="diet-macros">
                    ${macroItems.map(([label, value, unit]) => `
                        <div class="macro-item">
                            <span class="macro-value">
                                ${typeof value === "number"
                                    ? `${value}${unit === "kcal" ? "" : unit}`
                                    : "—"}
                            </span>

                            <span class="macro-label">
                                ${label}${typeof value === "number" && unit === "kcal"
                                    ? " (kcal)"
                                    : ""}
                            </span>
                        </div>
                    `).join("")}
                </div>


                <button
                    type="button"
                    class="mark-eaten ${eatenMeals[index] ? "eaten" : ""}"
                    data-meal-index="${index}">
                    ${eatenMeals[index] ? "✓ Eaten — Undo" : "Mark as Eaten"}
                </button>

                <button
                    type="button"
                    class="replace-meal"
                    data-meal-index="${index}">
                    Choose Another Meal ↻
                </button>

            </article>
        `;
    }).join("");

    const strictCareNote = requiresStrictCare(currentDietProfile)
        ? `
            <p class="diet-care-note">
                Strict BP / heart / kidney-care setting: salt wording has been
                changed to minimal/no added salt and chaat masala to lemon,
                black pepper, or roasted cumin. Check packaged foods, chutneys
                and labels for hidden sodium; this plan is not a substitute
                for clinician advice.
            </p>
        `
        : "";

    const missingDinner =
        currentDietMeta?.goal === "Weight Gain" &&
        currentDietMeta?.ageGroup === "18-30" &&
        currentDietMeta?.preference === "Vegetarian" &&
        !currentMealOptions.some(item => item.key === "DINNER");

    const sourceNote = missingDinner
        ? `
            <p class="diet-source-note">
                The supplied PDF does not include a Dinner section for this
                exact age group and food preference, so no meal has been invented.
            </p>
        `
        : "";

    dietPlanContainer.innerHTML =
        strictCareNote + sourceNote + cards;
}

async function loadDailyNutrition(userId) {
    const dailySnap = await getDoc(getDailyNutritionRef(userId));
    if (!dailySnap.exists()) {
        selectedMeals = currentMealOptions.map(() => 0);
        eatenMeals = currentMealOptions.map(() => false);
        return;
    }

    const saved = dailySnap.data();
    const savedKeys = Array.isArray(saved.categoryKeys) ? saved.categoryKeys : [];
    const oldSelected = Array.isArray(saved.selectedMeals) ? saved.selectedMeals : [];
    const oldEaten = Array.isArray(saved.eatenMeals) ? saved.eatenMeals : [];

    selectedMeals = currentMealOptions.map((slot, index) => {
        const oldIndex = savedKeys.length ? savedKeys.indexOf(slot.key) : index;
        const value = oldIndex >= 0 ? Number(oldSelected[oldIndex]) : 0;
        return Number.isInteger(value) && value >= 0 && value < slot.meals.length ? value : 0;
    });
    eatenMeals = currentMealOptions.map((slot, index) => {
        const oldIndex = savedKeys.length ? savedKeys.indexOf(slot.key) : index;
        return oldIndex >= 0 && oldEaten[oldIndex] === true;
    });
}

async function initializeNutritionDashboard(userId) {

    try {

        const userRef = doc(db, "users", userId);
        const userSnap = await getDoc(userRef);

        if (!userSnap.exists()) return;

        const profile = userSnap.data();

        filterMealsByProfile(profile);

        const activity = Number(profile.activityLevel);

        dailyCaloriesTarget = getDietCalories(profile, activity);
        

        updateMacroTargets(dailyCaloriesTarget);

        await loadDailyNutrition(userId);

        updateNutritionTracker();

    } catch (error) {

        console.error("Nutrition Dashboard Loading Error:", error);

    }

}

if (generateDiet) {
    generateDiet.addEventListener("click", async function () {
        try {
            const user = auth.currentUser;
            if (!user) throw new Error("Please login first.");
            generateDiet.disabled = true;
            generateDiet.textContent = "Generating...";

            const userSnap = await getDoc(doc(db, "users", user.uid));
            if (!userSnap.exists()) throw new Error("Please complete your profile first.");
            const profile = userSnap.data();
            const warnings = filterMealsByProfile(profile);
            prepareDietPlan(profile);

            if (warnings.hasOtherAllergy || warnings.needsManualCheck) {
                alert("Please manually check all ingredients, packaged foods and possible cross-contact before eating. NutriFlow cannot guarantee allergy safety.");
            }

            const age = Number(profile.age);
            const height = Number(profile.height);
            const weight = Number(profile.weight);
            if (!Number.isFinite(age) || age < 18 || !Number.isFinite(height) || height <= 0 || !Number.isFinite(weight) || weight <= 0) {
                throw new Error("Please check your age, height and weight in your profile.");
            }
            const activity = Number(profile.activityLevel);
            if (![1.2, 1.375, 1.55, 1.725, 1.9].includes(activity)) {
                throw new Error("Please check your activity level in your profile.");
            }

            dailyCaloriesTarget = getDietCalories(profile, activity);
            updateMacroTargets(dailyCaloriesTarget);
            dietTarget.textContent = `Estimated daily calorie target: ${dailyCaloriesTarget} kcal | Goal: ${profile.goal} | Age group: ${currentDietMeta.ageGroup} | ${currentDietMeta.preference}`;
            await loadDailyNutrition(user.uid);
            if (!currentMealOptions.length) {
                throw new Error("No meal categories loaded for this profile. Please check age, goal and food preference.");
            }
            displayDietPlan();
            updateNutritionTracker();
            await saveDailyNutrition();
            currentDietGenerated = true;
        } catch (error) {
            console.error("Diet Plan Error:", error);
            alert(error.message || "Unable to generate your diet plan.");
        } finally {
            generateDiet.disabled = currentDietGenerated;
            generateDiet.textContent = currentDietGenerated ? "Diet Plan Generated ✓" : "Generate My Diet Plan →";
        }
    });
}

if (dietPlanContainer) {
    dietPlanContainer.addEventListener("click", async function (event) {
        const eatenButton = event.target.closest(".mark-eaten");
        const replaceButton = event.target.closest(".replace-meal");
        if (!currentDietGenerated) return;

        if (eatenButton) {
            const index = Number(eatenButton.dataset.mealIndex);
            if (!Number.isInteger(index) || !currentMealOptions[index]) return;
            eatenMeals[index] = !eatenMeals[index];
        } else if (replaceButton) {
            const index = Number(replaceButton.dataset.mealIndex);
            if (!Number.isInteger(index) || !currentMealOptions[index]) return;
            const slot = currentMealOptions[index];
            const replacementCount = slot.replacementCount || 0;
            const coreCount = slot.coreCount || 0;
            if (replacementCount === 0) {
                alert("No replacement meals are available for this category.");
                return;
            }
            const currentIndex = selectedMeals[index] || 0;
            if (currentIndex < coreCount) {
                selectedMeals[index] = coreCount;
            } else {
                selectedMeals[index] = coreCount + ((currentIndex - coreCount + 1) % replacementCount);
            }
            eatenMeals[index] = false;
        } else {
            return;
        }

        displayDietPlan();
        updateNutritionTracker();
        try {
            await saveDailyNutrition();
        } catch (error) {
            console.error("Daily diet save error:", error);
            alert("Unable to save your meal progress. Please try again.");
        }
    });
}

/* ==============================
   DAILY WATER INTAKE TRACKER
============================== */


// HTML Elements
const waterGlasses = document.getElementById("waterGlasses");
const waterMilliliters = document.getElementById("waterMilliliters");
const waterProgressBar = document.getElementById("waterProgressBar");
const waterRemaining = document.getElementById("waterRemaining");

const addWater = document.getElementById("addWater");
const removeWater = document.getElementById("removeWater");

// Water Tracker Settings
const dailyWaterGoal = 8;
const glassSize = 250;

// Current water intake
let glassesConsumed = 0;


// Today's date
function getWaterTodayDate() {

    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


// Firestore document reference
function getWaterRef(userId) {

    return doc(
        db,
        "users",
        userId,
        "dailyWater",
        getWaterTodayDate()
    );

}


// Update Water Tracker UI

function updateWaterTracker() {

    const totalWater = glassesConsumed * glassSize;

    const percentage = Math.min(
        (glassesConsumed / dailyWaterGoal) * 100,
        100
    );

    const remaining = Math.max(
        dailyWaterGoal - glassesConsumed,
        0
    );

    waterGlasses.textContent = glassesConsumed;

    waterMilliliters.textContent =
        `${totalWater} ml / ${dailyWaterGoal * glassSize} ml`;

    waterProgressBar.style.width = `${percentage}%`;

    if (remaining > 0) {

        waterRemaining.textContent =
            `${remaining} glasses remaining today.`;

        addWater.style.display = "inline-flex";

    } else {

        waterRemaining.textContent =
            "Today hydration target completed!";

        addWater.style.display = "none";

    }

    addWater.disabled = glassesConsumed >= dailyWaterGoal;
}



// Save Water Intake to Firestore
async function saveWaterIntake() {

    const user = auth.currentUser;

    if (!user) {
        return;
    }

    await setDoc(
        getWaterRef(user.uid),
        {
            date: getWaterTodayDate(),
            glassesConsumed: glassesConsumed,
            totalWater: glassesConsumed * glassSize,
            dailyWaterGoal: dailyWaterGoal,
            updatedAt: serverTimestamp()
        },
        { merge: true }
    );

}


// Load Today's Water Intake
async function loadWaterIntake(userId) {

    try {

        const waterSnap = await getDoc(getWaterRef(userId));

        if (waterSnap.exists()) {

            const savedData = waterSnap.data();

            const savedGlasses = Number(savedData.glassesConsumed);

            glassesConsumed =
                Number.isInteger(savedGlasses) &&
                savedGlasses >= 0 &&
                savedGlasses <= dailyWaterGoal
                    ? savedGlasses
                    : 0;

        } else {

            glassesConsumed = 0;

        }

        updateWaterTracker();

    } catch (error) {

        console.log("Water Loading Error:", error);

    }

}


// Add One Glass
// Add One Glass
addWater.addEventListener("click", async function () {

    if (!auth.currentUser) {
        alert("Please login first.");
        return;
    }

    // Maximum 8 glasses allowed
    if (glassesConsumed >= dailyWaterGoal) {
        updateWaterTracker();
        return;
    }

    glassesConsumed++;

    updateWaterTracker();

    addWater.disabled = true;

    try {

        await saveWaterIntake();

    } catch (error) {

        glassesConsumed--;

        updateWaterTracker();

        console.log("Water Save Error:", error);

        alert("Unable to save your water intake.");

    } finally {

        addWater.disabled = false;

        updateWaterTracker();

    }

});

// Remove One Glass
removeWater.addEventListener("click", async function () {

    if (!auth.currentUser || glassesConsumed === 0) {
        return;
    }

    glassesConsumed--;

    updateWaterTracker();

    removeWater.disabled = true;

    try {

        await saveWaterIntake();

    } catch (error) {

        glassesConsumed++;

        updateWaterTracker();

        console.log("Water Save Error:", error);

        alert("Unable to update your water intake.");

    } finally {

        removeWater.disabled = false;

    }

});


// Initial Display
updateWaterTracker();



/* ==========================================
   NUTRIFLOW — PERSONALIZED WEEKLY WORKOUT
========================================== */

const completedWorkoutCount = document.getElementById("completedWorkoutCount");
const workoutProgressBar = document.getElementById("workoutProgressBar");
const workoutProgressText = document.getElementById("workoutProgressText");
const workoutIntroText = document.getElementById("workoutIntroText");
const workoutWeekDays = document.getElementById("workoutWeekDays");
const workoutDayLabel = document.getElementById("workoutDayLabel");
const workoutDayTitle = document.getElementById("workoutDayTitle");
const workoutDayNote = document.getElementById("workoutDayNote");
const workoutDayDuration = document.getElementById("workoutDayDuration");
const workoutTrainerArea = document.getElementById("workoutTrainerArea");
const workoutExerciseGrid = document.getElementById("workoutExerciseGrid");

let weeklyWorkoutPlan = [];
let selectedWorkoutDate = getTodayDate();
let completedWorkoutIds = new Set();

// ==========================================
// RENDER SELECTED WORKOUT DAY
// ==========================================

function renderSelectedWorkoutDay() {

    if (!workoutExerciseGrid || weeklyWorkoutPlan.length === 0) {
        return;
    }

    const selectedDate = workoutDateFromKey(selectedWorkoutDate);
    const workoutDay = getWorkoutDayNumber(selectedDate);
    const dayPlan = weeklyWorkoutPlan[workoutDay - 1];

    if (!dayPlan) return;

    // Update workout information
    if (workoutDayLabel) {
        workoutDayLabel.textContent = `Day ${workoutDay}`;
    }

    if (workoutDayTitle) {
        workoutDayTitle.textContent = dayPlan.category || "Your Workout";
    }

    if (workoutDayNote) {
        workoutDayNote.textContent = dayPlan.note || "";
    }

    if (workoutDayDuration) {
        workoutDayDuration.textContent =
            dayPlan.duration ? `${dayPlan.duration} min` : "Flexible Duration";
    }

    // Clear previous exercises
    workoutExerciseGrid.innerHTML = "";

    const completionId = `${selectedWorkoutDate}_day${workoutDay}`;
    const isCompleted = completedWorkoutIds.has(completionId);

    // Rest day
    if (!dayPlan.exercises || dayPlan.exercises.length === 0) {
        // Show trainer in Idle position on Rest Day
        setTrainerExercise("rest");

        workoutExerciseGrid.innerHTML = `
            <div class="workout-rest-card">
                <h3>Recovery Day 🌿</h3>
                <p>${dayPlan.note || "Take time to rest and recover."}</p>
            </div>
        `;

        return;
    }

    // Display exercises
    dayPlan.exercises.forEach((exercise, index) => {

        const card = document.createElement("article");
        card.className = "workout-exercise-card";
        card.dataset.exerciseId = exercise.id;
        card.style.cursor = "pointer";

        const instructions = Array.isArray(exercise.instructions)
            ? exercise.instructions.map(step => `<li>${step}</li>`).join("")
            : "";

        const mistakes = Array.isArray(exercise.mistakes)
            ? exercise.mistakes.map(item => `<li>${item}</li>`).join("")
            : "";

        card.innerHTML = `
            <div class="workout-exercise-top">
                <span>EXERCISE ${index + 1}</span>
                <span>${exercise.duration || 0} min</span>
            </div>

            <h3>${exercise.name || "Exercise"}</h3>

            <div class="workout-exercise-meta">
                <span>${exercise.sets || 1} Sets</span>
                <span>${exercise.reps || "As guided"} Reps</span>
                <span>${exercise.rest || 0}s Rest</span>
            </div>

            <p><strong>Equipment:</strong> ${exercise.equipment || "None"}</p>

            ${instructions ? `
                <h4>How to do it</h4>
                <ol>${instructions}</ol>
            ` : ""}

            ${mistakes ? `
                <h4>Common Mistakes</h4>
                <ul>${mistakes}</ul>
            ` : ""}
        `;

        workoutExerciseGrid.appendChild(card);
    });

    // Workout completion button
    if (!isCompleted) {

        const completeButton = document.createElement("button");

        completeButton.type = "button";
        completeButton.className = "complete-day-workout";
        completeButton.dataset.day = String(workoutDay);
        completeButton.textContent = "Complete Today's Workout ✓";

        workoutExerciseGrid.appendChild(completeButton);

    } else {

        const doneMessage = document.createElement("p");

        doneMessage.className = "workout-completed-message";
        doneMessage.textContent = "Workout completed! Great job 🎉";

        workoutExerciseGrid.appendChild(doneMessage);
    }

    // Update 3D trainer
    if (dayPlan.exercises[0]?.name) {
        setTrainerExercise(dayPlan.exercises[0].name);
    }
}

function showComingSoonPopup() {

    document.getElementById("comingSoonPopup")?.remove();

    const popup = document.createElement("div");

    popup.id = "comingSoonPopup";
    popup.className = "coming-soon-popup";

    popup.innerHTML = `
        <div class="coming-soon-content">

            <div class="coming-soon-icon">
                <span>✦</span>
            </div>

            <h3>3D Demo Coming Soon</h3>

            <p>We're working on it. Stay tuned!</p>

            <button type="button" id="closeComingSoon">
                Got it
            </button>

        </div>
    `;

    document.body.appendChild(popup);

    document.getElementById("closeComingSoon")
        .addEventListener("click", () => popup.remove());

    popup.addEventListener("click", event => {
        if (event.target === popup) popup.remove();
    });
}
// ==========================================
// WORKOUT EXERCISE CLICK + COMPLETION
// ==========================================

workoutExerciseGrid?.addEventListener("click", async function (event) {

    // 1. Exercise card click
    const exerciseCard = event.target.closest(".workout-exercise-card");
    console.log("Exercise card clicked:", exerciseCard);

    if (exerciseCard) {

    const exerciseId = exerciseCard.dataset.exerciseId;

    if (!exerciseId) return;

    // Scroll to 3D trainer on mobile and desktop
    const trainerContainer = document.getElementById("trainer3DCanvas");

    trainerContainer?.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    const isPlaying = setTrainerExercise(exerciseId);

    document.querySelectorAll(".workout-exercise-card")
        .forEach(card => card.classList.remove("active-exercise"));

    if (isPlaying) {

        exerciseCard.classList.add("active-exercise");

    } else {

        showComingSoonPopup();
    }

    return;
}

    // 2. Complete workout button click
    const button = event.target.closest(".complete-day-workout");

    if (!button || !auth.currentUser) return;

    const workoutDay = Number(button.dataset.day);
    const date = selectedWorkoutDate;
    const completionId = `${date}_day${workoutDay}`;

    if (completedWorkoutIds.has(completionId)) return;

    button.disabled = true;
    button.textContent = "Saving...";

    try {

        await setDoc(
            doc(db, "users", auth.currentUser.uid, "completedWorkouts", completionId),
            {
                date: date,
                workoutDay: workoutDay,
                category: weeklyWorkoutPlan[workoutDay - 1].category,
                completedAt: serverTimestamp()
            }
        );

        completedWorkoutIds.add(completionId);

        await loadWorkoutProgress(auth.currentUser.uid);

        renderWorkoutWeek();
        renderSelectedWorkoutDay();

    } catch (error) {

        console.error("Could not save workout:", error);

        button.disabled = false;
        button.textContent = "Try Again";
    }
});

const weekDayNames = [
    "Monday", "Tuesday", "Wednesday",
    "Thursday", "Friday", "Saturday", "Sunday"
];

// Convert date into YYYY-MM-DD using local date
function workoutDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Convert YYYY-MM-DD into a date
function workoutDateFromKey(dateKey) {
    const [year, month, day] = dateKey.split("-").map(Number);
    return new Date(year, month - 1, day);
}

// Monday of the current week
function getMondayDate(date) {
    const monday = new Date(date);
    const day = monday.getDay();
    monday.setDate(monday.getDate() - (day === 0 ? 6 : day - 1));
    monday.setHours(0, 0, 0, 0);

    return monday;
}

// Get the user's account creation date
function getWorkoutStartDate() {
    const dateKey = userData.workoutStartDate || getTodayDate();

    const [year, month, day] = dateKey.split("-").map(Number);

    return new Date(year, month - 1, day);
}

// Calculate which workout day belongs to a calendar date
function getWorkoutDayNumber(date) {
    const startDate = getWorkoutStartDate();

    const startUTC = Date.UTC(
        startDate.getFullYear(),
        startDate.getMonth(),
        startDate.getDate()
    );

    const currentUTC = Date.UTC(
        date.getFullYear(),
        date.getMonth(),
        date.getDate()
    );

    const difference = Math.floor((currentUTC - startUTC) / 86400000);

    if (difference < 0) return 0;

    return (difference % 7) + 1;
}

// Load saved workout completion records
async function loadWorkoutProgress(userId) {
    try {
        const workoutRef = collection(
            db,
            "users",
            userId,
            "completedWorkouts"
        );

        const snapshot = await getDocs(workoutRef);

        completedWorkoutIds.clear();

        let totalCompleted = 0;
        let todayCompleted = false;

        snapshot.forEach((workoutDoc) => {
            const data = workoutDoc.data();

            // Only count records from the new weekly workout system
            if (data.workoutDay) {
                completedWorkoutIds.add(workoutDoc.id);
                totalCompleted++;

                if (data.date === getTodayDate()) {
                    todayCompleted = true;
                }
            }
        });

        if (completedWorkoutCount) {
            completedWorkoutCount.textContent = totalCompleted;
        }

        if (workoutProgressBar) {
            workoutProgressBar.style.width = todayCompleted ? "100%" : "0%";
        }

        if (workoutProgressText) {
            workoutProgressText.textContent = todayCompleted
                ? "Today's workout completed! Great job!"
                : "Complete today's workout to track your progress.";
        }

    } catch (error) {
        console.error("Workout progress error:", error);
    }
}

// Display Monday to Sunday

function renderWorkoutWeek() {

    if (!workoutWeekDays) return;

    const today = workoutDateFromKey(getTodayDate());

    workoutWeekDays.innerHTML = "";

    // Show today + next 6 days
    for (let index = 0; index < 7; index++) {

        const date = new Date(today);
        date.setDate(today.getDate() + index);

        const dayName = weekDayNames[
            (date.getDay() + 6) % 7
        ];

        const dateKey = workoutDateKey(date);
        const workoutDay = getWorkoutDayNumber(date);
        const planDay = weeklyWorkoutPlan[workoutDay - 1];

        const isSelected = dateKey === selectedWorkoutDate;
        const isToday = dateKey === getTodayDate();

        const isCompleted = completedWorkoutIds.has(
            `${dateKey}_day${workoutDay}`
        );

        const button = document.createElement("button");

        button.type = "button";
        button.className = "workout-week-day";

        if (isSelected) button.classList.add("active");
        if (isToday) button.classList.add("today");
        if (isCompleted) button.classList.add("completed");

        button.dataset.date = dateKey;
        // Only today's workout can be opened
        button.disabled = !isToday;

        button.innerHTML = `
            <span>${dayName.slice(0, 3)}</span>
            <strong>${date.getDate()}</strong>
            <small>${planDay ? planDay.category : "Recovery"}</small>
            ${isCompleted ? "<span>✓</span>" : ""}
        `;

        workoutWeekDays.appendChild(button);
    }
}

// Initialize the personalized workout plan

async function initializeWorkoutPlan() {
    const user = auth.currentUser;

    if (!user) return;

    try {
        const planRef = doc(
            db,
            "users",
            user.uid,
            "workoutPlans",
            "current"
        );

        const planSnap = await getDoc(planRef);

        const WORKOUT_PLAN_VERSION = 2;

        const savedPlan = planSnap.exists()
            ? planSnap.data()
            : null;

        // Load existing plan only if version is current
        if (
            savedPlan &&
            savedPlan.version === WORKOUT_PLAN_VERSION &&
            Array.isArray(savedPlan.plan)
        ) {
            weeklyWorkoutPlan = savedPlan.plan;

        } else {

            // Generate updated personalized workout plan
            weeklyWorkoutPlan = generateWeeklyWorkout(userData);

            // Save updated plan in Firebase
            await setDoc(
                planRef,
                {
                    version: WORKOUT_PLAN_VERSION,
                    plan: weeklyWorkoutPlan,
                    createdAt: savedPlan?.createdAt || serverTimestamp(),
                    updatedAt: serverTimestamp()
                },
                { merge: true }
            );
        }

        selectedWorkoutDate = getTodayDate();

        renderWorkoutWeek();
        renderSelectedWorkoutDay();

        // Always use female trainer
        initTrainer3D("female");

    } catch (error) {
        console.error("Workout Plan Error:", error);
        alert("Unable to load your workout plan. Please try again.");
    }
}

lucide.createIcons();



// ==========================================
// SIDEBAR PAGE NAVIGATION
// ==========================================

const sidebarLinks = document.querySelectorAll(".sidebar-link");
const dashboardPages = document.querySelectorAll(".dashboard-page");

sidebarLinks.forEach(link => {

    link.addEventListener("click", () => {

        const targetPage = link.dataset.page;

        // Hide all dashboard pages
        dashboardPages.forEach(page => {
            page.classList.remove("active");
        });

        // Remove active state from sidebar links
        sidebarLinks.forEach(item => {
            item.classList.remove("active");
        });

        // Show selected page
        document.getElementById(targetPage)?.classList.add("active");

        // Highlight selected sidebar link
        link.classList.add("active");

        // Reset scroll position to top
        window.scrollTo({
            top: 0,
            behavior: "instant"
        });

        // Reset dashboard scroll if it has its own scrollbar
        document.querySelector(".dashboard-main").scrollTop = 0;

    });

});

// ==========================================
// NUTRIFLOW LOGO → MAIN DASHBOARD
// ==========================================

const sidebarLogo = document.querySelector(".sidebar-logo");

sidebarLogo.addEventListener("click", function () {

    // Hide all dashboard pages
    dashboardPages.forEach(page => {
        page.classList.remove("active");
    });

    // Open Dashboard Home
    document.getElementById("dashboardHome").classList.add("active");

    // Reset sidebar active links
    sidebarLinks.forEach(link => {
        link.classList.remove("active");
    });

    // Highlight Dashboard
    document.querySelector(
        '.sidebar-link[data-page="dashboardHome"]'
    ).classList.add("active");

    // Scroll to top
    window.scrollTo({
        top: 0,
        behavior: "instant"
    });

    document.querySelector(".dashboard-main").scrollTop = 0;

});

// ==========================================
// RESET DATA WHEN ACCOUNT CHANGES
// ==========================================

function resetNutriFlowSession() {

    // Reset onboarding/profile data
    Object.assign(userData, {
        name: "",
        motivation: [],
        motivationOther: "",
        gender: "",
        age: "",
        height: "",
        weight: "",
        goalWeight: "",
        goal: "",
        activityLevel: "",
        fitnessExperience: "",
        timeline: "",
        healthConditions: [],
        healthOther: "",
        foodPreference: "",
        allergies: [],
        allergyOther: "",
        workoutStartDate: ""
    });

    currentUserGender = "";

    // Reset diet data
    selectedMeals = [];
    eatenMeals = [];
    currentDietGenerated = false;
    currentMealOptions = [];
    currentDietMeta = null;
    currentDietProfile = null;

    dailyCaloriesTarget = 2000;

    updateMacroTargets(2000);

// Reset nutrition tracker display
updateNutritionTracker();

   if (dietPlanContainer) {
    dietPlanContainer.innerHTML = `
        <p class="diet-placeholder">
            Click "Generate My Diet Plan" to create your personalized meals.
        </p>
    `;
}

if (dietTarget) {
    dietTarget.textContent =
        "Your daily calorie target will appear here.";
}

    if (generateDiet) {
        generateDiet.disabled = false;
        generateDiet.textContent = "Generate My Diet Plan →";
    }

    // Reset water data
    glassesConsumed = 0;

    if (typeof updateWaterTracker === "function") {
        updateWaterTracker();
    }

    // Reset workout data
    weeklyWorkoutPlan = [];
    selectedWorkoutDate = getTodayDate();
    completedWorkoutIds.clear();

    if (completedWorkoutCount) {
        completedWorkoutCount.textContent = "0";
    }

    if (workoutProgressBar) {
        workoutProgressBar.style.width = "0%";
    }

    if (workoutProgressText) {
        workoutProgressText.textContent =
            "Complete today's workout to track your progress.";
    }

    if (workoutWeekDays) {
        workoutWeekDays.innerHTML = "";
    }

    if (workoutExerciseGrid) {
        workoutExerciseGrid.innerHTML = "";
    }
}

/* ==============================
   NUTRIFLOW THEME TOGGLE
============================== */

const themeToggle = document.getElementById("themeToggle");

// Load saved theme
const savedTheme = localStorage.getItem("nutriflowTheme");

if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");

    if (themeToggle) {
        themeToggle.checked = true;
    }
}

// PASSWORD SHOW / HIDE

const passwordInput = document.getElementById("authPassword");
const togglePassword = document.getElementById("togglePassword");

togglePassword?.addEventListener("click", function () {

    const isPasswordHidden = passwordInput.type === "password";

    passwordInput.type = isPasswordHidden ? "text" : "password";

    this.innerHTML = isPasswordHidden
        ? '<i data-lucide="eye-off"></i>'
        : '<i data-lucide="eye"></i>';

    lucide.createIcons();
});