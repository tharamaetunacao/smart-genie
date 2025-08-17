import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import { calculateHealth } from "../utils/calculateHealth";
import "../index.css";
import { generateNutritionProtocol } from "../utils/generateNutritionProtocol";
import { supabase } from "../supabaseClient";

export default function CreateProfile() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [gender, setGender] = useState("");
  const [birthMonth, setBirthMonth] = useState("");
  const [birthYear, setBirthYear] = useState("");
  const [goals, setGoals] = useState([]);
  const [selectedStyle, setSelectedStyle] = useState(null);
  const [selectedAllergens, setSelectedAllergens] = useState([]);
  const [healthConditions, setHealthConditions] = useState([]);
  const [activityLevel, setActivityLevel] = useState("");
  const [weight, setWeight] = useState("");
  const [heightUnit, setHeightUnit] = useState("cm");
  const [heightCm, setHeightCm] = useState("");
  const [heightFt, setHeightFt] = useState("");
  const [heightIn, setHeightIn] = useState("");
  const [healthResults, setHealthResults] = useState(null);
  const [weightUnit, setWeightUnit] = useState("kg");
  const [ageError, setAgeError] = useState(null);
  const [age, setAge] = useState(null);

  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const years = Array.from(
    { length: 100 },
    (_, i) => `${new Date().getFullYear() - i}`
  );

  const goalOptions = [
    "Weight loss",
    "Improve physical health",
    "Boost energy",
    "Managing stress",
    "Optimized athletic performance",
    "Eating a balanced diet",
  ];

  const eatingStyles = [
    {
      name: "Balanced",
      description: "Carbs, protein, and fats in moderation.",
      breakdown: "Protein: 25%, Fat: 30%, Carbs: 45%",
    },
    {
      name: "Keto",
      description: "High fat, very low carb.",
      breakdown: "Protein: 20%, Fat: 75%, Carbs: 5%",
    },
    {
      name: "Low Carb",
      description: "Less carbs, more protein and fats.",
      breakdown: "Protein: 30%, Fat: 45%, Carbs: 25%",
    },
    {
      name: "High Protein",
      description: "Boost muscle with more protein.",
      breakdown: "Protein: 40%, Fat: 30%, Carbs: 30%",
    },
  ];

  const allergenCategories = [
    { name: "Meat", items: ["Beef", "Pork", "Chicken", "Turkey"] },
    { name: "Seafood", items: ["Fish", "Shellfish", "Shrimp", "Crab"] },
    { name: "Dairy", items: ["Milk", "Cheese", "Butter", "Yogurt"] },
  ];

  const healthOptions = [
    "Diabetes",
    "High blood pressure",
    "Heart disease",
    "None",
  ];
  const activityOptions = [
    "Sedentary",
    "Lightly active",
    "Moderately active",
    "Very active",
  ];

  const toggleItem = (item, stateArray, setState) => {
    if (stateArray.includes(item)) {
      setState(stateArray.filter((i) => i !== item));
    } else {
      setState([...stateArray, item]);
    }
  };

  const toggleAllergen = (item) => {
    setSelectedAllergens((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const selectAllInCategory = (categoryName) => {
    const category = allergenCategories.find(
      (cat) => cat.name === categoryName
    );
    if (!category) return;

    const allSelected = category.items.every((item) =>
      selectedAllergens.includes(item)
    );

    if (allSelected) {
      setSelectedAllergens((prev) =>
        prev.filter((item) => !category.items.includes(item))
      );
    } else {
      setSelectedAllergens((prev) => [
        ...new Set([...prev, ...category.items]),
      ]);
    }
  };
  const isStepValid = () => {
    if (step === 1) return name.trim() !== "";
    if (step === 2) return !!gender;
    if (step === 3) return birthMonth !== "" && birthYear !== "";
    if (step === 4) return goals.length >= 0;
    if (step === 5) return eatingStyles.length >= 0;
    if (step === 6) return allergenCategories.length >= 0;
    if (step === 7) return healthOptions.length > 0;
    if (step === 8) return !!activityLevel;
    if (step === 9) return heightCm > 0 || (heightFt > 0 && heightIn >= 0);
    if (step === 10)
      return weight > 0 && (heightCm > 0 || (heightFt > 0 && heightIn >= 0));
    return true;
  };

  const handleContinue = async (e) => {
    e.preventDefault();

    if (!healthResults) {
      console.warn(
        "⚠️ healthResults is undefined or null. Cannot insert profile."
      );
      return;
    }

    const { data, error } = await supabase.from("profiles").insert([
      {
        name,
        gender,
        birth_month: birthMonth,
        birth_year: birthYear,
        goals,
        eating_style: selectedStyle,
        allergens: selectedAllergens,
        health_conditions: healthConditions,
        activity_level: activityLevel,
        height_unit: heightUnit,
        height_cm: heightCm ? parseFloat(heightCm) : null,
        height_ft: heightFt ? parseFloat(heightFt) : null,
        height_in: heightIn ? parseFloat(heightIn) : null,
        weight_unit: weightUnit,
        weight: weight ? parseFloat(weight) : null,
        age: healthResults.age,
        bmi: healthResults.bmi,
        calories_needed: healthResults.calories,
      },
    ]);

    if (error) {
      console.error("❌ Error inserting profile:", error.message);
      return;
    }

    console.log("✅ Profile inserted successfully!", data);
  };

  const handleBack = () => {
    if (step === 11) {
      setHealthResults(null); // Clear summary data
      setStep(10); // Go back to the final step
    } else if (step > 1) {
      setStep(step - 1);
    } else {
      navigate(-1);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-white to-blue-200 flex items-center justify-center px-4 py-4">
      <div className="bg-white w-[375px] min-h-[667px] rounded-2xl shadow-2xl pt-5 px-4 pb-6 relative flex flex-col">
        <button
          onClick={handleBack}
          className="absolute top-4 left-4 text-violet-600"
          aria-label="Back"
        >
          <FiArrowLeft size={24} />
        </button>

        <div className="mt-12 flex flex-col items-center flex-grow gap-4">
          {step === 1 && (
            <>
              <h2 className="text-xl font-bold">
                Hey there! What should we call you?
              </h2>
              <p className="text-sm text-center">
                We’re so glad you’ve joined us. Let us know your name to
                personalize your experience!
              </p>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="pt-20 border-b-2 border-gray-300 focus:border-gray-300 w-full text-center text-lg outline-none transition duration-200"
                placeholder="Enter name"
                required
              />
            </>
          )}

          {step === 2 && (
            <>
              <h2 className="text-xl font-bold">
                What is your biological sex?
              </h2>
              <p className="text-sm text-center">
                This helps us provide nutrition and health suggestions that
                better match your body’s needs.
              </p>
              {["Male", "Female"].map((option) => (
                <button
                  key={option}
                  onClick={() => setGender(option)}
                  required
                  className={`w-[250px] py-3 rounded-xl text-lg ${
                    gender === option
                      ? "bg-violet-600 text-white"
                      : "bg-gray-100"
                  }`}
                >
                  {option}
                </button>
              ))}
            </>
          )}

          {step === 3 && (
            <>
              <h2 className="text-xl font-bold text-center text-gray-800">
                When is your birthday?
              </h2>
              <p className="text-sm text-center text-gray-600 mb-4">
                Your age helps us tailor meal plans to your life stage.
              </p>

              <div className="flex flex-col gap-4 w-full mt-4">
                <div className="flex gap-4 justify-center">
                  {/* Month Picker */}
                  <div className="w-1/2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Month
                    </label>
                    <select
                      value={birthMonth}
                      onChange={(e) => setBirthMonth(e.target.value)}
                      className="w-full p-3 border rounded-lg bg-white text-gray-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                    >
                      <option value="">Select Month</option>
                      {months.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Year Picker */}
                  <div className="w-1/2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Year
                    </label>
                    <select
                      value={birthYear}
                      onChange={(e) => setBirthYear(e.target.value)}
                      className="w-full p-3 border rounded-lg bg-white text-gray-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                    >
                      <option value="">Select Year</option>
                      {years.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                {ageError && (
                  <p className="text-red-500 text-sm mt-1">{ageError}</p>
                )}
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <h2 className="text-xl font-bold text-center text-gray-800">
                What are you hoping to accomplish with your meals?
              </h2>
              <p className="text-sm text-center text-gray-600 mb-4">
                One step closer to the best version of you.
              </p>

              <div className="flex flex-col gap-4 w-full">
                {goalOptions.map((goal, index) => (
                  <div
                    key={index}
                    onClick={() => toggleItem(goal, goals, setGoals)}
                    className={`p-4 rounded-xl cursor-pointer border shadow-sm transition-all duration-200 ${
                      goals.includes(goal)
                        ? "bg-violet-600 text-white border-violet-600 scale-105"
                        : "bg-white text-gray-800 border-gray-200 hover:bg-violet-100"
                    }`}
                  >
                    <h3 className="text-sm font-semibold">{goal}</h3>
                  </div>
                ))}
              </div>
            </>
          )}

          {step === 5 && (
            <>
              <h2 className="text-xl font-bold text-center text-gray-800">
                How would you describe your eating style?
              </h2>
              <p className="text-gray-600 text-sm text-center mb-4">
                Your eating style helps us serve better choices. Tell us how you
                eat so we can match your needs.
              </p>
              <div className="flex flex-col gap-4 w-full mt-2">
                {eatingStyles.map((style, index) => (
                  <div
                    key={index}
                    onClick={() => setSelectedStyle(style.name)}
                    className={`p-4 rounded-xl cursor-pointer border shadow-sm transition-all duration-200 ${
                      selectedStyle === style.name
                        ? "bg-violet-600 text-white border-violet-600 scale-105"
                        : "bg-white text-gray-800 border-gray-200 hover:bg-violet-100"
                    }`}
                  >
                    <h3 className="text-sm font-semibold">{style.name}</h3>
                    <p className="text-xs mt-1">{style.description}</p>
                    <p className="text-xs mt-2 text-gray-500">
                      {style.breakdown}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}

          {step === 6 && (
            <>
              <h2 className="text-xl font-bold text-center text-gray-800">
                Let us know your allergens
              </h2>
              <p className="text-gray-600 text-sm text-center mb-4">
                Sensitive to something? We've got your back.
              </p>
              <div className="flex flex-col gap-6 w-full max-h-[400px] overflow-y-auto pr-1">
                {allergenCategories.map((category, index) => (
                  <div key={index} className="border-b pb-2">
                    <div
                      className="flex items-center justify-between cursor-pointer mb-2"
                      onClick={() => selectAllInCategory(category.name)}
                    >
                      <h3 className="text-md font-semibold text-gray-800">
                        {category.name}
                      </h3>
                      <span className="text-sm text-violet-600 hover:underline">
                        {category.items.every((item) =>
                          selectedAllergens.includes(item)
                        )
                          ? "Deselect all"
                          : "Select all"}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {category.items.map((item, itemIndex) => (
                        <label
                          key={itemIndex}
                          className={`flex items-center px-3 py-2 rounded-xl text-sm font-medium border cursor-pointer transition-colors ${
                            selectedAllergens.includes(item)
                              ? "bg-violet-100 border-violet-300"
                              : "bg-white border-gray-200 hover:border-violet-300"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={selectedAllergens.includes(item)}
                            onChange={() => toggleAllergen(item)}
                            className="accent-violet-600 mr-2"
                          />
                          {item}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {step === 7 && (
            <>
              <h2 className="text-xl font-bold text-center text-gray-800">
                Do you have any health conditions?
              </h2>
              <p className="text-gray-600 text-sm text-center mb-4">
                This helps us personalize your nutrition plan.
              </p>

              <div className="flex flex-col gap-4 w-full">
                {healthOptions.map((condition, index) => (
                  <div
                    key={index}
                    onClick={() =>
                      toggleItem(
                        condition,
                        healthConditions,
                        setHealthConditions
                      )
                    }
                    className={`p-4 rounded-xl cursor-pointer border shadow-sm transition-all duration-200 ${
                      healthConditions.includes(condition)
                        ? "bg-violet-600 text-white border-violet-600 scale-105"
                        : "bg-white text-gray-800 border-gray-200 hover:bg-violet-100"
                    }`}
                  >
                    <h3 className="text-sm font-semibold">{condition}</h3>
                    <p className="text-xs mt-1 text-gray-500">
                      {condition === "Diabetes" &&
                        "Helps manage blood sugar through proper meal timing and content."}
                      {condition === "High blood pressure" &&
                        "Focus on low-sodium, heart-friendly meals."}
                      {condition === "Heart disease" &&
                        "Balanced fats and fiber for cardiovascular support."}
                      {condition === "None" &&
                        "No existing conditions, great! We’ll keep you optimized."}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}

          {step === 8 && (
            <>
              <h2 className="text-xl font-bold text-center text-gray-800">
                How active are you?
              </h2>
              <p className="text-gray-600 text-sm text-center mb-4">
                This helps us understand your energy needs and suggest proper
                meal timing.
              </p>

              <div className="flex flex-col gap-4 w-full">
                {activityOptions.map((level, index) => (
                  <div
                    key={index}
                    onClick={() => setActivityLevel(level)}
                    className={`p-4 rounded-xl cursor-pointer border shadow-sm transition-all duration-200 ${
                      activityLevel === level
                        ? "bg-violet-600 text-white border-violet-600 scale-105"
                        : "bg-white text-gray-800 border-gray-200 hover:bg-violet-100"
                    }`}
                  >
                    <h3 className="text-sm font-semibold">{level}</h3>
                    <p className="text-xs mt-1 text-gray-300">
                      {level === "Sedentary" &&
                        "Little to no exercise, mostly sitting (e.g., desk job)."}
                      {level === "Lightly active" &&
                        "Light exercise 1–3 days/week (e.g., walking, yoga)."}
                      {level === "Moderately active" &&
                        "Moderate exercise 3–5 days/week (e.g., gym, cycling)."}
                      {level === "Very active" &&
                        "Hard exercise 6–7 days/week or physical job."}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}

          {step === 9 && (
            <>
              <h2 className="text-xl font-bold text-center text-gray-800">
                What's your height?
              </h2>

              <div className="mt-4 flex flex-col gap-4 w-full">
                <div className="flex justify-center gap-4">
                  <button
                    onClick={() => setHeightUnit("cm")}
                    className={`px-4 py-2 rounded-full text-sm font-medium border ${
                      heightUnit === "cm"
                        ? "bg-violet-600 text-white border-violet-600"
                        : "bg-white text-gray-800 border-gray-300 hover:bg-violet-100"
                    }`}
                  >
                    cm
                  </button>
                  <button
                    onClick={() => setHeightUnit("ft")}
                    className={`px-4 py-2 rounded-full text-sm font-medium border ${
                      heightUnit === "ft"
                        ? "bg-violet-600 text-white border-violet-600"
                        : "bg-white text-gray-800 border-gray-300 hover:bg-violet-100"
                    }`}
                  >
                    ft/in
                  </button>
                </div>

                {heightUnit === "cm" ? (
                  <input
                    type="number"
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                    placeholder="e.g., 170"
                    className="border-b-2 w-full text-center text-lg outline-none pt-20"
                  />
                ) : (
                  <div className="flex gap-2 justify-center">
                    <input
                      type="number"
                      value={heightFt}
                      onChange={(e) => setHeightFt(e.target.value)}
                      placeholder="ft"
                      className="w-20 border-b-2 text-center text-lg outline-none pt-20"
                    />
                    <input
                      type="number"
                      value={heightIn}
                      onChange={(e) => setHeightIn(e.target.value)}
                      placeholder="in"
                      className="w-20 border-b-2 text-center text-lg outline-none pt-20"
                    />
                  </div>
                )}
              </div>
            </>
          )}

          {step === 10 && (
            <>
              <h2 className="text-xl font-bold text-center text-gray-800">
                What's your weight?
              </h2>

              <div className="mt-4 flex flex-col gap-4 w-full">
                <div className="flex justify-center gap-4">
                  <button
                    onClick={() => setWeightUnit("kg")}
                    className={`px-4 py-2 rounded-full text-sm font-medium border ${
                      weightUnit === "kg"
                        ? "bg-violet-600 text-white border-violet-600"
                        : "bg-white text-gray-800 border-gray-300 hover:bg-violet-100"
                    }`}
                  >
                    kg
                  </button>
                  <button
                    onClick={() => setWeightUnit("lbs")}
                    className={`px-4 py-2 rounded-full text-sm font-medium border ${
                      weightUnit === "lbs"
                        ? "bg-violet-600 text-white border-violet-600"
                        : "bg-white text-gray-800 border-gray-300 hover:bg-violet-100"
                    }`}
                  >
                    lbs
                  </button>
                </div>

                <input
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder={`e.g., ${weightUnit === "kg" ? "65" : "143"}`}
                  className="border-b-2 w-full text-center text-lg outline-none pt-20"
                />
              </div>
            </>
          )}
        </div>

        <div className="mt-6">
          <button
            onClick={handleContinue}
            disabled={!isStepValid()}
            className={`mt-6 w-full py-3 rounded-xl font-semibold transition ${
              isStepValid()
                ? "bg-violet-600 text-white hover:bg-violet-700"
                : "bg-gray-300 text-gray-500 cursor-not-allowed"
            }`}
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
