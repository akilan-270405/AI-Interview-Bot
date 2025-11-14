import { motion } from "framer-motion";

export default function LearnMore() {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-purple-900 via-indigo-900 to-pink-800 text-white px-8 overflow-y-auto">
      {/* Title */}
      <motion.h1
        initial={{ opacity: 0, y: -40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="text-5xl font-extrabold text-center mb-8 drop-shadow-lg"
      >
        📜 Roles & Regulations
      </motion.h1>

      {/* Rules Section */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.3 }}
        className="bg-white text-gray-800 rounded-2xl shadow-2xl p-10 max-w-3xl w-full"
      >
        <h2 className="text-2xl font-bold mb-6 text-center text-indigo-700">
          Rules to follow during the AI Interview
        </h2>
        <ul className="space-y-4 text-lg">
          <li>⏳ Each round has a <strong>1-hour time limit</strong>.</li>
          <li>🚫 <strong>Tab switching</strong> is strictly not allowed.</li>
          <li>👀 Unusual movements / malpractice → <strong>2 alerts</strong>, then termination.</li>
          <li>📝 Rounds: 
            <ul className="ml-6 list-disc">
              <li>Round 1: Aptitude & Reasoning</li>
              <li>Round 2: Technical Interview (coding/domain)</li>
              <li>Round 3: HR Interview (AI-powered)</li>
            </ul>
          </li>
          <li>✅ Successfully clearing all rounds → Scores auto-sent to HR.</li>
        </ul>

        {/* FAQ Section */}
        <h2 className="text-2xl font-bold mt-10 mb-6 text-center text-indigo-700">
          ❓ Frequently Asked Questions (FAQ)
        </h2>
        <div className="space-y-6 text-lg">
          <div>
            <p className="font-semibold">👉 How are results shared?</p>
            <p className="text-gray-600">
              Results are automatically stored and sent to the HR dashboard after you complete all rounds.
            </p>
          </div>
          <div>
            <p className="font-semibold">👉 Can I retake a round?</p>
            <p className="text-gray-600">
              No, once you submit a round, you cannot retake it unless HR resets your test.
            </p>
          </div>
          <div>
            <p className="font-semibold">👉 What happens if my internet disconnects?</p>
            <p className="text-gray-600">
              The system will auto-pause for a short duration. If disconnection continues, your test will be terminated.
            </p>
          </div>
          <div>
            <p className="font-semibold">👉 How does the HR interview work?</p>
            <p className="text-gray-600">
              AI will ask behavioral & situational questions. Your answers will be analyzed for clarity, confidence, and communication.
            </p>
          </div>
        </div>

        <div className="flex justify-center mt-10">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => (window.location.href = "/")}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl shadow-lg transition"
          >
            ⬅ Back to Home
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
