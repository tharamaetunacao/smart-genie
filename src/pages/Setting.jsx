import React from "react";
import { useNavigate } from "react-router-dom";
import {
  FiHelpCircle,
  FiMail,
  FiFileText,
  FiAlertCircle,
  FiUser,
  FiLogOut,
} from "react-icons/fi";
import { supabase } from "../supabaseClient";
import FooterNav from "../components/FooterNav.jsx";

export default function Settings() {
  const navigate = useNavigate();

  const sections = [
    {
      title: "Help",
      items: [
        { label: "FAQ", icon: <FiHelpCircle />, path: "/faq" },
        { label: "Contact Us", icon: <FiMail />, path: "/contact-us" },
      ],
    },
    {
      title: "Legal",
      items: [
        { label: "Terms & Conditions", icon: <FiFileText />, path: "/terms" },
        { label: "Disclaimer", icon: <FiAlertCircle />, path: "/disclaimer" },
      ],
    },
    {
      title: "Manage Account",
      items: [
        { label: "Account Management", icon: <FiUser />, path: "/account" },
      ],
    },
  ];

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (!error) {
      navigate("/", { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-white to-blue-200 flex justify-center items-center px-4 py-12">
      <div className="bg-white w-[375px] rounded-2xl shadow-2xl overflow-auto max-h-[90vh] flex flex-col">
        {/* HEADER */}
        <div className="bg-blue-600 w-full h-[50px] rounded-t-2xl border border-b-0 flex items-center justify-center">
          <div className="font-semibold text-white text-sm">Settings</div>
        </div>

        {/* CONTENT */}
        <div className="p-6 space-y-6 flex-1 overflow-auto">
          {sections.map((section, idx) => (
            <div key={idx}>
              <h2 className="text-sm font-bold text-gray-500 mb-2">
                {section.title}
              </h2>
              <div className="bg-white rounded-xl border shadow-sm divide-y">
                {section.items.map((item, i) => (
                  <button
                    key={i}
                    onClick={() => navigate(item.path)}
                    className="flex items-center gap-3 w-full p-4 text-left hover:bg-gray-50 transition"
                  >
                    <span className="text-blue-500">{item.icon}</span>
                    <span className="text-gray-700 font-medium">
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))}

          {/* LOGOUT BUTTON */}
          <div>
            <h2 className="text-sm font-bold text-gray-500 mb-2">Account</h2>
            <div className="bg-white rounded-xl border shadow-sm">
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 w-full p-4 text-left text-red-600 hover:bg-gray-50 transition"
              >
                <FiLogOut />
                <span className="font-medium">Logout</span>
              </button>
            </div>
          </div>
        </div>

        {/* FOOTER NAV */}
        <FooterNav />
      </div>
    </div>
  );
}
