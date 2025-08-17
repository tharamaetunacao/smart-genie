import React, { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";

export default function EditProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const allergenOptions = [
    "Beef",
    "Pork",
    "Chicken",
    "Turkey",
    "Fish",
    "Shellfish",
    "Shrimp",
    "Crab",
    "Milk",
    "Cheese",
    "Butter",
    "Yogurt",
  ];

  const healthConditionOptions = [
    "Diabetes",
    "Hypertension",
    "Heart Disease",
    "Kidney Disease",
  ];

  const activityLevelOptions = [
    "Sedentary",
    "Lightly Active",
    "Moderately Active",
    "Very Active",
  ];

  const goalOptions = [
    "Weight loss",
    "Improve physical health",
    "Boost energy",
    "Managing stress",
    "Optimized athletic performance",
    "Eating a balanced diet",
  ];

  useEffect(() => {
    const fetchProfile = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        navigate("/login");
        return;
      }

      const { data, error } = await supabase
        .from("health_profiles")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (error) console.error(error);
      else setProfile(data);

      setLoading(false);
    };

    fetchProfile();
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleMultiSelect = (name, value) => {
    setProfile((prev) => {
      const current = prev[name] || [];
      if (current.includes(value)) {
        return { ...prev, [name]: current.filter((v) => v !== value) };
      } else {
        return { ...prev, [name]: [...current, value] };
      }
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from("health_profiles")
      .update(profile)
      .eq("user_id", user.id);

    if (error) {
      console.error("Update failed:", error);
      alert("Something went wrong while updating profile");
    } else {
      navigate("/personaldashboard");
    }
  };

  if (loading) return <p className="text-center mt-10">Loading...</p>;
  if (!profile) return <p className="text-center mt-10">No profile found</p>;

  const TagSelector = ({ options, selected, name }) => (
    <div className="flex flex-wrap gap-2 mt-1">
      {options.map((opt) => (
        <button
          type="button"
          key={opt}
          onClick={() => handleMultiSelect(name, opt)}
          className={`px-3 py-1 rounded-full text-sm font-medium border transition ${
            selected?.includes(opt)
              ? "bg-blue-600 text-white border-blue-600"
              : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
          }`}
        >
          {opt}
        </button>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-white to-blue-200 flex justify-center items-center px-4 py-12">
      <form
        onSubmit={handleSave}
        className="bg-white w-[375px] rounded-2xl shadow-2xl overflow-auto max-h-[90vh] flex flex-col"
      >
        {/* HEADER */}
        <div className="bg-blue-600 w-full h-[50px] rounded-t-2xl border border-b-0 flex items-center px-5 p-5">
          {/* Cancel */}
          <div className="flex space-x-4 text-white text-sm">
            <button
              type="button"
              onClick={() => navigate("/personaldashboard")}
            >
              cancel
            </button>
          </div>
          {/* Title */}
          <div className="flex-grow flex justify-center text-white text-sm">
            <div className="profile font-semibold text-sms">Edit Profile</div>
          </div>
          {/* Save */}
          <div className="text-sm text-white">
            <button type="submit">save</button>
          </div>
        </div>

        {/* FORM CONTENT */}
        <div className="p-6 space-y-4 flex-1 overflow-auto">
          {/* Full Name */}
          <div>
            <label className="block text-sm font-medium">Full Name</label>
            <input
              type="text"
              name="full_name"
              value={profile.full_name || ""}
              onChange={handleChange}
              className="w-full border p-2 rounded-lg mt-1"
            />
          </div>

          {/* Age */}
          <div>
            <label className="block text-sm font-medium">Age</label>
            <input
              type="number"
              name="age"
              value={profile.age || ""}
              onChange={handleChange}
              className="w-full border p-2 rounded-lg mt-1"
            />
          </div>

          {/* Gender */}
          <div>
            <label className="block text-sm font-medium">Gender</label>
            <select
              name="gender"
              value={profile.gender || ""}
              onChange={handleChange}
              className="w-full border p-2 rounded-lg mt-1"
            >
              <option value="">Select</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>

          {/* Height & Weight */}
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium">Height (cm)</label>
              <input
                type="number"
                name="height_cm"
                value={profile.height_cm || ""}
                onChange={handleChange}
                className="w-full border p-2 rounded-lg mt-1"
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium">Weight (kg)</label>
              <input
                type="number"
                name="weight_kg"
                value={profile.weight_kg || ""}
                onChange={handleChange}
                className="w-full border p-2 rounded-lg mt-1"
              />
            </div>
          </div>

          {/* Birthday */}
          <div>
            <label className="block text-sm font-medium">Birthday</label>
            <input
              type="date"
              name="birthday"
              value={profile.birthday || ""}
              onChange={handleChange}
              className="w-full border p-2 rounded-lg mt-1"
            />
          </div>

          {/* Activity Level */}
          <div>
            <label className="block text-sm font-medium">Activity Level</label>
            <select
              name="activity_level"
              value={profile.activity_level || ""}
              onChange={handleChange}
              className="w-full border p-2 rounded-lg mt-1"
            >
              <option value="">Select</option>
              {activityLevelOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* Goal */}
          <div>
            <label className="block text-sm font-medium">Goal</label>
            <select
              name="goal"
              value={profile.goal || ""}
              onChange={handleChange}
              className="w-full border p-2 rounded-lg mt-1"
            >
              <option value="">Select</option>
              {goalOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* Eating Style */}
          <div>
            <label className="block text-sm font-medium">Eating Style</label>
            <input
              type="text"
              name="eating_style"
              value={profile.eating_style || ""}
              onChange={handleChange}
              className="w-full border p-2 rounded-lg mt-1"
            />
          </div>

          {/* Meals per day */}
          <div>
            <label className="block text-sm font-medium">Meals Per Day</label>
            <input
              type="number"
              name="meals_per_day"
              value={profile.meals_per_day || ""}
              onChange={handleChange}
              className="w-full border p-2 rounded-lg mt-1"
            />
          </div>

          {/* Allergens */}
          <div>
            <label className="block text-sm font-medium mb-1">Allergens</label>
            <TagSelector
              options={allergenOptions}
              selected={profile.allergens || []}
              name="allergens"
            />
          </div>

          {/* Health Conditions */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Health Conditions
            </label>
            <TagSelector
              options={healthConditionOptions}
              selected={profile.health_conditions || []}
              name="health_conditions"
            />
          </div>
        </div>
      </form>
    </div>
  );
}

// TagSelector component
const TagSelector = ({ options, selected, name, handleMultiSelect }) => {
  return (
    <div className="flex flex-wrap gap-2 mt-1">
      {options.map((opt) => (
        <button
          type="button"
          key={opt}
          onClick={() => handleMultiSelect(name, opt)}
          className={`px-3 py-1 rounded-full text-sm font-medium border transition ${
            selected?.includes(opt)
              ? "bg-blue-600 text-white border-blue-600"
              : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
          }`}
        >
          {opt}
        </button>
      ))}
    </div>
  );
};
