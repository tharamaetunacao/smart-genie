import { useNavigate } from "react-router-dom";

export default function TermsAndConditions() {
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
            Terms & Conditions
          </div>
        </div>

        {/* Terms Content */}
        <div className="p-4 flex-1 overflow-auto space-y-4 text-gray-700 text-sm">
          <h2 className="font-semibold text-gray-800">1. Introduction</h2>
          <p>
            Welcome to Smart Genie. By accessing or using this app, you agree to
            be bound by these terms and conditions.
          </p>

          <h2 className="font-semibold text-gray-800">2. Use of the App</h2>
          <p>
            You agree to use Smart Genie for personal, non-commercial purposes
            only. Any misuse of the app, including sharing copyrighted material
            or harmful content, is strictly prohibited.
          </p>

          <h2 className="font-semibold text-gray-800">3. User Accounts</h2>
          <p>
            Users may need to create an account to access certain features. Keep
            your login information secure and notify us of any unauthorized
            access.
          </p>

          <h2 className="font-semibold text-gray-800">4. Privacy</h2>
          <p>
            Your personal information will be handled according to our Privacy
            Policy. By using the app, you consent to the collection and use of
            your data as described.
          </p>

          <h2 className="font-semibold text-gray-800">
            5. Intellectual Property
          </h2>
          <p>
            All content, recipes, images, and trademarks on Smart Genie are the
            property of the app or its licensors. You may not copy, modify, or
            distribute content without permission.
          </p>

          <h2 className="font-semibold text-gray-800">
            6. Limitation of Liability
          </h2>
          <p>
            Smart Genie is provided “as is.” We are not responsible for any
            damages, including health-related outcomes or loss of data,
            resulting from using the app.
          </p>

          <h2 className="font-semibold text-gray-800">7. Changes to Terms</h2>
          <p>
            We may update these Terms & Conditions at any time. Continued use of
            the app constitutes acceptance of the updated terms.
          </p>

          <h2 className="font-semibold text-gray-800">8. Contact Us</h2>
          <p>
            For questions regarding these terms, please contact us via the
            Contact Us page in the app.
          </p>
        </div>
      </div>
    </div>
  );
}
