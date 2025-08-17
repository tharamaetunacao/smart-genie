import React, { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";

export default function PersonalDashboard() {
  const [profile, setProfile] = useState(null);
  const [view, setView] = useState("nutrition-protocol");
  const [nutritionAdvice, setNutritionAdvice] = useState([]);
  const [dishes, setDishes] = useState([]);
  const [showAddMealForm, setShowAddMealForm] = useState(false);
  const [selectedMealType, setSelectedMealType] = useState("Breakfast");
  const [selectedDishId, setSelectedDishId] = useState("");
  const [dishSearch, setDishSearch] = useState("");
  const [mealLog, setMealLog] = useState([]);
  const [mealFilter, setMealFilter] = useState("today");
  const [customDate, setCustomDate] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfileAndMeals = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      // 1️⃣ Fetch profile
      const { data: profileData, error: profileError } = await supabase
        .from("health_profiles")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (!profileError && profileData) {
        setProfile(profileData);
        setNutritionAdvice(getNutritionAdvice(profileData));
      } else {
        console.warn("No profile found for user or error occurred");
        setProfile(null);
        setNutritionAdvice([]); // empty advice
      }

      // 2️⃣ Fetch meal logs
      const { data: mealData, error: mealError } = await supabase
        .from("meal_logs")
        .select("*")
        .eq("user_id", user.id)
        .order("log_date", { ascending: false });

      if (!mealError && mealData) setMealLog(mealData);
    };

    const fetchDishes = async () => {
      const { data, error } = await supabase
        .from("dishinfo")
        .select("id, name, calories")
        .order("name", { ascending: true });
      if (!error && data) setDishes(data);
    };

    fetchProfileAndMeals();
    fetchDishes();
  }, []);

  // Suggested Nutrition Protocol
  function getNutritionAdvice(user) {
    if (!user) return [];

    const advice = [];
    const heightM = user.height_cm ? user.height_cm / 100 : 1;
    const bmi =
      user.bmi ??
      (user.weight_kg && user.height_cm
        ? user.weight_kg / (heightM * heightM)
        : null);

    // BMR calculation
    const bmr =
      user.gender === "Male"
        ? 10 * (user.weight_kg || 0) +
          6.25 * (user.height_cm || 0) -
          5 * (user.age || 0) +
          5
        : 10 * (user.weight_kg || 0) +
          6.25 * (user.height_cm || 0) -
          5 * (user.age || 0) -
          161;

    // Activity multiplier
    const activityMultipliers = {
      Sedentary: 1.2,
      "Lightly active": 1.375,
      "Moderately active": 1.55,
      "Very active": 1.725,
    };
    const tdee = Math.round(
      bmr * (activityMultipliers[user.activity_level] || 1.2)
    );

    // Adjust calories by goal
    const userGoal = user.goal || "";
    let adjustedCalories = Number(user.calorie_needs) || tdee;

    if (userGoal.toLowerCase().includes("weight loss"))
      adjustedCalories = Math.round(adjustedCalories * 0.8);
    if (userGoal.toLowerCase().includes("energy boost"))
      adjustedCalories = Math.round(adjustedCalories * 1.05);
    if (userGoal.toLowerCase().includes("optimized athletic"))
      adjustedCalories = Math.round(adjustedCalories * 1.1);

    const timeframeDays = Number(user.timeframe) || 1;
    const caloriesPerDay = Math.round(adjustedCalories / timeframeDays);

    // Meals per day
    const mealsPerDay = Number(user.meals_per_day) || 3;
    const caloriesPerMeal = Math.round(caloriesPerDay / mealsPerDay);

    advice.push(`Your estimated daily calorie need: ${caloriesPerDay} kcal.`);
    advice.push(
      `Calories per meal (for ${mealsPerDay} meals/day): ${caloriesPerMeal} kcal.`
    );

    // Macro split
    let proteinPerc = 0.25,
      fatPerc = 0.3,
      carbPerc = 0.45;
    if (user.goals && Array.isArray(user.goals)) {
      if (user.goals.some((g) => g.toLowerCase().includes("weight loss"))) {
        proteinPerc = 0.3;
        fatPerc = 0.25;
        carbPerc = 0.45;
      } else if (
        user.goals.some((g) => g.toLowerCase().includes("optimized athletic"))
      ) {
        proteinPerc = 0.35;
        fatPerc = 0.3;
        carbPerc = 0.35;
      }
    }

    const proteinGrams = Math.round((caloriesPerDay * proteinPerc) / 4);
    const fatGrams = Math.round((caloriesPerDay * fatPerc) / 9);
    const carbGrams = Math.round((caloriesPerDay * carbPerc) / 4);

    advice.push(
      `Suggested daily macros: Protein ${proteinGrams}g, Fat ${fatGrams}g, Carbs ${carbGrams}g.`
    );

    // BMI advice
    if (bmi) {
      if (bmi >= 30) {
        advice.push(
          "Focus on a calorie-controlled diet with balanced macros to promote weight loss."
        );
        advice.push(
          "Increase intake of vegetables, fruits, and lean proteins. Limit processed foods and sugary drinks."
        );
      } else if (bmi >= 25) {
        advice.push(
          "Maintain a balanced diet to prevent further weight gain. Include whole grains, lean proteins, and plenty of fiber."
        );
      } else {
        advice.push("Maintain your healthy weight with a balanced diet.");
      }
    }

    // Allergens and lifestyle
    if (user.allergens?.length)
      advice.push(
        `Avoid foods that trigger your allergies: ${user.allergens.join(", ")}.`
      );
    if (user.activity_level)
      advice.push(
        `Considering your activity level (${user.activity_level}), ensure you meet your energy and nutrient needs accordingly.`
      );
    if (user.eating_style)
      advice.push(
        `Your eating style (${user.eating_style}) should be factored into your meal planning.`
      );

    return advice;
  }

  // Add meal entry
  const handleAddMeal = async () => {
    if (!selectedDishId) return;

    const dish = dishes.find((d) => d.id === selectedDishId);
    if (!dish) return;

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      console.error("User not logged in", userError);
      return;
    }

    const newEntry = {
      user_id: user.id,
      log_date: new Date().toISOString().slice(0, 10),
      meal_type: selectedMealType,
      dish_name: dish.name,
      calories: Number(dish.calories),
    };

    const { data, error } = await supabase.from("meal_logs").insert([newEntry]);

    if (error) {
      console.error("Error adding meal log:", error);
      return;
    }

    setMealLog((prev) => [...prev, newEntry]);
    setSelectedDishId("");
    setDishSearch("");
    setSelectedMealType("Breakfast");
    setShowAddMealForm(false);
  };

  // Profile-based calorie calculations
  if (!profile)
    return <p className="text-center mt-10 text-lg">Loading profile...</p>;

  const totalCalories = Number(profile.calorie_needs) || 0;
  const timeframeDays = Number(profile.timeframe) || 1;
  const caloriesPerDay = Math.round(totalCalories / timeframeDays);
  const goal = profile.goal ?? "N/A";

  const caloriesConsumed = mealLog.reduce(
    (sum, entry) => sum + entry.calories,
    0
  );
  const caloriesLeft = Math.max(0, caloriesPerDay - caloriesConsumed);

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const progressPercent =
    caloriesPerDay > 0
      ? Math.min(100, Math.round((caloriesConsumed / caloriesPerDay) * 100))
      : 0;
  const strokeDashoffset =
    caloriesPerDay > 0
      ? circumference * (1 - progressPercent / 100)
      : circumference;

  // Filter & sort meal logs
  const today = new Date();
  const filteredMealLogs = mealLog.filter((meal) => {
    const mealDate = new Date(meal.log_date);
    if (mealFilter === "today")
      return mealDate.toDateString() === today.toDateString();
    if (mealFilter === "week") {
      const weekAgo = new Date();
      weekAgo.setDate(today.getDate() - 7);
      return mealDate >= weekAgo;
    }
    if (mealFilter === "month")
      return (
        mealDate.getMonth() === today.getMonth() &&
        mealDate.getFullYear() === today.getFullYear()
      );
    if (mealFilter === "custom" && customDate)
      return mealDate.toDateString() === new Date(customDate).toDateString();
    return true;
  });

  const mealOrder = { breakfast: 1, lunch: 2, dinner: 3 };
  const sortedMealLogs = [...filteredMealLogs].sort(
    (a, b) =>
      mealOrder[a.meal_type?.toLowerCase()] -
      mealOrder[b.meal_type?.toLowerCase()]
  );

  // Filter dishes by search input
  const filteredDishes = dishes.filter((dish) =>
    dish.name.toLowerCase().includes(dishSearch.toLowerCase())
  );
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-white to-blue-200 flex items-center justify-center px-4 py-12">
      <div className="bg-white w-[375px] h-[667px] rounded-2xl shadow-2xl overflow-auto relative">
        <div className="bg-blue-400 w-full h-[180px] rounded-t-2xl border border-b-0 flex flex-col px-6 pt-16">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-white">SmartGenie.</h1>
            <div
              className="text-white text-sm cursor-pointer"
              onClick={() => navigate("/profile")}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter") navigate("/profile");
              }}
            >
              <strong>Hi,</strong> {profile.full_name}!
            </div>
          </div>

          <div className="flex flex-nowrap space-x-3">
            <button
              className={`py-2 px-3 rounded-lg shadow text-[12px] whitespace-nowrap ${
                view === "nutrition-protocol"
                  ? "bg-white text-blue-600"
                  : "bg-blue-100 text-blue-400"
              }`}
              onClick={() => setView("nutrition-protocol")}
            >
              Nutrition Protocol
            </button>
            <button
              className={`py-2 px-3 rounded-lg shadow text-[12px] whitespace-nowrap ${
                view === "my-status"
                  ? "bg-white text-blue-600"
                  : "bg-blue-100 text-blue-400"
              }`}
              onClick={() => setView("my-status")}
            >
              My Status
            </button>
            <button
              className={`py-2 px-3 rounded-lg shadow text-[12px] whitespace-nowrap ${
                view === "suggested-dish"
                  ? "bg-white text-blue-600"
                  : "bg-blue-100 text-blue-400"
              }`}
              onClick={() => setView("suggested-dish")}
            >
              Suggested Dish
            </button>
          </div>
        </div>

        <div className="p-6 overflow-auto max-h-[420px]">
          {view === "nutrition-protocol" && (
            <>
              <h2 className="text-xl font-bold mb-6 text-green-700">
                Personalized Nutrition Advice
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
                <div className="bg-blue-200 shadow rounded-lg p-2 items-center text-center">
                  <h3 className="text-sm font-medium mb-2">BMI</h3>
                  <p className="text-[12px] font-bold">
                    {profile.bmi ??
                      (profile.weight_kg && profile.height_cm
                        ? (
                            profile.weight_kg /
                            (profile.height_cm / 100) ** 2
                          ).toFixed(1)
                        : "N/A")}
                  </p>
                </div>

                <div className="bg-yellow-200 shadow rounded-lg p-2 items-center text-center">
                  <h3 className="text-sm font-medium mb-2">Calories</h3>
                  <p className="text-lg font-semibold">
                    {caloriesPerDay} kcal/day
                  </p>
                </div>

                <div className="bg-orange-200 shadow rounded-lg p-2 items-center text-center">
                  <h3 className="text-sm font-medium mb-2">Fat</h3>
                  <p className="text-lg font-semibold">
                    {Math.round((caloriesPerDay * 0.3) / 9)} g/day
                  </p>
                </div>
              </div>

              <section className="bg-green-50 p-6 rounded-xl border border-green-200 shadow  max-h-[300px]">
                <ul className="list-disc list-inside space-y-2 text-green-900 text-[12px]">
                  {nutritionAdvice.length > 0 ? (
                    nutritionAdvice.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))
                  ) : (
                    <li>No specific recommendations at this time.</li>
                  )}
                </ul>
              </section>
            </>
          )}

          {view === "my-status" && (
            <div className="">
              <p className="font-normal">
                Goal: <strong>{goal}</strong>
              </p>
              <p className="text-center text-gray-700 mt-2">
                {caloriesLeft > 0 ? (
                  <>
                    {caloriesLeft} kcal left of {caloriesPerDay} kcal/ day for{" "}
                    {timeframeDays}
                  </>
                ) : (
                  <>Calorie goal reached or exceeded!</>
                )}
              </p>

              {/* Progress bar */}
              <svg
                className="w-36 h-36 mx-auto"
                viewBox="0 0 120 120"
                aria-label={`Calories consumed progress`}
                role="progressbar"
                aria-valuenow={caloriesConsumed}
                aria-valuemin={0}
                aria-valuemax={caloriesPerDay}
              >
                <circle
                  className="text-gray-300"
                  strokeWidth="10"
                  stroke="currentColor"
                  fill="transparent"
                  r={radius}
                  cx="60"
                  cy="60"
                />
                <circle
                  className="text-blue-600 transition-all duration-700 ease-out"
                  strokeWidth="10"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="transparent"
                  r={radius}
                  cx="60"
                  cy="60"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  style={{
                    transform: "rotate(-90deg)",
                    transformOrigin: "center",
                  }}
                />
                <text
                  x="60"
                  y="65"
                  textAnchor="middle"
                  className="text-2xl font-bold fill-blue-600"
                >
                  {progressPercent}%
                </text>
              </svg>
              <button
                onClick={() => {
                  if (caloriesLeft <= 0) {
                    alert(
                      "You have reached your calorie goal for today! Remember Your diet!."
                    );
                  } else {
                    setShowAddMealForm(true); // your add meal function
                  }
                }}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition mb-4 w-full"
              >
                Add Meal
              </button>

              {/* <button
                onClick={() => setShowAddMealForm(true)}
                disabled={caloriesLeft <= 0}
              
              >
                Add Meal
              </button> */}

              {/* Modal */}
              {showAddMealForm && (
                <div
                  className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
                  onClick={() => setShowAddMealForm(false)}
                >
                  <div
                    className="bg-white rounded-lg shadow-lg p-6 w-[320px]"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-semibold">Add Meal</h3>
                      <button
                        onClick={() => setShowAddMealForm(false)}
                        className="text-gray-500 hover:text-gray-800 font-bold"
                        aria-label="Close modal"
                      >
                        &times;
                      </button>
                    </div>

                    <div className="mb-4">
                      <label
                        htmlFor="mealType"
                        className="block font-medium mb-1"
                      >
                        Meal Type
                      </label>
                      <select
                        id="mealType"
                        className="w-full border border-gray-300 rounded px-3 py-2"
                        value={selectedMealType}
                        onChange={(e) => setSelectedMealType(e.target.value)}
                      >
                        <option>Breakfast</option>
                        <option>Lunch</option>
                        <option>Dinner</option>
                        <option>Snack</option>
                      </select>
                    </div>

                    <div className="mb-6">
                      <label
                        htmlFor="dishSearch"
                        className="block font-medium mb-1"
                      >
                        Search Dish
                      </label>
                      <input
                        id="dishSearch"
                        type="text"
                        className="w-full border border-gray-300 rounded px-3 py-2 mb-2"
                        placeholder="Type to search dishes..."
                        value={dishSearch}
                        onChange={(e) => {
                          setDishSearch(e.target.value);
                          setSelectedDishId(""); // reset selection on typing new search
                        }}
                        autoComplete="off"
                      />

                      {/* Filtered dish list */}
                      {dishSearch && filteredDishes.length > 0 && (
                        <ul className="border border-gray-300 rounded max-h-40 overflow-y-auto bg-white shadow-sm">
                          {filteredDishes.map((dish) => (
                            <li
                              key={dish.id}
                              className={`px-3 py-2 cursor-pointer hover:bg-blue-100 ${
                                selectedDishId === dish.id
                                  ? "bg-blue-200 font-semibold"
                                  : ""
                              }`}
                              onClick={() => {
                                setSelectedDishId(dish.id);
                                setDishSearch(dish.name);
                              }}
                            >
                              {dish.name} ({dish.calories} kcal)
                            </li>
                          ))}
                        </ul>
                      )}

                      {/* If no results */}
                      {dishSearch && filteredDishes.length === 0 && (
                        <p className="text-sm text-gray-500 italic mt-1">
                          No dishes found.
                        </p>
                      )}
                    </div>

                    <button
                      onClick={handleAddMeal}
                      disabled={!selectedDishId}
                      className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition w-full"
                    >
                      Add to Log
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                {/* Filter Dropdown */}
                <div className="flex items-center gap-2">
                  <label htmlFor="mealFilter" className="text-sm font-medium">
                    Filter:
                  </label>
                  <select
                    id="mealFilter"
                    value={mealFilter}
                    onChange={(e) => setMealFilter(e.target.value)}
                    className="border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="today">Today</option>
                    <option value="week">This Week</option>
                    <option value="month">This Month</option>
                    <option value="custom">Custom Date</option>
                  </select>

                  {mealFilter === "custom" && (
                    <input
                      type="date"
                      name="customDate"
                      value={customDate}
                      onChange={(e) => setCustomDate(e.target.value)}
                      className="border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                    />
                  )}
                </div>

                {/* Header */}
                <h3 className="text-lg font-semibold">
                  Meal Log (
                  {mealFilter === "today"
                    ? "Today"
                    : mealFilter === "week"
                    ? "This Week"
                    : mealFilter === "month"
                    ? "This Month"
                    : customDate
                    ? new Date(customDate).toLocaleDateString()
                    : "Custom"}
                  )
                </h3>

                {/* Meal Log List */}
                {sortedMealLogs.length === 0 ? (
                  <p className="text-gray-500 italic">No meals logged yet.</p>
                ) : (
                  <div className="max-h-60 ">
                    {sortedMealLogs.map((entry, idx) => (
                      <div
                        key={idx}
                        className="flex justify-between items-center text-sm py-2 border-b last:border-b-0 border-gray-200"
                      >
                        <div>
                          <span className="font-semibold">
                            {entry.meal_type}
                          </span>{" "}
                          <br />
                          {entry.dish_name} <br />
                          <span className="font-thin text-xs text-gray-600">
                            {entry.log_date}
                          </span>
                        </div>
                        <div className="font-bold text-blue-600">
                          {entry.calories} kcal
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {view === "suggested-dish" && (
            <>
              <h2 className="text-xl font-bold mb-6 text-green-700">
                Suggested Dishes For You
              </h2>
              {getSuggestedDishes().length === 0 ? (
                <p className="text-center text-gray-600">
                  No dishes match your preferences currently.
                </p>
              ) : (
                <ul className="space-y-3 max-h-[350px] overflow-y-auto">
                  {getSuggestedDishes().map((dish) => (
                    <li
                      key={dish.id}
                      className="bg-blue-50 border border-blue-300 rounded p-3"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-semibold">{dish.name}</span>
                        <span className="text-sm text-blue-700">
                          {dish.calories} kcal
                        </span>
                      </div>
                      {/* Add more dish details here if needed */}
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
