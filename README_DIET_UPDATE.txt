NUTRIFLOW DIET INTEGRATION UPDATE

Files included:
- app.js
- dietEngine.js
- mealData.js

INSTALLATION
1. Close the NutriFlow dev server.
2. Make a backup copy of your existing app.js, dietEngine.js and mealData.js.
3. Copy these three files into the main NutriFlow project folder (the same folder as index.html and firebase.js).
4. Overwrite the old three files when Windows asks.
5. Open CMD in the NutriFlow folder and run: npm run dev

WHAT IS INCLUDED
- Weight Loss and Weight Gain.
- Age groups: 18-30, 31-50 and 50+ only.
- Vegetarian and Non-Vegetarian source sections.
- Original meal wording and portion descriptions extracted from your supplied PDF.
- 8 core meals and 6 replacements per category wherever the source contains that category.
- Replace Meal now selects from the replacement list and cycles through replacements.
- Meal-eaten and replacement selections save to and restore from Firebase dailyNutrition.
- Strict BP/heart/kidney-care wording changes chaat masala to lemon, black pepper, or roasted cumin and salt wording to minimal/no added salt.

SOURCE LIMITATIONS PRESERVED
- The PDF does not contain nutrition values for each meal. The app does not invent calories, protein, carbs or fats; those tracker values show as not provided.
- The PDF does not contain a Dinner category for Weight Gain / 18-30 / Vegetarian. The app shows a note instead of inventing meals.
- Allergy filtering is keyword-based and cannot guarantee safety or prevent cross-contact. Always verify ingredients and packaged-food labels.

Workout files are not included in this update and were not modified.
