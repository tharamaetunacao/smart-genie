import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import { supabase } from "../supabaseClient";
import { motion } from "framer-motion";

export default function CreateProfile() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [user, setUser] = useState(null); // ✅ defines user and setUser
  const [loading, setLoading] = useState(true);
  const [carbsNeeded, setCarbsNeeded] = useState(null);
  const [birthDay, setBirthDay] = useState("");
  const [goalDays, setGoalDays] = useState(30); // e.g., 30 days to reach goal

  // Form state
  const [fullName, setFullName] = useState("");
  const [gender, setGender] = useState("");
  const [birthMonth, setBirthMonth] = useState("");
  const [birthYear, setBirthYear] = useState("");
  const [heightUnit, setHeightUnit] = useState("cm");
  const [heightCm, setHeightCm] = useState("");
  const [heightFt, setHeightFt] = useState("");
  const [heightIn, setHeightIn] = useState("");
  const [weightUnit, setWeightUnit] = useState("kg");
  const [weight, setWeight] = useState("");
  const [activityLevel, setActivityLevel] = useState("");
  const [mealsPerDay, setMealsPerDay] = useState(3);
  const [goalOptions] = useState([
    "Weight loss",
    "Improve physical health",
    "Boost energy",
    "Managing stress",
    "Optimized athletic performance",
    "Eating a balanced diet",
  ]);
  const [goals, setGoals] = useState([]);
  const [eatingStyles] = useState([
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
  ]);
  const [selectedStyle, setSelectedStyle] = useState("");
  const [allergenCategories] = useState([
    { name: "Meat", items: ["Beef", "Pork", "Chicken", "Turkey"] },
    { name: "Seafood", items: ["Fish", "Shellfish", "Shrimp", "Crab"] },
    { name: "Dairy", items: ["Milk", "Cheese", "Butter", "Yogurt"] },
  ]);
  const [selectedAllergens, setSelectedAllergens] = useState([]);
  const [healthOptions] = useState([
    "Diabetes",
    "High blood pressure",
    "Heart disease",
    "Kidney Disease",
  ]);
  const [healthConditions, setHealthConditions] = useState([]);
  const [activityOptions] = useState([
    "Sedentary",
    "Lightly active",
    "Moderately active",
    "Very active",
  ]);

  const [age, setAge] = useState(null);
  const [bmi, setBmi] = useState(null);
  const [calorieNeeds, setCalorieNeeds] = useState(null);
  const [fatsNeeded, setFatsNeeded] = useState(null);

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

  // Toggle functions
  const toggleItem = (item, array, setArray) => {
    if (array.includes(item)) setArray(array.filter((i) => i !== item));
    else setArray([...array, item]);
  };

  const toggleAllergen = (item) => {
    setSelectedAllergens((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const selectAllInCategory = (categoryName) => {
    const category = allergenCategories.find((c) => c.name === categoryName);
    if (!category) return;
    const allSelected = category.items.every((i) =>
      selectedAllergens.includes(i)
    );
    if (allSelected) {
      setSelectedAllergens((prev) =>
        prev.filter((i) => !category.items.includes(i))
      );
    } else {
      setSelectedAllergens((prev) => [
        ...new Set([...prev, ...category.items]),
      ]);
    }
  };

  // Calculate age, BMI, calories, fats
  useEffect(() => {
    const checkUser = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          setUser(null);
          setLoading(false);
          return;
        }

        setUser(user);

        const { data: profile, error } = await supabase
          .from("health_profiles")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle();

        if (error) {
          console.error("Fetch error:", error.message);
        } else if (profile) {
          navigate("/personaldashboard", { replace: true });
          return;
        }

        // User exists but no profile yet
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };

    checkUser();
  }, [navigate]);

  // Calculate derived values whenever input changes
  useEffect(() => {
    if (
      birthYear &&
      ((heightUnit === "cm" && heightCm) || (heightUnit === "ft" && heightFt))
    ) {
      // Convert height to cm if needed
      let heightInCm = heightCm;
      if (heightUnit === "ft") {
        const ft = parseFloat(heightFt) || 0;
        const inch = parseFloat(heightIn) || 0;
        heightInCm = ft * 30.48 + inch * 2.54;
      }

      // Convert weight to kg if needed
      let weightInKg = weight;
      if (weightUnit === "lbs") {
        weightInKg = weight / 2.20462;
      }

      // Calculate age
      const calculatedAge = new Date().getFullYear() - parseInt(birthYear, 10);

      if (calculatedAge >= 15) {
        setAge(calculatedAge);

        // Calculate BMI
        const bmiValue = weightInKg / (heightInCm / 100) ** 2;
        setBmi(Math.round(bmiValue * 100) / 100);

        // Estimate calories
        const calories = Math.round(25 * weightInKg);
        setCalorieNeeds(calories);

        // Default macro percentages
        let proteinPerc = 0.25,
          fatPerc = 0.3,
          carbPerc = 0.45;

        // Adjust percentages based on user goals
        if (goals.some((g) => g.toLowerCase().includes("weight loss"))) {
          proteinPerc = 0.3;
          fatPerc = 0.25;
          carbPerc = 0.45;
        } else if (
          goals.some((g) => g.toLowerCase().includes("optimized athletic"))
        ) {
          proteinPerc = 0.35;
          fatPerc = 0.3;
          carbPerc = 0.35;
        }

        // Calculate grams
        const fatGrams = Math.round((calories * fatPerc) / 9);
        const carbGrams = Math.round((calories * carbPerc) / 4);

        setFatsNeeded(fatGrams);
        setCarbsNeeded(carbGrams);
      } else {
        // Age below 15: reset state and alert user
        setAge(null);
        setBmi(null);
        setCalorieNeeds(null);
        setFatsNeeded(null);
        setCarbsNeeded(null);

        alert("You must be at least 15 years old to use this calculator.");
      }
    } else {
      setAge(null);
      setBmi(null);
      setCalorieNeeds(null);
      setFatsNeeded(null);
      setCarbsNeeded(null);
    }
  }, [birthYear, heightCm, heightFt, heightUnit, weight, weightUnit, goals]);

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          height: "100vh",
          gap: "1rem",
        }}
      >
        {/* Spinner */}
        <div
          style={{
            border: "4px solid #f3f3f3",
            borderTop: "4px solid #3498db",
            borderRadius: "50%",
            width: "50px",
            height: "50px",
            animation: "spin 1s linear infinite",
          }}
        ></div>

        {/* Alert */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.5 }}
          style={{
            padding: "0.5rem 1rem",
            background: "#ffeeba",
            color: "#856404",
            borderRadius: "8px",
            border: "1px solid #ffeeba",
          }}
        >
          Checking Profile
        </motion.div>

        {/* Spinner animation */}
        <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
      </div>
    );
  }

  // Step validation
  const isStepValid = () => {
    switch (step) {
      case 1:
        return fullName.trim() !== "";
      case 2:
        return gender !== "";
      case 3:
        return birthMonth !== "" && birthYear !== "";
      case 4:
        return true; // goals optional
      case 5:
        return true;
      case 6:
        return true; // allergens optional
      case 7:
        return true; // health conditions optional
      case 8:
        return activityLevel !== "";
      case 9:
        return heightUnit === "cm" ? heightCm : heightFt && heightIn;
      case 10:
        return weight !== "";
      case 11:
        return mealsPerDay !== "";
      case 12:
        return goalDays !== "";
      default:
        return false;
    }
  };

  // Convert units
  const getHeightInCm = () => {
    if (heightUnit === "cm") return parseFloat(heightCm);
    return parseFloat(heightFt) * 30.48 + parseFloat(heightIn) * 2.54;
  };

  const getWeightInKg = () => {
    if (weightUnit === "kg") return parseFloat(weight);
    return parseFloat(weight) * 0.453592;
  };

  // Navigation
  const handleBack = () => {
    if (step > 1) setStep(step - 1);
    else navigate(-1);
  };

  const handleContinue = async () => {
    if (!isStepValid()) return;

    if (step < 12) {
      setStep(step + 1);
      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      alert("Please login first");
      navigate("/login"); // redirect to login page
      return;
    }

    const birthday =
      birthYear && birthMonth ? `${birthYear}-${birthMonth}-01` : null;

    const { data, error } = await supabase.from("health_profiles").insert([
      {
        user_id: user.id,
        full_name: fullName,
        birthday,
        gender,
        height_cm: getHeightInCm(),
        weight_kg: getWeightInKg(),
        activity_level: activityLevel,
        goal: goals.join(", "),
        eating_style: selectedStyle,
        meals_per_day: 3,
        allergens: selectedAllergens,
        health_conditions: healthConditions,
        age,
        bmi,
        calorie_needs: calorieNeeds,
        fats_needed: fatsNeeded,
      },
    ]);

    if (error) console.error("❌ Error inserting profile:", error.message);
    else navigate("/personaldashboard");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-white to-blue-200 flex items-center justify-center px-4 py-4">
      <div className="bg-white w-[375px] min-h-[667px] rounded-2xl shadow-2xl pt-5 px-4 pb-6 relative flex flex-col">
        <button
          onClick={handleBack}
          className="absolute top-4 left-4 text-violet-600"
        >
          <FiArrowLeft size={24} />
        </button>

        <p className="text-sm text-gray-500 text-center mb-2">
          Step {step} of 10
        </p>

        <div className="mt-2 flex flex-col items-center flex-grow gap-4 w-full">
          {/* Step 1: Name */}
          {step === 1 && (
            <>
              <h2 className="text-xl font-bold text-center">
                Hey there! What should we call you?
              </h2>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="pt-20 border-b-2 border-gray-300 focus:border-gray-500 w-full text-center text-lg outline-none transition duration-200"
                placeholder="Enter your name"
              />
            </>
          )}

          {/* Step 2: Gender */}
          {step === 2 && (
            <>
              <h2 className="text-xl font-bold text-center">
                What is your biological sex?
              </h2>
              <div className="flex flex-col gap-4">
                {["Male", "Female"].map((option) => (
                  <button
                    key={option}
                    onClick={() => setGender(option)}
                    className={`w-[100px] py-3 rounded-xl text-lg ${
                      gender === option
                        ? "bg-violet-600 text-white"
                        : "bg-gray-100"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </>
          )}

          {/* Step 3: Birthday */}
          {step === 3 && (
            <>
              <h2 className="text-xl font-bold text-center">
                When is your birthday?
              </h2>
              <div className="flex gap-2 justify-center mt-4">
                {/* Day Selector */}
                <select
                  value={birthDay}
                  onChange={(e) => setBirthDay(e.target.value)}
                  className="p-3 border rounded-lg"
                >
                  <option value="">Day</option>
                  {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>

                {/* Month Selector */}
                <select
                  value={birthMonth}
                  onChange={(e) => setBirthMonth(e.target.value)}
                  className="p-3 border rounded-lg"
                >
                  <option value="">Month</option>
                  {months.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>

                {/* Year Selector */}
                <select
                  value={birthYear}
                  onChange={(e) => setBirthYear(e.target.value)}
                  className="p-3 border rounded-lg"
                >
                  <option value="">Year</option>
                  {years.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          {/* Step 4: Goal */}
          {step === 4 && (
            <>
              <h2 className="text-xl font-bold text-center">
                What are you hoping to accomplish with your meals?
              </h2>
              <div className="flex flex-col gap-2 w-full">
                {goalOptions.map((g) => (
                  <div
                    key={g}
                    onClick={() => toggleItem(g, goals, setGoals)}
                    className={`p-4 rounded-xl cursor-pointer border ${
                      goals.includes(g)
                        ? "bg-violet-600 text-white border-violet-600"
                        : "bg-white border-gray-200 hover:bg-violet-100"
                    }`}
                  >
                    {g}
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Step 5: Eating style */}
          {step === 5 && (
            <>
              <h2 className="text-xl font-bold text-center">
                How would you describe your eating style?
              </h2>
              <div className="flex flex-col gap-2 w-full">
                {eatingStyles.map((style) => (
                  <div
                    key={style.name}
                    onClick={() => setSelectedStyle(style.name)}
                    className={`p-4 rounded-xl cursor-pointer border ${
                      selectedStyle === style.name
                        ? "bg-violet-600 text-white border-violet-600"
                        : "bg-white border-gray-200 hover:bg-violet-100"
                    }`}
                  >
                    <h3 className="font-semibold">{style.name}</h3>
                    <p className="text-xs">{style.description}</p>
                    <p className="text-xs">{style.breakdown}</p>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Step 6: Allergens */}
          {step === 6 && (
            <>
              <h2 className="text-xl font-bold text-center">
                Let us know your allergens
              </h2>
              <div className="flex flex-col gap-4 w-full max-h-[300px] ">
                {allergenCategories.map((cat) => (
                  <div key={cat.name}>
                    <div
                      className="flex justify-between items-center cursor-pointer mb-1"
                      onClick={() => selectAllInCategory(cat.name)}
                    >
                      <h3 className="font-semibold">{cat.name}</h3>
                      <span className="text-violet-600 text-sm hover:underline">
                        {cat.items.every((i) => selectedAllergens.includes(i))
                          ? "Deselect all"
                          : "Select all"}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {cat.items.map((item) => (
                        <label
                          key={item}
                          className={`flex items-center gap-2 px-3 py-2 border rounded-xl cursor-pointer ${
                            selectedAllergens.includes(item)
                              ? "bg-violet-100 border-violet-300"
                              : "bg-white border-gray-200 hover:border-violet-300"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={selectedAllergens.includes(item)}
                            onChange={() => toggleAllergen(item)}
                            className="accent-violet-600"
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

          {/* Step 7: Health conditions */}
          {step === 7 && (
            <>
              <h2 className="text-xl font-bold text-center">
                Do you have any health conditions?
              </h2>
              <div className="flex flex-col gap-2 w-full">
                {healthOptions.map((cond) => (
                  <div
                    key={cond}
                    onClick={() =>
                      toggleItem(cond, healthConditions, setHealthConditions)
                    }
                    className={`p-4 rounded-xl cursor-pointer border ${
                      healthConditions.includes(cond)
                        ? "bg-violet-600 text-white border-violet-600"
                        : "bg-white border-gray-200 hover:bg-violet-100"
                    }`}
                  >
                    {cond}
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Step 8: Activity */}
          {step === 8 && (
            <>
              <h2 className="text-xl font-bold text-center">
                How active are you?
              </h2>
              <div className="flex flex-col gap-2 w-full">
                {activityOptions.map((lvl) => (
                  <div
                    key={lvl}
                    onClick={() => setActivityLevel(lvl)}
                    className={`p-4 rounded-xl cursor-pointer border ${
                      activityLevel === lvl
                        ? "bg-violet-600 text-white border-violet-600"
                        : "bg-white border-gray-200 hover:bg-violet-100"
                    }`}
                  >
                    {lvl}
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Step 9: Height */}
          {step === 9 && (
            <>
              <h2 className="text-xl font-bold text-center">
                What's your height?
              </h2>
              <div className="flex justify-center gap-4 mt-4">
                <button
                  onClick={() => setHeightUnit("cm")}
                  className={`px-4 py-2 rounded-full border ${
                    heightUnit === "cm"
                      ? "bg-violet-600 text-white border-violet-600"
                      : "bg-white border-gray-300 hover:bg-violet-100"
                  }`}
                >
                  cm
                </button>
                <button
                  onClick={() => setHeightUnit("ft")}
                  className={`px-4 py-2 rounded-full border ${
                    heightUnit === "ft"
                      ? "bg-violet-600 text-white border-violet-600"
                      : "bg-white border-gray-300 hover:bg-violet-100"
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
                  className="border-b-2 w-full text-center text-lg outline-none pt-20 mt-4"
                />
              ) : (
                <div className="flex gap-2 justify-center mt-4">
                  <input
                    type="number"
                    value={heightFt}
                    onChange={(e) => setHeightFt(e.target.value)}
                    placeholder="ft"
                    className="w-20 border-b-2 text-center text-lg outline-none"
                  />
                  <input
                    type="number"
                    value={heightIn}
                    onChange={(e) => setHeightIn(e.target.value)}
                    placeholder="in"
                    className="w-20 border-b-2 text-center text-lg outline-none"
                  />
                </div>
              )}
            </>
          )}

          {/* Step 10: Weight */}
          {step === 10 && (
            <>
              <h2 className="text-xl font-bold text-center">
                What's your weight?
              </h2>
              <div className="flex justify-center gap-4 mt-4">
                <button
                  onClick={() => setWeightUnit("kg")}
                  className={`px-4 py-2 rounded-full border ${
                    weightUnit === "kg"
                      ? "bg-violet-600 text-white border-violet-600"
                      : "bg-white border-gray-300 hover:bg-violet-100"
                  }`}
                >
                  kg
                </button>
                <button
                  onClick={() => setWeightUnit("lbs")}
                  className={`px-4 py-2 rounded-full border ${
                    weightUnit === "lbs"
                      ? "bg-violet-600 text-white border-violet-600"
                      : "bg-white border-gray-300 hover:bg-violet-100"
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
                className="border-b-2 w-full text-center text-lg outline-none pt-20 mt-4"
              />
            </>
          )}
          {step === 11 && (
            <>
              <h2 className="text-xl font-bold text-center text-gray-800">
                How many meals do you eat per day?
              </h2>
              <p className="text-gray-600 text-sm text-center mb-4">
                This helps us plan your daily nutrition.
              </p>
              <div className="flex justify-center gap-4">
                {[2, 3, 4, 5, 6].map((num) => (
                  <button
                    key={num}
                    onClick={() => setMealsPerDay(num)}
                    className={`px-6 py-3 rounded-xl text-lg font-medium border ${
                      mealsPerDay === num
                        ? "bg-violet-600 text-white border-violet-600"
                        : "bg-white border-gray-200 hover:bg-violet-100"
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </>
          )}
          {step === 12 && (
            <>
              <h2 className="text-xl font-bold text-center text-gray-800">
                How many meals do you eat per day?
              </h2>
              <p className="text-gray-600 text-sm text-center mb-4">
                This helps us plan your daily nutrition.
              </p>
              <div className="flex justify-center gap-4">
                <label className="font-medium">Timeframe (days):</label>
                <input
                  type="number"
                  min={1}
                  value={goalDays}
                  onChange={(e) => setGoalDays(Number(e.target.value))}
                  className="border rounded-lg px-2 py-1 w-20"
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
            {step < 10 ? "Continue" : "Finish"}
          </button>
        </div>
      </div>
    </div>
  );
}
