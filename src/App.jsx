import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// Pages
import LandingPage from "./pages/Landing";
import ScanPage from "./pages/ScanPage";
import AnalyzePage from "./components/AnalyzePage";
import ResultPage from "./pages/ResultPage";
import Login from "./pages/Login"; // or wherever your files are
import Signup from "./pages/Signup";
import HealthProfile from "./pages/HealthProfile";
import PersonalDash from "./pages/PersonalDash";
import EditProfile from "./pages/EditProfile";
import NutritionProtocol from "./components/NutritionProtocol.jsx";
import Profile from "./pages/Profile.jsx";
import Navbar from "./components/NavBar.jsx";

// import Login from "./pages/Login";
// // import Signup from "./pages/Signup"; // Assuming you have a Signup page
// // // import Dashboard from "./pages/dashboard"; // Assuming you have a Dashboard page
// // // import CreateProfile from "./pages/CreateProfile"; // Assuming you have a CreateProfile page
// // // import PersonalDash from "./pages/PersonalDash"; // Assuming you have a PersonalDash page
// // import HealthProfile from "./pages/HealthProfile"; // Updated import for HealthProfile
// // Updated import for PersonalDash
// // import CameraLanding from "./pages/CameraLanding"; // for scan
// // import UploadPage from "./pages/UploadPage";       // for image upload
// // import Dashboard from "./pages/Dashboard";         // after login
// // import NotFound from "./pages/NotFound";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/scan" element={<ScanPage />} />
        <Route path="/analyze" element={<AnalyzePage />} />
        <Route path="/result" element={<ResultPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/health-profile" element={<HealthProfile />} />
        <Route path="/personaldashboard" element={<PersonalDash />} />
        <Route path="/edit-profile" element={<EditProfile />} />
        <Route path="/nutrition-protocol" element={<NutritionProtocol />} />
        <Route path="/Profile" element={<Profile />} />
        <Route path="/Navbar" element={<Navbar />} />
      </Routes>
    </Router>
  );
}

export default App;

// import React from "react";
// import UploadDish from "./components/UploadDish";

// function App() {
//   return (
//     <div className="min-h-screen bg-gray-50 flex items-center justify-center">
//       <UploadDish />
//     </div>
//   );
// }

// export default App;
// import React, { useState } from "react";
// import ImageUpload from "./components/ImageUpload";
// import ImageCompare from "./components/ImageCompare";
// import CompareResult from "./components/CompareResult";

// export default function App() {
//   const [images, setImages] = useState([]);
//   const [similarity, setSimilarity] = useState(null);

//   return (
//     <div className="min-h-screen p-6 bg-gray-100 flex flex-col items-center justify-center space-y-6">
//       <h1 className="text-3xl font-bold">Image Similarity Checker</h1>

//       <ImageUpload onImagesSelected={setImages} />

//       {images.length === 2 && (
//         <ImageCompare images={images} onCompareDone={setSimilarity} />
//       )}

//       {similarity !== null && <CompareResult similarity={similarity} />}
//     </div>
//   );
// }
