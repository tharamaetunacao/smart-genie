import React, { useEffect, useState, useMemo, useRef } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";
import FooterNav from "../components/FooterNav";

// -------------------- Helper Functions --------------------
const getLocalDateString = (date) => {
  const d = new Date(date);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().split("T")[0];
};

const getDefaultMealType = () => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 11) return "Breakfast";
  if (hour >= 11 && hour < 16) return "Lunch";
  if (hour >= 16 && hour < 21) return "Dinner";
  return "Snack";
};

// Serving size options
const servingSizes = [
  { label: "Per 100g", multiplier: 1 },
  { label: "Per cup(150g)", multiplier: 1.5 },
  { label: "Per plate (300g)", multiplier: 3 },
];

// -------------------- Week Days Helper --------------------
const getWeekDays = (currentDate) => {
  const dayOfWeek = currentDate.getDay(); // 0 = Sunday
  const startOfWeek = new Date(currentDate);
  startOfWeek.setDate(currentDate.getDate() - dayOfWeek);

  return [...Array(7)].map((_, i) => {
    const day = new Date(startOfWeek);
    day.setDate(startOfWeek.getDate() + i);
    return day;
  });
};

export default function Journal() {
  const [profile, setProfile] = useState(null);
  const [showAddMealForm, setShowAddMealForm] = useState(false);
  const [selectedMealType, setSelectedMealType] = useState(
    getDefaultMealType()
  );
  const [userOverrodeMealType, setUserOverrodeMealType] = useState(false);
  const [selectedDishId, setSelectedDishId] = useState("");
  const [selectedServing, setSelectedServing] = useState(servingSizes[0]);
  const [dishSearch, setDishSearch] = useState("");
  const [dishes, setDishes] = useState([]);
  const [mealLog, setMealLog] = useState([]);
  const [selectedDay, setSelectedDay] = useState(new Date());

  const [logPage, setLogPage] = useState(0);
  const ITEMS_PER_PAGE = 4;

  const navigate = useNavigate();
  const alertShown = useRef(false);

  // -------------------- Fetch Data --------------------
  useEffect(() => {
    const fetchData = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return navigate("/login");

      // fetch dishes
      const { data: dishData, error: dishError } = await supabase
        .from("dishinfo")
        .select("*");
      if (dishError) console.error("Error fetching dishes:", dishError.message);
      else setDishes(dishData || []);

      // fetch meal logs
      const { data: mealData, error: mealError } = await supabase
        .from("meal_logs")
        .select("*")
        .eq("user_id", user.id);
      if (mealError)
        console.error("Error fetching meal logs:", mealError.message);
      else setMealLog(mealData || []);

      // fetch profile
      const { data: profileData, error: profileError } = await supabase
        .from("health_profiles")
        .select("calorie_needs, protein_needed, fats_needed, carbs_needed")
        .eq("user_id", user.id)
        .single();
      if (profileError)
        console.error("Error fetching profile:", profileError.message);
      else setProfile(profileData);
    };

    fetchData();
  }, [navigate]);

  // -------------------- Auto-update meal type in real-time --------------------
  useEffect(() => {
    const interval = setInterval(() => {
      if (!userOverrodeMealType) {
        setSelectedMealType(getDefaultMealType());
      }
    }, 60000); // update every 1 minute

    return () => clearInterval(interval);
  }, [userOverrodeMealType]);

  // -------------------- Filtered Dishes --------------------
  const filteredDishes = dishSearch
    ? dishes.filter((dish) =>
        dish.name.toLowerCase().includes(dishSearch.toLowerCase())
      )
    : [];

  // -------------------- Add Meal --------------------
  const handleAddMeal = async () => {
    if (!selectedDishId || !selectedServing) return;

    const dish = dishes.find((d) => d.id === selectedDishId);
    if (!dish) return;

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const factor = selectedServing.multiplier;

    const newEntry = {
      user_id: user.id,
      dish_id: dish.id,
      dish_name: dish.name,
      meal_date: getLocalDateString(selectedDay),
      meal_type: selectedMealType,
      serving_label: selectedServing.label,
      calories: Math.round(dish.calories_value * factor),
      protein: Math.round(dish.protein_value * factor),
      fat: Math.round(dish.fat_value * factor),
      carbs: Math.round(dish.carbs_value * factor),
    };

    const { error } = await supabase.from("meal_logs").insert([newEntry]);
    if (error) console.error("Error inserting meal:", error.message);
    else {
      setMealLog((prev) => [...prev, newEntry]);
      setDishSearch("");
      setSelectedDishId("");
      setSelectedServing(servingSizes[0]);
      setShowAddMealForm(false);
      setLogPage(0);
      setUserOverrodeMealType(false); // reset override for next time
      alertShown.current = false;
    }
  };

  // -------------------- Filtered Meal Logs --------------------
  const filteredMealLogs = useMemo(() => {
    return mealLog.filter(
      (meal) =>
        getLocalDateString(meal.meal_date) === getLocalDateString(selectedDay)
    );
  }, [mealLog, selectedDay]);

  // -------------------- Pagination --------------------
  const paginatedLogs = filteredMealLogs.slice(
    logPage * ITEMS_PER_PAGE,
    logPage * ITEMS_PER_PAGE + ITEMS_PER_PAGE
  );

  // -------------------- Totals --------------------
  const totals = filteredMealLogs.reduce(
    (acc, meal) => ({
      calories: acc.calories + (meal.calories || 0),
      protein: acc.protein + (meal.protein || 0),
      fat: acc.fat + (meal.fat || 0),
      carbs: acc.carbs + (meal.carbs || 0),
    }),
    { calories: 0, protein: 0, fat: 0, carbs: 0 }
  );

  // Alert if calorie goal reached (once)
  useEffect(() => {
    if (
      profile?.calorie_needs &&
      totals.calories >= profile.calorie_needs &&
      !alertShown.current
    ) {
      alert("🎉 Congrats! You have met your calorie goal today!");
      alertShown.current = true;
    }
  }, [totals, profile]);

  // Reset alert when changing day
  useEffect(() => {
    alertShown.current = false;
  }, [selectedDay]);

  // -------------------- Render --------------------
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-white to-blue-200 flex items-center justify-center px-4 py-6">
      <div className="bg-white w-[375px] h-[700px] rounded-2xl shadow-2xl overflow-auto flex flex-col">
        {/* Header */}
        <div className="bg-blue-600 p-4 rounded-t-2xl text-white shadow flex flex-col gap-2">
          <div className="flex justify-between items-center">
            <span className="font-bold text-lg">SmartGenie</span>
          </div>

          {/* Month & Year */}
          <div className="text-center text-white font-semibold mt-2">
            {selectedDay.toLocaleDateString("en-US", {
              month: "long",
              year: "numeric",
            })}
          </div>

          {/* Week Selector */}
          <div className="flex justify-between mt-4">
            {getWeekDays(selectedDay).map((day, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedDay(day)}
                className={`flex-1 text-center py-1 rounded-md text-sm font-medium transition ${
                  getLocalDateString(day) === getLocalDateString(selectedDay)
                    ? "bg-white text-blue-600 font-semibold shadow"
                    : "text-white hover:bg-blue-500"
                }`}
              >
                {day.toLocaleDateString("en-US", { weekday: "short" })}
                <br />
                <span className="text-xs">{day.getDate()}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-4 flex-1 space-y-4">
          {/* Totals */}
          <div className="mt-4 space-y-1">
            <div className="flex justify-between items-center text-sm">
              <span>Calories</span>
              <span className="font-bold">
                {totals.calories} / {profile?.calorie_needs || 0} kcal
              </span>
            </div>
          </div>

          {/* Meal Log */}
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">Meal Log</h3>
            {paginatedLogs.length === 0 ? (
              <p className="text-gray-500 italic">No meals logged yet.</p>
            ) : (
              <div className="max-h-60 overflow-y-auto">
                {paginatedLogs.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex justify-between items-center text-sm py-2 border-b last:border-b-0 border-gray-200"
                  >
                    <div>
                      <span className="font-semibold">{entry.meal_type}</span>
                      <br />
                      {entry.dish_name} ({entry.serving_label})
                      <br />
                      <span className="font-thin text-xs text-gray-600">
                        Calories: ~{entry.calories} | Protein: ~{entry.protein}{" "}
                        | Fats: ~{entry.fat} | Carbs: ~{entry.carbs}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Pagination Buttons */}
            {filteredMealLogs.length > ITEMS_PER_PAGE && (
              <div className="flex justify-between mt-2">
                <button
                  disabled={logPage === 0}
                  onClick={() => setLogPage(logPage - 1)}
                  className="px-3 py-1 bg-blue-600 text-white rounded disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  disabled={
                    (logPage + 1) * ITEMS_PER_PAGE >= filteredMealLogs.length
                  }
                  onClick={() => setLogPage(logPage + 1)}
                  className="px-3 py-1 bg-blue-600 text-white rounded disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}
          </div>

          {/* Add Meal Button */}
          <div className="flex justify-center mt-2">
            <button
              onClick={() => {
                setUserOverrodeMealType(false); // allow auto-default
                setShowAddMealForm(true);
              }}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg shadow hover:bg-blue-700 transition"
            >
              + Add Meal
            </button>
          </div>
        </div>

        {/* Add Meal Form */}
        {showAddMealForm && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
            onClick={() => setShowAddMealForm(false)}
          >
            <div
              className="bg-white rounded-lg shadow-lg p-6 w-[360px]"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-semibold mb-4">Add Meal</h3>

              {/* Meal Type */}
              <div className="mb-4">
                <label className="block font-medium mb-1">Meal Type</label>
                <select
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  value={selectedMealType}
                  onChange={(e) => {
                    setSelectedMealType(e.target.value);
                    setUserOverrodeMealType(true); // user override
                  }}
                >
                  <option>Breakfast</option>
                  <option>Lunch</option>
                  <option>Dinner</option>
                  <option>Snack</option>
                </select>
              </div>

              {/* Dish Search */}
              <div className="mb-4">
                <label className="block font-medium mb-1">Search Dish</label>
                <input
                  type="text"
                  className="w-full border border-gray-300 rounded px-3 py-2 mb-2"
                  placeholder="Type to search dishes..."
                  value={dishSearch}
                  onChange={(e) => {
                    setDishSearch(e.target.value);
                    setSelectedDishId("");
                  }}
                  autoComplete="off"
                />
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
                        {dish.name}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Serving Size */}
              <div className="mb-6">
                <label className="block font-medium mb-1">Serving Size</label>
                <select
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  value={selectedServing.label}
                  onChange={(e) =>
                    setSelectedServing(
                      servingSizes.find((s) => s.label === e.target.value)
                    )
                  }
                >
                  {servingSizes.map((s) => (
                    <option key={s.label} value={s.label}>
                      {s.label}
                    </option>
                  ))}
                </select>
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

        <FooterNav />
      </div>
    </div>
  );
}
