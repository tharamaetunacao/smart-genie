import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { FiPlus } from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import FooterNav from "../components/FooterNav";

export default function ResultPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const dishId = location.state?.dishId;
  const fallbackImage = location.state?.imageSrc;
  const accuracy = location.state?.accuracy;
  const isLoggedIn = location.state?.isLoggedIn || false;

  const [dish, setDish] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showIngredients, setShowIngredients] = useState(false);
  const [showStores, setShowStores] = useState(false);

  const [selectedServing, setSelectedServing] = useState("Per 100g");

  // Serving size multipliers
  const servingOptions = [
    { label: "Per 100g", multiplier: 1 },
    { label: "Per cup(245g)", multiplier: 2.44 },
    { label: "Per Serving(152g)", multiplier: 1.52 },
  ];

  const getNutritionValue = (baseValue) => {
    const multiplier =
      servingOptions.find((s) => s.label === selectedServing)?.multiplier || 1;
    return (baseValue * multiplier).toFixed(1);
  };

  const getUnitFromLabel = (labelValue) =>
    labelValue ? labelValue.replace(/[0-9~ ]+/g, "").trim() : "";

  useEffect(() => {
    if (!dishId) {
      navigate("/", { replace: true });
      return;
    }

    const fetchDish = async () => {
      setLoading(true);
      setError(null);

      const { data, error } = await supabase
        .from("dishinfo")
        .select(
          `
          id,
          name,
          image_url,
          calories_label,
          calories_value,
          protein_label,
          protein_value,
          fat_label,
          fat_value,
          carbs_label,
          carbs_value,
          ingredient,
          store,
          dietary,
          allergen,
          goal,
          description
        `
        )
        .eq("id", dishId)
        .single();

      if (error) {
        setError("Failed to load dish info: " + error.message);
        setLoading(false);
        return;
      }

      if (data) {
        setDish({
          id: data.id,
          name: data.name,
          image: fallbackImage || data.image_url,
          calories: data.calories_value || 0,
          protein: data.protein_value || 0,
          fat: data.fat_value || 0,
          carbs: data.carbs_value || 0,
          caloriesLabel: data.calories_label,
          proteinLabel: data.protein_label,
          fatLabel: data.fat_label,
          carbsLabel: data.carbs_label,
          ingredients: Array.isArray(data.ingredient) ? data.ingredient : [],
          stores: Array.isArray(data.store) ? data.store : [],
          dietary: Array.isArray(data.dietary) ? data.dietary : [],
          allergen: Array.isArray(data.allergen) ? data.allergen : [],
          goal: Array.isArray(data.goal) ? data.goal : [],
          description: data.description || "",
        });
      }

      setLoading(false);
    };

    fetchDish();
  }, [dishId, fallbackImage, navigate]);

  if (!dishId) return null;
  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
        <p>Loading dish details...</p>
      </div>
    );
  if (error)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
        <p className="text-red-600">{error}</p>
      </div>
    );
  if (!dish)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
        <p>Dish not found.</p>
      </div>
    );

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white w-[375px] h-[667px] rounded-xl shadow-xl flex flex-col overflow-hidden">
        {/* Dish Image */}
        <motion.img
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          src={dish.image}
          alt={dish.name}
          className="w-full h-[200px] object-cover rounded-t-xl"
        />

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-3">
          <h1 className="text-2xl font-bold mt-2 text-gray-800">{dish.name}</h1>

          {accuracy && (
            <p className="text-sm text-gray-600 mt-1 mb-2">
              Match confidence: <span className="font-medium">{accuracy}%</span>
            </p>
          )}
          {accuracy && accuracy < 100 && (
            <p className="text-xs text-yellow-800 bg-yellow-100 rounded-lg px-3 py-2 mb-3">
              Couldn’t perfectly recognize your dish — here’s the closest match.
            </p>
          )}

          <p className="text-xs text-gray-600 mb-5">{dish.description}</p>

          {/* Nutrition Facts */}
          <div className="border border-gray-200 rounded-xl shadow-inner overflow-hidden mb-5">
            <div className="p-4">
              <p className="font-medium text-center mb-4">Nutrition Facts</p>

              {/* Serving Size Dropdown */}
              <div className="mb-4 flex items-center gap-2">
                <label className="text-sm font-medium text-gray-700">
                  Serving Size:
                </label>
                <select
                  value={selectedServing}
                  onChange={(e) => setSelectedServing(e.target.value)}
                  className="border rounded-md px-2 py-1 text-sm"
                >
                  {servingOptions.map((option) => (
                    <option key={option.label} value={option.label}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {[
                {
                  label: "Calories",
                  value: dish.calories,
                  labelValue: dish.caloriesLabel,
                  color: "bg-red-500",
                },
                {
                  label: "Protein",
                  value: dish.protein,
                  labelValue: dish.proteinLabel,
                  color: "bg-blue-500",
                },
                {
                  label: "Fat",
                  value: dish.fat,
                  labelValue: dish.fatLabel,
                  color: "bg-yellow-500",
                },
                {
                  label: "Carbs",
                  value: dish.carbs,
                  labelValue: dish.carbsLabel,
                  color: "bg-green-500",
                },
              ].map(({ label, value, labelValue, color }) => (
                <React.Fragment key={label}>
                  <div className="flex justify-between mb-2 items-center">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-3 h-3 rounded-full inline-block ${color}`}
                      ></span>
                      <p>{label}</p>
                    </div>
                    <p className="font-medium">
                      <span> ~</span>
                      {getNutritionValue(value)} {getUnitFromLabel(labelValue)}
                    </p>
                  </div>
                  <hr className="border-gray-200" />
                </React.Fragment>
              ))}
            </div>
            <div className="bg-indigo-50 text-indigo-800 text-xs px-3 py-2">
              Tip: Balanced nutrition keeps you energized!
            </div>
          </div>

          {/* Ingredients */}
          <div className="mb-4">
            <button
              onClick={() => setShowIngredients(!showIngredients)}
              className="text-indigo-600 underline font-medium"
            >
              {showIngredients ? "Hide Ingredients" : "View Ingredients"}
            </button>
            <AnimatePresence>
              {showIngredients && (
                <motion.ul
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="text-sm mt-3 space-y-2 max-h-40 overflow-y-auto pr-2"
                >
                  {dish.ingredients.map((item, idx) => (
                    <li
                      key={idx}
                      className="border-b border-gray-100 pb-2 text-gray-700"
                    >
                      • {item}
                    </li>
                  ))}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>

          {/* Stores */}
          <div className="mb-4">
            <button
              onClick={() => setShowStores(!showStores)}
              className="text-indigo-600 underline font-medium"
            >
              {showStores
                ? "Hide Recommended Stores"
                : "View Recommended Stores"}
            </button>
            <AnimatePresence>
              {showStores && (
                <motion.ul
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="text-sm mt-3 space-y-2 max-h-32 overflow-y-auto pr-2"
                >
                  {dish.stores.length > 0 ? (
                    dish.stores.map((store, idx) => (
                      <li
                        key={idx}
                        className="border-b border-gray-100 pb-1 text-gray-700"
                      >
                        {store}
                      </li>
                    ))
                  ) : (
                    <li className="text-gray-500 italic">
                      No store information available.
                    </li>
                  )}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>

          {/* Dietary, Allergen, Goal */}
          <div className="mb-4">
            {dish.dietary.length > 0 && (
              <p className="text-xs text-green-700 mb-1">
                Dietary: {dish.dietary.join(", ")}
              </p>
            )}
            {dish.allergen.length > 0 && (
              <p className="text-xs text-red-700 mb-1">
                Allergens: {dish.allergen.join(", ")}
              </p>
            )}
            {dish.goal.length > 0 && (
              <p className="text-xs text-blue-700 mb-1">
                Goal: {dish.goal.join(", ")}
              </p>
            )}
          </div>

          {/* Conditional Buttons */}
          {isLoggedIn ? (
            <FooterNav />
          ) : (
            <button
              onClick={() => navigate("/login")}
              className="w-full border border-indigo-600 text-indigo-700 font-semibold py-3 rounded-xl shadow-md hover:bg-indigo-50 transition"
            >
              Continue
            </button>
          )}
        </div>

        {/* Scan Another Dish */}
        {!isLoggedIn && (
          <label
            htmlFor="cameraUpload"
            className="w-full border-t border-gray-200 rounded-b-xl flex items-center justify-center p-3 hover:bg-gray-50 transition cursor-pointer"
          >
            <div className="bg-blue-600 rounded-full p-2 flex items-center justify-center">
              <FiPlus className="text-white" size={20} />
            </div>
            <input
              id="cameraUpload"
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onloadend = () => {
                  navigate("/analyze", { state: { image: reader.result } });
                };
                reader.readAsDataURL(file);
              }}
            />
          </label>
        )}
      </div>
    </div>
  );
}
