import { FaUser } from "react-icons/fa6";
import { useLocation } from "react-router-dom";

export default function PersonalDash() {
  const { state } = useLocation();

  if (!state || !state.healthResults) {
    return (
      <div className="p-6 max-w-3xl mx-auto text-center">
        <h1 className="text-xl font-semibold text-red-600">
          No profile data found.
        </h1>
        <p>Please complete your profile setup first.</p>
      </div>
    );
  }

  const {
    name,
    // birthMonth,
    // birthYear,
    // gender,
    // heightUnit,
    // heightCm,
    // heightFt,
    // heightIn,
    // weight,
    // weightUnit,
    // activityLevel,
    // allergen = [],
    // dietary = [],
    // goals = [],
    // healthResults,
  } = state;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-white to-blue-200 flex items-center justify-center px-4 py-4">
      <div className="bg-white w-[375px] min-h-screen rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Blue Header */}
        <div className="bg-blue-500 text-white rounded-t-2xl px-4 pt-4 pb-2 h-[160px]">
          <div className="flex justify-between items-center mb-2">
            <h1 className="font-bold text-2xl pt-10">SmartGenie.</h1>
            <span className="text-sm font-medium">
              <strong>Hi,</strong> {name}!
              <FaUser className="inline-block ml-1" />
            </span>
          </div>
          {/* Horizontal Menu */}
          <div className="flex justify-between space-x-1 text-xs font-medium text-blue-500 pt-5">
            <button className="flex-1 py-2 rounded-3xl bg-white hover:bg-blue-100">
              Nutrition Protocol
            </button>
            <button className="flex-1 py-2 rounded-3xl bg-white hover:bg-blue-100">
              My Status
            </button>
            <button className="flex-1 py-2 rounded-3xl bg-white hover:bg-blue-100">
              Suggested Meal
            </button>
          </div>
        </div>

        {/* Scrollable Main Content */}
        {/* <div className="flex-1 overflow-y-auto p-4">
          <h1 className="text-2xl font-bold mb-4 text-center">
            Profile Summary
          </h1>
          <ul className="space-y-2 text-sm">
            <li>
              <strong>Birthday:</strong> {birthMonth}/{birthYear}
            </li>
            <li>
              <strong>Gender:</strong> {gender}
            </li>
            <li>
              <strong>Height:</strong>{" "}
              {heightUnit === "cm"
                ? `${heightCm} cm`
                : `${heightFt} ft ${heightIn} in`}
            </li>
            <li>
              <strong>Weight:</strong> {weight} {weightUnit}
            </li>
            <li>
              <strong>Activity Level:</strong> {activityLevel}
            </li>
            <li>
              <strong>Allergen:</strong> {allergen.join(", ") || "None"}
            </li>
            <li>
              <strong>Dietary Preferences:</strong>{" "}
              {dietary.join(", ") || "None"}
            </li>
            <li>
              <strong>Goals:</strong> {goals.join(", ") || "None"}
            </li>
            <li>
              <strong>Age:</strong> {healthResults.age}
            </li>
            <li>
              <strong>BMI:</strong> {healthResults.bmi} (
              {healthResults.bmiStatus})
            </li>
            <li>
              <strong>Calories Needed:</strong> {healthResults.caloriesNeeded}{" "}
              kcal/day
            </li>
          </ul>
        </div> */}
      </div>
    </div>
  );
}
