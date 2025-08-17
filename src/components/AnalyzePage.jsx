// import React, { useEffect, useState } from "react";
// import { useLocation, useNavigate } from "react-router-dom";
// import { motion } from "framer-motion";
// import { supabase } from "../supabaseClient";

// // ---- pHash + brightness check ----
// const getImageHash = (src) =>
//   new Promise((resolve, reject) => {
//     const img = new Image();
//     img.crossOrigin = "Anonymous";
//     img.onload = () => {
//       const size = 8;
//       const canvas = document.createElement("canvas");
//       const ctx = canvas.getContext("2d", { willReadFrequently: true });
//       canvas.width = size;
//       canvas.height = size;

//       ctx.drawImage(img, 0, 0, size, size);
//       const imageData = ctx.getImageData(0, 0, size, size).data;

//       let grayscale = [];
//       let totalBrightness = 0;

//       for (let i = 0; i < imageData.length; i += 4) {
//         const gray =
//           0.299 * imageData[i] +
//           0.587 * imageData[i + 1] +
//           0.114 * imageData[i + 2];
//         grayscale.push(gray);
//         totalBrightness += gray;
//       }

//       const avgBrightness = totalBrightness / grayscale.length;

//       // If image is too dark
//       if (avgBrightness < 30) {
//         reject(new Error("TOO_DARK"));
//         return;
//       }

//       const avg =
//         grayscale.reduce((sum, val) => sum + val, 0) / grayscale.length;
//       const hash = grayscale.map((val) => (val > avg ? "1" : "0")).join("");
//       resolve(hash);
//     };
//     img.onerror = () => reject(new Error("FAILED_LOAD"));
//     img.src = src;
//   });

// const hammingDistance = (hash1, hash2) => {
//   let dist = 0;
//   for (let i = 0; i < hash1.length; i++) {
//     if (hash1[i] !== hash2[i]) dist++;
//   }
//   return dist;
// };

// export default function AnalyzePage() {
//   const location = useLocation();
//   const navigate = useNavigate();
//   const [imageSrc, setImageSrc] = useState(null);
//   const [isAnalyzing, setIsAnalyzing] = useState(false);
//   const [stepIndex, setStepIndex] = useState(0);
//   const [error, setError] = useState(null);

//   const steps = [
//     "Analyzing...",
//     "Identifying dish components",
//     "Calculating nutrition facts",
//     "Generating insights",
//     "This may take a few seconds...",
//   ];

//   useEffect(() => {
//     const stateImage = location.state?.image;
//     if (stateImage) {
//       setImageSrc(stateImage);
//       analyzeImage(stateImage);
//     } else {
//       navigate("/", { replace: true });
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [location.state]);

//   const analyzeImage = async (base64Image) => {
//     setIsAnalyzing(true);
//     setError(null);
//     setStepIndex(0);

//     try {
//       // Animated steps
//       for (let i = 0; i < steps.length; i++) {
//         setStepIndex(i);
//         await new Promise((r) => setTimeout(r, 1500));
//       }

//       let uploadedHash;
//       try {
//         uploadedHash = await getImageHash(base64Image);
//       } catch (err) {
//         if (err.message === "TOO_DARK") {
//           throw new Error("Image is too dark or unclear to analyze.");
//         }
//         if (err.message === "FAILED_LOAD") {
//           throw new Error("Failed to load uploaded image.");
//         }
//         throw err;
//       }

//       const { data: dishes, error } = await supabase
//         .from("dishinfo")
//         .select(
//           "id, name, image_url, calories, ingredient, store, description"
//         );

//       if (error) throw new Error(error.message);
//       if (!dishes || dishes.length === 0)
//         throw new Error("No dishes found in database.");

//       let bestMatch = null;
//       let lowestDistance = Infinity;

//       for (const dish of dishes) {
//         if (!dish.image_url) continue;
//         try {
//           const dishHash = await getImageHash(dish.image_url);
//           const distance = hammingDistance(uploadedHash, dishHash);

//           if (distance < lowestDistance) {
//             lowestDistance = distance;
//             bestMatch = dish;
//           }
//         } catch {
//           // skip broken images
//         }
//       }

