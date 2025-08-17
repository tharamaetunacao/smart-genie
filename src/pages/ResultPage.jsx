import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { FiPlus } from "react-icons/fi";

export default function ResultPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const dishId = location.state?.dishId;
  const fallbackImage = location.state?.imageSrc;
  const accuracy = location.state?.accuracy; // Get accuracy from navigation state

  const [dish, setDish] = useState(null);
  const [recommendedStores, setRecommendedStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showIngredients, setShowIngredients] = useState(false);
  const [showStores, setShowStores] = useState(false);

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
          "id, name, image_url, calories, protein, fat, carbs, ingredient, store, description"
        )
        .eq("id", dishId)
        .single();

      if (error) {
        setError("Failed to load dish info: " + error.message);
        setLoading(false);
        return;
      }

      if (data) {
        const ingredients = Array.isArray(data.ingredient)
          ? data.ingredient
          : data.ingredient
          ? data.ingredient.split(",").map((i) => i.trim())
          : [];

        const stores = Array.isArray(data.store)
          ? data.store
          : data.store
          ? data.store.split(",").map((s) => s.trim())
          : [];

        setDish({
          id: data.id,
          dishName: data.name,
          image: fallbackImage || data.image_url,
          calories: data.calories,
          protein: data.protein,
          fat: data.fat,
          carbs: data.carbs,
          ingredients,
          description: data.description,
        });
        setRecommendedStores(stores);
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
      <div className="bg-white w-[375px] h-[667px] rounded-xl shadow-lg flex flex-col overflow-hidden">
        {/* Dish Image */}
        <img
          src={dish.image}
          alt={dish.dishName}
          className="w-full h-[200px] object-cover rounded-t-xl"
        />

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-3">
          <h1 className="text-2xl font-bold mt-2">{dish.dishName}</h1>

          {/* Accuracy Display and note */}
          {accuracy && (
            <p className="text-sm text-gray-600 mt-1 mb-2">
              Similarity: <strong>{accuracy}%</strong>
            </p>
          )}
          {accuracy && accuracy < 100 && (
            <p className="text-sm text-yellow-800 mb-4">
              I can't distinguish your dish perfectly, here is the most similar
              dish.
            </p>
          )}

          <p className="text-xs text-gray-600 mt-1 mb-5">{dish.description}</p>

          {/* Nutrition Facts */}
          <div className="border border-gray-300 rounded-xl shadow-inner overflow-hidden mb-5">
            <div className="p-4">
              <p className="font-medium text-center mb-4">Nutrition Facts</p>

              {[
                {
                  label: "Calories",
                  value: dish.calories,
                  color: "bg-red-500",
                },
                { label: "Protein", value: dish.protein, color: "bg-blue-500" },
                { label: "Fat", value: dish.fat, color: "bg-yellow-500" },
                {
                  label: "Carbohydrates",
                  value: dish.carbs,
                  color: "bg-green-500",
                },
              ].map(({ label, value, color }) => (
                <React.Fragment key={label}>
                  <div className="flex justify-between mb-2 items-center">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-3 h-3 rounded-full inline-block ${color}`}
                      ></span>
                      <p>{label}</p>
                    </div>
                    <p>{value}</p>
                  </div>
                  <hr className="border-gray-200" />
                </React.Fragment>
              ))}
            </div>

            <div className="bg-yellow-100 text-yellow-800 text-sm px-3 py-2">
              Tip: High in sodium and fat—best enjoyed in moderation as part of
              a balanced diet.
            </div>
          </div>

          {/* Toggle Ingredients */}
          <div className="mb-4">
            <button
              onClick={() => setShowIngredients(!showIngredients)}
              className="text-blue-600 underline"
            >
              {showIngredients ? "Hide Ingredients" : "View Ingredients"}
            </button>

            {/* Ingredients List */}
            {showIngredients && (
              <ul className="text-sm mt-2 space-y-3 max-h-48 overflow-y-auto pr-2">
                {dish.ingredients.map((item, index) => (
                  <li key={index} className="border-b border-gray-100 pb-2">
                    <span>• {item}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Toggle Recommended Stores */}
          <div className="mb-4">
            <button
              onClick={() => setShowStores(!showStores)}
              className="text-blue-600 underline"
            >
              {showStores
                ? "Hide Recommended Stores"
                : "View Recommended Stores"}
            </button>

            {/* Stores List */}
            {showStores && (
              <ul className="text-sm mt-2 space-y-2 max-h-36 overflow-y-auto pr-2">
                {recommendedStores.length > 0 ? (
                  recommendedStores.map((store, idx) => (
                    <li key={idx} className="border-b border-gray-100 pb-1">
                      {store}
                    </li>
                  ))
                ) : (
                  <li className="text-gray-500 italic">
                    No store information available.
                  </li>
                )}
              </ul>
            )}
          </div>

          {/* Continue Button */}
          <button
            onClick={() => navigate("/login")}
            className="w-full border border-violet-600 text-violet-700 font-semibold py-3 rounded-xl shadow-md hover:bg-violet-50 transition"
          >
            Continue
          </button>
        </div>

        {/* Scan Another Dish Button */}
        <button
          onClick={() => navigate("/scan")}
          className="w-full border-t border-gray-300 rounded-b-xl shadow-inner flex items-center justify-center p-2 hover:bg-gray-100 transition"
          aria-label="Scan another dish"
        >
          <div className="bg-blue-600 rounded-full p-2 flex items-center justify-center">
            <FiPlus className="text-white" size={20} />
          </div>
        </button>
      </div>
    </div>
  );
}
