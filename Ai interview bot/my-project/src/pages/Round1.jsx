import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

// Default fallback questions
const defaultQuestions = [
  { id: 1, question: "What is JavaScript?", options: ["Programming Language", "Database", "Operating System", "Browser"], answer: "Programming Language", difficulty: "Easy", category: "General" },
  { id: 2, question: "What does HTML stand for?", options: ["HyperText Markup Language", "High Tech Modern Language", "Home Tool Markup Language", "Hyperlink Text Markup Language"], answer: "HyperText Markup Language", difficulty: "Easy", category: "Web Development" },
  { id: 3, question: "Which method is used to add an element to the end of an array in JavaScript?", options: ["push()", "pop()", "shift()", "unshift()"], answer: "push()", difficulty: "Medium", category: "JavaScript" },
  { id: 4, question: "What is the purpose of CSS?", options: ["To structure web pages", "To style web pages", "To add interactivity", "To store data"], answer: "To style web pages", difficulty: "Easy", category: "Web Development" },
  { id: 5, question: "Which of the following is NOT a JavaScript data type?", options: ["string", "boolean", "float", "object"], answer: "float", difficulty: "Medium", category: "JavaScript" }
];

export default function Round1() {
  const navigate = useNavigate();
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(60 * 60); // 1 hour
  const [warnings, setWarnings] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  // Load dynamic questions from localStorage or use defaults
  const questions = useMemo(() => {
    try {
      const saved = localStorage.getItem("quizQuestions");
      const parsed = saved ? JSON.parse(saved) : null;
      if (Array.isArray(parsed) && parsed.length > 0) {
        console.log("Using dynamic questions:", parsed.length);
        return parsed;
      }
    } catch (error) {
      console.error("Error loading quiz questions:", error);
    }
    console.log("Using default questions:", defaultQuestions.length);
    return defaultQuestions;
  }, []);

  // Timer
  useEffect(() => {
    if (timeLeft <= 0 || submitted) return;
    const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, submitted]);

  // Auto-submit when time runs out
  useEffect(() => {
    if (timeLeft <= 0 && !submitted) {
      handleSubmit();
    }
  }, [timeLeft, submitted]);

  // Anti-cheating detection
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        handleMalpractice("⚠️ Tab switch detected!");
      }
    };

    const handleCopyPaste = (e) => {
      e.preventDefault();
      handleMalpractice("⚠️ Copy/Paste not allowed!");
    };

    const handleScreenshot = (e) => {
      if (e.key === "PrintScreen") {
        e.preventDefault();
        handleMalpractice("⚠️ Screenshots not allowed!");
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    document.addEventListener("copy", handleCopyPaste);
    document.addEventListener("paste", handleCopyPaste);
    document.addEventListener("keydown", handleScreenshot);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      document.removeEventListener("copy", handleCopyPaste);
      document.removeEventListener("paste", handleCopyPaste);
      document.removeEventListener("keydown", handleScreenshot);
    };
  }, []);

  const handleMalpractice = (msg) => {
    alert(msg);
    setWarnings((prev) => {
      if (prev + 1 >= 3) {
        navigate("/dashboard", { state: { terminated: true } });
      }
      return prev + 1;
    });
  };

  const handleAnswer = (qId, option) => {
    if (submitted) return;
    setAnswers({ ...answers, [qId]: option });
  };

  const nextQ = () => {
    if (currentQ < questions.length - 1) setCurrentQ(currentQ + 1);
  };

  const prevQ = () => {
    if (currentQ > 0) setCurrentQ(currentQ - 1);
  };

  const handleSubmit = () => {
    if (submitted) return;
    
    setSubmitted(true);
    
    // Calculate score
    const total = questions.length;
    const correct = Object.entries(answers).reduce((acc, [qid, ans]) => {
      const q = questions.find((qq) => String(qq.id) === String(qid));
      return acc + (q && q.answer === ans ? 1 : 0);
    }, 0);
    
    const scorePct = Math.round((correct / total) * 100);
    
    // Save results
    localStorage.setItem("round1Score", String(scorePct));
    localStorage.setItem("round1Completed", "true");
    
    // Show results briefly then navigate
    setTimeout(() => {
      navigate("/resume");
    }, 2000);
  };

  const formatTime = (seconds) => {
    const m = String(Math.floor(seconds / 60)).padStart(2, "0");
    const s = String(seconds % 60).padStart(2, "0");
    return `${m}:${s}`;
  };

  const getProgress = () => {
    return Math.round(((currentQ + 1) / questions.length) * 100);
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-green-50">
        <div className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-md">
          <div className="text-6xl mb-4">✅</div>
          <h2 className="text-2xl font-bold text-green-700 mb-4">Round 1 Completed!</h2>
          <p className="text-gray-600 mb-4">Redirecting to results...</p>
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-r from-indigo-50 to-purple-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-800">📝 Round 1 - Technical Quiz</h1>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">
                Question {currentQ + 1} of {questions.length}
              </span>
              <div className="w-32 bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${getProgress()}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {/* Status Bar */}
          <div className="flex justify-between items-center mb-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-4">
              <span className="text-red-600 font-bold">⏰ {formatTime(timeLeft)}</span>
              <span className="text-yellow-600 font-semibold">⚠️ Warnings: {warnings}/3</span>
            </div>
            <div className="text-sm text-gray-600">
              {Object.keys(answers).length} / {questions.length} answered
            </div>
          </div>

          {/* Question */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium">
                {questions[currentQ].difficulty || "Medium"}
              </span>
              <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
                {questions[currentQ].category || "General"}
              </span>
            </div>
            
            <h2 className="text-xl font-bold text-gray-800 mb-6">
              {questions[currentQ].id}. {questions[currentQ].question}
            </h2>

            {/* Options */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {questions[currentQ].options.map((opt, index) => (
                <button
                  key={opt}
                  onClick={() => handleAnswer(questions[currentQ].id, opt)}
                  className={`py-4 px-6 rounded-xl text-left font-medium transition transform hover:scale-105 shadow-sm border-2 ${
                    answers[questions[currentQ].id] === opt
                      ? "bg-green-500 text-white border-green-500"
                      : "bg-white text-gray-800 border-gray-200 hover:border-indigo-300 hover:bg-indigo-50"
                  }`}
                >
                  <span className="font-bold mr-3">{String.fromCharCode(65 + index)}.</span>
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div className="flex justify-between items-center">
            <button
              onClick={prevQ}
              disabled={currentQ === 0}
              className="px-6 py-2 bg-gray-300 rounded-lg shadow hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              ◀ Previous
            </button>

            <div className="flex gap-2">
              {questions.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentQ(index)}
                  className={`w-8 h-8 rounded-full text-sm font-medium transition ${
                    index === currentQ
                      ? "bg-indigo-600 text-white"
                      : answers[questions[index].id]
                      ? "bg-green-500 text-white"
                      : "bg-gray-200 text-gray-600 hover:bg-gray-300"
                  }`}
                >
                  {index + 1}
                </button>
              ))}
            </div>

            {currentQ === questions.length - 1 ? (
              <button
                onClick={handleSubmit}
                className="px-6 py-2 bg-green-600 text-white rounded-lg shadow hover:bg-green-700 transition"
              >
                ✅ Submit Quiz
              </button>
            ) : (
              <button
                onClick={nextQ}
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg shadow hover:bg-indigo-700 transition"
              >
                Next ▶
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}