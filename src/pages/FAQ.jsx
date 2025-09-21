import { useState } from "react";
import { useNavigate } from "react-router-dom"; // <-- import useNavigate

const faqs = [
  {
    question: "What is Smart Genie?",
    answer:
      "Smart Genie is a smart recipe and meal planning app that suggests meals based on your preferences, health goals, and available ingredients.",
  },
  {
    question: "Is Smart Genie free?",
    answer:
      "Yes! You can access many features for free. Premium features like personalized meal plans may require a subscription.",
  },
  {
    question: "Which devices support Smart Genie?",
    answer:
      "Smart Genie is available on web and mobile devices. You can access it through your browser or install the mobile app.",
  },
  {
    question: "Can I filter recipes by dietary restrictions?",
    answer:
      "Absolutely! You can filter recipes for allergies, dietary preferences (like vegan or keto), and health conditions.",
  },
  {
    question: "How do I save my favorite recipes?",
    answer:
      "Simply click the 'Save' button on any recipe. Your saved recipes will appear in the 'Favorites' section for quick access.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(null);
  const navigate = useNavigate(); // <-- initialize navigate

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-white to-blue-200 flex justify-center items-center px-4 py-12">
      {/* Fixed Card */}
      <div className="bg-white w-[375px] h-[600px] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-blue-600 w-full h-[50px] flex items-center justify-start px-4 rounded-t-2xl border border-b-0">
          {/* Back Button */}
          <button
            onClick={() => navigate("/settings")}
            className="text-white text-sm "
          >
            Back
          </button>
          <div className="font-semibold text-white text-sm text-center flex-1">
            FAQ
          </div>
        </div>

        {/* FAQ Content */}
        <div className="p-4 flex-1 overflow-auto space-y-3">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="border border-gray-200 rounded-lg p-3 shadow-sm hover:shadow-md transition"
            >
              <button
                className="w-full text-left flex justify-between items-center font-medium text-gray-800 focus:outline-none"
                onClick={() => toggleFAQ(index)}
              >
                <span>{faq.question}</span>
                <span className="text-blue-600 text-lg font-bold">
                  {openIndex === index ? "−" : "+"}
                </span>
              </button>
              {openIndex === index && (
                <p className="mt-2 text-gray-600 text-sm">{faq.answer}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
