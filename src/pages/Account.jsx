import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";

export default function AccountManagement() {
  const navigate = useNavigate();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState(null);

  // Get current user
  useEffect(() => {
    const fetchUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) navigate("/login");
      else setUserId(user.id);
    };
    fetchUser();
  }, []);

  // Clear health profiles only
  const handleClearData = async () => {
    if (!userId) return;
    setLoading(true);

    try {
      const { error } = await supabase
        .from("health_profiles")
        .delete()
        .eq("user_id", userId);
      if (error) throw error;

      alert("All your health profiles have been cleared.");
      setConfirmClear(false);
    } catch (error) {
      console.error(error);
      alert("Failed to clear data.");
    } finally {
      setLoading(false);
    }
  };

  // Delete account + auth + health profiles via Edge Function
  const handleDeleteAccount = async () => {
    if (!userId) return;
    setLoading(true);

    try {
      const res = await fetch("/functions/v1/delete-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        alert("Your account and all data have been deleted.");
        navigate("/"); // redirect to home/login
      } else {
        throw new Error(data.error || "Failed to delete account.");
      }
    } catch (error) {
      console.error(error);
      alert("Failed to delete account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-white to-blue-200 flex justify-center items-center px-4 py-12">
      <div className="bg-white w-[375px] h-[600px] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-blue-600 w-full h-[50px] flex items-center justify-start px-4 rounded-t-2xl border border-b-0">
          <button
            onClick={() => navigate("/settings")}
            className="text-white text-sm hover:underline"
          >
            ← Back
          </button>
          <div className="font-semibold text-white text-sm text-center flex-1">
            Account Management
          </div>
        </div>

        {/* Content */}
        <div className="p-4 flex-1 overflow-auto flex flex-col justify-start space-y-6">
          <div className="text-gray-700 text-sm">
            Manage your account: delete account or clear your health profile
            data.
          </div>

          {/* Clear Data */}
          <div>
            {confirmClear ? (
              <div className="flex flex-col space-y-2">
                <div className="text-gray-700 text-sm">
                  Clear all health profiles?
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={handleClearData}
                    disabled={loading}
                    className="flex-1 bg-yellow-500 text-white py-2 rounded hover:bg-yellow-600 transition disabled:opacity-50"
                  >
                    Yes, Clear Data
                  </button>
                  <button
                    onClick={() => setConfirmClear(false)}
                    className="flex-1 bg-gray-300 text-gray-700 py-2 rounded hover:bg-gray-400 transition"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setConfirmClear(true)}
                className="w-full bg-yellow-500 text-white py-2 rounded hover:bg-yellow-600 transition"
              >
                Clear Health Profiles
              </button>
            )}
          </div>

          {/* Delete Account */}
          <div>
            {confirmDelete ? (
              <div className="flex flex-col space-y-2">
                <div className="text-gray-700 text-sm">
                  Delete your account permanently?
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={handleDeleteAccount}
                    disabled={loading}
                    className="flex-1 bg-red-600 text-white py-2 rounded hover:bg-red-700 transition disabled:opacity-50"
                  >
                    Yes, Delete Account
                  </button>
                  <button
                    onClick={() => setConfirmDelete(false)}
                    className="flex-1 bg-gray-300 text-gray-700 py-2 rounded hover:bg-gray-400 transition"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setConfirmDelete(true)}
                className="w-full bg-red-600 text-white py-2 rounded hover:bg-red-700 transition"
              >
                Delete Account
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