//       if (!bestMatch) throw new Error("No matching dish found.");

//       const accuracy = ((64 - lowestDistance) / 64) * 100;

//       navigate("/result", {
//         state: {
//           dishId: bestMatch.id,
//           imageSrc: base64Image,
//           accuracy: accuracy.toFixed(2),
//         },
//       });
//     } catch (err) {
//       setError(err.message);
//     } finally {
//       setIsAnalyzing(false);
//     }
//   };

//   return (
//     <div className="min-h-screen w-full flex items-center justify-center p-2 bg-gray-100">
//       <div className="w-[375px] h-[667px] rounded-xl shadow-lg p-4 flex flex-col overflow-hidden bg-white">
//         {/* Scanner Frame */}
//         <div className="relative w-full h-[260px] rounded-xl overflow-hidden flex items-center justify-center mb-3">
//           {imageSrc && (
//             <img
//               src={imageSrc}
//               alt="Scanned"
//               className="w-[300px] h-[200px] object-cover rounded-xl"
//             />
//           )}
//           {isAnalyzing && (
//             <motion.div
//               className="absolute left-0 w-full h-[3px] bg-green-600/100 blur-3xl shadow-xl"
//               style={{ top: 0 }}
//               animate={{ top: ["0%", "100%", "0%"] }}
//               transition={{
//                 duration: 2.5,
//                 repeat: Infinity,
//                 ease: "easeInOut",
//               }}
//             />
//           )}
//           {/* Frame Corners */}
//           <div className="absolute inset-0 pointer-events-none">
//             <div className="absolute top-0 left-0 w-8 h-8 border-t-[4px] border-l-[4px] border-green-500 rounded-tl-xl" />
//             <div className="absolute top-0 right-0 w-8 h-8 border-t-[4px] border-r-[4px] border-green-500 rounded-tr-xl" />
//             <div className="absolute bottom-0 left-0 w-8 h-8 border-b-[4px] border-l-[4px] border-green-500 rounded-bl-xl" />
//             <div className="absolute bottom-0 right-0 w-8 h-8 border-b-[4px] border-r-[4px] border-green-500 rounded-br-xl" />
//           </div>
//         </div>

//         {/* Steps */}
//         {isAnalyzing && (
//           <div className="flex flex-col items-center gap-1 text-gray-700 text-xs mb-2 overflow-y-auto flex-grow">
//             {steps.map((step, index) => (
//               <div
//                 key={index}
//                 className={`flex items-center gap-2 font-medium transition-opacity duration-300 ${
//                   stepIndex >= index ? "opacity-100" : "opacity-30"
//                 }`}
//               >
//                 {step}
//                 {stepIndex === index && (
//                   <div className="w-3 h-3 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
//                 )}
//               </div>
//             ))}
//           </div>
//         )}

//         {/* Error message */}
//         {error && (
//           <p className="text-red-600 font-semibold mt-2 text-center px-2">
//             {error}
//           </p>
//         )}
//       </div>
//     </div>
//   );
// }
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "../supabaseClient";

// --- pHash + brightness check ---
const getImageHash = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.onload = () => {
      const size = 8;
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      canvas.width = size;
      canvas.height = size;
      ctx.drawImage(img, 0, 0, size, size);
      const imageData = ctx.getImageData(0, 0, size, size).data;

      let grayscale = [];
      let totalBrightness = 0;
      for (let i = 0; i < imageData.length; i += 4) {
        const gray =
          0.299 * imageData[i] +
          0.587 * imageData[i + 1] +
          0.114 * imageData[i + 2];
        grayscale.push(gray);
        totalBrightness += gray;
      }

      const avgBrightness = totalBrightness / grayscale.length;
      if (avgBrightness < 30) {
        reject(new Error("TOO_DARK"));
        return;
      }

      const avg =
        grayscale.reduce((sum, val) => sum + val, 0) / grayscale.length;
      const hash = grayscale.map((val) => (val > avg ? "1" : "0")).join("");
      resolve({ hash, brightness: avgBrightness });
    };
    img.onerror = () => reject(new Error("FAILED_LOAD"));
    img.src = src;
  });

