import React, { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";

export default function PersonalDashboard() {
  const [profile, setProfile] = useState(null);
  const [nutritionAdvice, setNutritionAdvice] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from("health_profiles")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (error || !data) {
        navigate("/health-profile"); // Redirect if no profile
      } else {
        setProfile(data);
      }
    };

    fetchProfile();
  }, [navigate]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/"); // Redirect after logout
  };

  if (!profile) {
    return <p className="text-center mt-10 text-lg">Loading profile...</p>;
  }

  const displayLimitedList = (arr) => {
    if (!arr || arr.length === 0) return "None";
    if (arr.length <= 1) return arr.join(" ");
    return arr.slice(0, 1).join(", ") + " and other";
  };

  const InfoRow = ({ label, value }) => (
    <div className="flex justify-between py-2">
      <span className="text-[15px]">{label}</span>
      <span className="font-semibold text-sm">{value}</span>
    </div>
  );

  const NotebookCard = ({ children }) => (
    <div className="m-2 p-6 bg-white rounded-xl shadow-lg border border-gray-200 ">
      <div className="divide-y divide-gray-300">{children}</div>
    </div>
  );

  const displayGoal = (goalString) => {
    if (!goalString) return "None";
    const goals = goalString.split(",").map((g) => g.trim());
    if (goals.length === 1) return goals[0];
    return `${goals[0]} and others`;
  };

  // --- TIMEFRAME CALCULATIONS ---
  const timeframe = profile.timeframe || 1;

  const dailyCalories = profile.calorie_needs
    ? Math.round(profile.calorie_needs / timeframe)
    : "N/A";

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-white to-blue-200 flex flex-col items-center justify-center px-4 py-12">
      <div className="bg-white w-[375px] h-[667px] rounded-2xl shadow-2xl overflow-auto relative flex flex-col">
        {/* Header */}
        <div className="bg-blue-600 w-full h-[50px] rounded-t-2xl border border-b-0 flex items-center px-5 p-5">
          <div className="flex space-x-4 text-white text-sm">
            <button onClick={() => navigate("/personaldashboard")}>Back</button>
          </div>

          <div className="flex-grow flex justify-center text-white text-sm">
            <div className="profile font-semibold text-sms">Profile</div>
          </div>

          <div className="text-sm text-white flex space-x-2">
            <button onClick={() => navigate("/edit-profile")}>Edit</button>
            <button onClick={handleLogout}>Logout</button>
          </div>
        </div>

        {/* Personal Info */}
        <NotebookCard>
          <InfoRow label="Name" value={profile.full_name} />
          <InfoRow label="Age" value={profile.age} />
          <InfoRow label="Gender" value={profile.gender} />
          <InfoRow label="Height" value={`${profile.height_cm} cm`} />
          <InfoRow label="Weight" value={`${profile.weight_kg} kg`} />
        </NotebookCard>

        {/* Health & Goals */}
        <NotebookCard>
          <InfoRow label="Birthday" value={profile.birthday} />
          <InfoRow label="BMI" value={profile.bmi} />
          <InfoRow
            label="Calories"
            value={`${dailyCalories} kcal/day (${profile.calorie_needs} kcal total over ${timeframe} day(s))`}
          />
          <InfoRow label="Activity Level" value={profile.activity_level} />
          <InfoRow label="Goal" value={displayGoal(profile.goal)} />
        </NotebookCard>

        {/* Lifestyle Info */}
        <NotebookCard>
          <InfoRow label="Eating Style" value={profile.eating_style} />
          <InfoRow label="Meals Per Day" value={profile.meals_per_day} />
          <InfoRow
            label="Allergens"
            value={displayLimitedList(profile.allergens)}
          />
          <InfoRow
            label="Health Conditions"
            value={displayLimitedList(profile.health_conditions)}
          />
        </NotebookCard>
      </div>
    </div>
  );
}
