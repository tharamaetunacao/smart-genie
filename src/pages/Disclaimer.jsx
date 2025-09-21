import { useNavigate } from "react-router-dom";

export default function Disclaimer() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-white to-blue-200 flex justify-center items-center px-4 py-12">
      {/* Fixed Card */}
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
            Disclaimer
          </div>
        </div>

        {/* Disclaimer Content */}
        <div className="p-4 flex-1 overflow-auto space-y-4 text-gray-700 text-sm">
          <h2 className="font-semibold text-gray-800">
            1. General Information
          </h2>
          <p>
            The content provided in Smart Genie is for general informational
            purposes only. While we strive to provide accurate and up-to-date
            information, we make no guarantees about the completeness,
            reliability, or accuracy of any content.
          </p>

          <h2 className="font-semibold text-gray-800">2. Not Medical Advice</h2>
          <p>
            Smart Genie is not a substitute for professional medical advice,
            diagnosis, or treatment. Always consult your physician or other
            qualified health provider with any questions regarding a medical
            condition or dietary needs.
          </p>

          <h2 className="font-semibold text-gray-800">3. No Liability</h2>
          <p>
            By using this app, you agree that Smart Genie and its developers are
            not liable for any direct, indirect, incidental, or consequential
            damages resulting from the use of the app, including health
            outcomes, data loss, or other issues.
          </p>

          <h2 className="font-semibold text-gray-800">4. External Links</h2>
          <p>
            Smart Genie may contain links to third-party websites or resources.
            We are not responsible for the content or practices of these
            external sites.
          </p>

          <h2 className="font-semibold text-gray-800">
            5. User Responsibility
          </h2>
          <p>
            Users are responsible for their own actions and decisions based on
            the information provided by the app. Always exercise caution and
            good judgment.
          </p>

          <h2 className="font-semibold text-gray-800">
            6. Changes to Disclaimer
          </h2>
          <p>
            We may update this disclaimer at any time without prior notice.
            Continued use of the app constitutes acceptance of the updated
            disclaimer.
          </p>

          <h2 className="font-semibold text-gray-800">7. Contact</h2>
          <p>
            For questions or concerns regarding this disclaimer, please contact
            us through the Contact Us page in the app.
          </p>
        </div>
      </div>
    </div>
  );
}