const hammingDistance = (hash1, hash2) => {
  let dist = 0;
  for (let i = 0; i < hash1.length; i++) if (hash1[i] !== hash2[i]) dist++;
  return dist;
};

// --- Placeholder for Histogram & ORB ---
// You can implement these with OpenCV.js later if needed
const compareHist = async (imgSrc1, imgSrc2) => {
  // returns similarity score 0–1
  return 0.8; // placeholder
};
const orbCompare = async (imgSrc1, imgSrc2) => {
  // returns similarity score 0–1
  return 0.7; // placeholder
};

export default function AnalyzePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [imageSrc, setImageSrc] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [error, setError] = useState(null);

  const steps = [
    "Analyzing...",
    "Identifying dish components",
    "Calculating nutrition facts",
    "Generating insights",
    "This may take a few seconds...",
  ];

  useEffect(() => {
    const stateImage = location.state?.image;
    if (stateImage) {
      setImageSrc(stateImage);
      analyzeImage(stateImage);
    } else {
      navigate("/", { replace: true });
    }
  }, [location.state]);

  const analyzeImage = async (base64Image) => {
    setIsAnalyzing(true);
    setError(null);
    setStepIndex(0);

    try {
      // Animated steps
      for (let i = 0; i < steps.length; i++) {
        setStepIndex(i);
        await new Promise((r) => setTimeout(r, 1500));
      }

      const uploaded = await getImageHash(base64Image);

      const { data: dishes, error } = await supabase
        .from("dishinfo")
        .select(
          "id, name, image_url, calories, ingredient, store, description"
        );

      if (error) throw new Error(error.message);
      if (!dishes || dishes.length === 0)
        throw new Error("No dishes found in database.");

      let bestMatch = null;
      let bestScore = -Infinity;

      for (const dish of dishes) {
        if (!dish.image_url) continue;

        try {
          const dishHashObj = await getImageHash(dish.image_url);

          // --- Algorithm scores ---
          const phashDistance = hammingDistance(
            uploaded.hash,
            dishHashObj.hash
          );
          const phashScore = (64 - phashDistance) / 64; // 0–1

          const histScore = await compareHist(base64Image, dish.image_url); // 0–1
          const orbScore = await orbCompare(base64Image, dish.image_url); // 0–1

          // Weighted total score
          const totalScore =
            phashScore * 0.5 + histScore * 0.3 + orbScore * 0.2;

          if (totalScore > bestScore) {
            bestScore = totalScore;
            bestMatch = dish;
          }
        } catch {
          // skip broken images
        }
      }

      if (!bestMatch) throw new Error("No matching dish found.");

      const accuracy = (bestScore * 100).toFixed(2);

      navigate("/result", {
        state: { dishId: bestMatch.id, imageSrc: base64Image, accuracy },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-2 bg-gray-100">
      <div className="w-[375px] h-[667px] rounded-xl shadow-lg p-4 flex flex-col overflow-hidden bg-white">
        <div className="relative w-full h-[260px] rounded-xl overflow-hidden flex items-center justify-center mb-3">
          {imageSrc && (
            <img
              src={imageSrc}
              alt="Scanned"
              className="w-[300px] h-[200px] object-cover rounded-xl"
            />
          )}
          {isAnalyzing && (
            <motion.div
              className="absolute left-0 w-full h-[3px] bg-green-600/100 blur-3xl shadow-xl"
              style={{ top: 0 }}
              animate={{ top: ["0%", "100%", "0%"] }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          )}
        </div>

        {isAnalyzing && (
          <div className="flex flex-col items-center gap-1 text-gray-700 text-xs mb-2 overflow-y-auto flex-grow">
            {steps.map((step, index) => (
              <div
                key={index}
                className={`flex items-center gap-2 font-medium transition-opacity duration-300 ${
                  stepIndex >= index ? "opacity-100" : "opacity-30"
                }`}
              >
                {step}
                {stepIndex === index && (
                  <div className="w-3 h-3 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                )}
              </div>
            ))}
          </div>
        )}

        {error && (
          <p className="text-red-600 font-semibold mt-2 text-center px-2">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
