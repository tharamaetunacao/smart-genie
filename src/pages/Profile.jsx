import React, { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";
import FooterNav from "../components/FooterNav";

export default function PersonalDashboard() {
  const [profile, setProfile] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        navigate("/landing");
        return;
      }

      const { data, error } = await supabase
        .from("health_profiles")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (error || !data) {
        navigate("/health-profile");
      } else {
        setProfile(data);
      }
    };

    fetchProfile();

    const { data: subscription } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!session) {
          navigate("/landing", { replace: true });
        }
      }
    );

    return () => {
      subscription.subscription.unsubscribe();
    };
  }, [navigate]);

  if (!profile) {
    return <p className="text-center mt-10 text-lg">Loading profile...</p>;
  }

  const displayLimitedList = (arr) => {
    if (!arr || arr.length === 0) return "None";
    if (arr.length === 1) return arr[0];
    return `${arr[0]} and others`;
  };

  const InfoRow = ({ label, value }) => (
    <div className="flex justify-between py-2">
      <span className="text-[14px] text-gray-600">{label}</span>
      <span className="font-semibold text-[14px] text-gray-800">{value}</span>
    </div>
  );

  const NotebookCard = ({ title, children }) => (
    <div className="m-3 p-5 bg-white rounded-xl shadow-md border border-gray-100">
      {title && (
        <h3 className="text-base font-semibold mb-3 text-gray-700">{title}</h3>
      )}
      <div className="divide-y divide-gray-200">{children}</div>
    </div>
  );

  const displayGoal = (goalString) => {
    if (!goalString) return "None";
    const goals = goalString.split(",").map((g) => g.trim());
    if (goals.length === 1) return goals[0];
    return `${goals[0]} and others`;
  };

  const timeframe = profile.timeframe || 1;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-white to-blue-200 flex flex-col items-center justify-center px-4 py-8">
      <div className="bg-white w-[375px] h-[667px] rounded-2xl shadow-2xl overflow-hidden relative flex flex-col">
        {/* Header */}
        <div className="bg-blue-600 w-full h-[55px] rounded-t-2xl flex items-center justify-between px-5">
          <button
            onClick={() => navigate("/personaldashboard")}
            className="text-white text-sm hover:underline"
          >
            Back
          </button>

          <div className="text-white font-semibold text-sm">Profile</div>

          <div className="flex space-x-3 text-sm">
            <button
              onClick={() => navigate("/edit-profile")}
              className="text-white hover:underline"
            >
              Edit
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-2 pb-20">
          <NotebookCard title="Personal Info">
            <InfoRow label="Name" value={profile.full_name} />
            <InfoRow label="Age" value={profile.age} />
            <InfoRow label="Gender" value={profile.gender} />
            <InfoRow label="Height" value={`${profile.height_cm} cm`} />
            <InfoRow label="Weight" value={`${profile.weight_kg} kg`} />
          </NotebookCard>

          <NotebookCard title="Health & Goals">
            <InfoRow label="Birthday" value={profile.birthday} />
            <InfoRow label="BMI" value={profile.bmi} />
            <InfoRow
              label="Calories"
              value={`${profile.calorie_needs} kcal/day · ${
                profile.calorie_needs * timeframe
              } kcal / ${timeframe} day(s)`}
            />
            <InfoRow label="Activity Level" value={profile.activity_level} />
            <InfoRow label="Goal" value={displayGoal(profile.goal)} />
          </NotebookCard>

          <NotebookCard title="Lifestyle Info">
            <InfoRow label="Eating Style" value={profile.eating_style} />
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

        {/* Footer */}
        <FooterNav />
      </div>
    </div>
  );
}
