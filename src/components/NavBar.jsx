import React from "react";

const Navbar = () => {
  return (
    <nav className="bg-white shadow-md px-6 py-4 flex justify-between items-center">
      {/* Left side: Logo / Brand */}
      <div className="text-2xl font-bold text-indigo-600">SmartGenie</div>

      {/* Right side: Buttons */}
      <div className="space-x-4">
        <button className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition">
          Login
        </button>
        <button className="px-4 py-2 border border-indigo-600 text-indigo-600 rounded hover:bg-indigo-50 transition">
          Sign In
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
