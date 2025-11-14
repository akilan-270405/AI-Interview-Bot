import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import resumeService from "../services/resumeService.js";

export default function ResumeUpload() {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("");
  const [score, setScore] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const navigate = useNavigate();

  // Load persisted analysis/score if present
  useEffect(() => {
    try {
      const savedAnalysis = localStorage.getItem("resumeAnalysis");
      const savedScore = localStorage.getItem("resumeScore");
      if (savedAnalysis && savedScore) {
        setAnalysis(JSON.parse(savedAnalysis));
        setScore(Number(savedScore));
      }
    } catch (error) {
      console.error("Error loading saved analysis:", error);
    }
  }, []);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      // Validate by extension (MIME can be unreliable in some browsers)
      const name = selectedFile.name?.toLowerCase() || "";
      const allowedExt = [".pdf", ".doc", ".docx"];
      const hasAllowedExt = allowedExt.some(ext => name.endsWith(ext));
      if (!hasAllowedExt) {
        setStatus("❌ Please select a PDF, DOC, or DOCX file");
        return;
      }

      // Validate file size (20MB limit, keep in sync with server)
      if (selectedFile.size > 20 * 1024 * 1024) {
        setStatus("❌ File size must be less than 20MB");
        return;
      }

      setFile(selectedFile);
      setStatus("");
      setScore(null);
      setAnalysis(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setStatus("⚠️ Please select a file first!");
      return;
    }

    try {
      setProcessing(true);
      setStatus("📤 Uploading resume...");
      setProgress(10);

      // Try to upload file to backend first
      try {
        const uploadResult = await resumeService.uploadResume(file);
        setProgress(30);

        // If backend returned completed analysis directly (direct mode), skip polling
        if (uploadResult && uploadResult.status === "completed" && uploadResult.analysis) {
          const analysisData = uploadResult.analysis;
          const questionsData = uploadResult.questions || {};

          setScore(Math.round(analysisData.matchPercentage));
          setAnalysis(analysisData);

          try {
            localStorage.setItem("resumeAnalysis", JSON.stringify(analysisData));
            localStorage.setItem("resumeScore", String(Math.round(analysisData.matchPercentage)));
            if (questionsData.quiz) {
              localStorage.setItem("quizQuestions", JSON.stringify(questionsData.quiz));
            }
            if (questionsData.coding) {
              localStorage.setItem("codingQuestions", JSON.stringify(questionsData.coding));
            }
          } catch (error) {
            console.error("Error saving to localStorage:", error);
          }

          setStatus("✅ Resume analyzed successfully!");
          setTimeout(() => {
            setProcessing(false);
            setProgress(0);
          }, 1500);
          return;
        }

        setStatus("🔍 Analyzing resume with AI...");

        // Poll for completion
        const analysisResult = await resumeService.pollForCompletion(uploadResult.resumeId);
        setProgress(100);

        // Extract data
        const analysisData = analysisResult.analysis;
        const questionsData = analysisResult.questions;
        
        setScore(Math.round(analysisData.matchPercentage));
        setAnalysis(analysisData);
        
        // Persist for later navigation back
        try {
          localStorage.setItem("resumeAnalysis", JSON.stringify(analysisData));
          localStorage.setItem("resumeScore", String(Math.round(analysisData.matchPercentage)));
          localStorage.setItem("resumeId", uploadResult.resumeId);
          
          if (questionsData.quiz) {
            localStorage.setItem("quizQuestions", JSON.stringify(questionsData.quiz));
          }
          if (questionsData.coding) {
            localStorage.setItem("codingQuestions", JSON.stringify(questionsData.coding));
          }
        } catch (error) {
          console.error("Error saving to localStorage:", error);
        }

        setStatus("✅ Resume analyzed successfully!");
        
        // Reset processing state after a delay
        setTimeout(() => {
          setProcessing(false);
          setProgress(0);
        }, 2000);

      } catch (backendError) {
        console.warn("Backend not available, using demo analysis:", backendError);
        
        // Fallback: Generate mock analysis for demo purposes
        setStatus("🔍 Generating demo analysis...");
        setProgress(50);
        
        // Simulate processing time
        await new Promise(resolve => setTimeout(resolve, 2000));
        setProgress(100);
        
        // Generate mock analysis based on file name
        const fileName = file.name.toLowerCase();
        const mockAnalysis = generateMockAnalysis(fileName);
        
        setScore(mockAnalysis.matchPercentage);
        setAnalysis(mockAnalysis);
        
        // Save mock data
        try {
          localStorage.setItem("resumeAnalysis", JSON.stringify(mockAnalysis));
          localStorage.setItem("resumeScore", String(mockAnalysis.matchPercentage));
          localStorage.setItem("resumeId", "demo-" + Date.now());
          
          // Generate mock questions
          const mockQuestions = generateMockQuestions();
          localStorage.setItem("quizQuestions", JSON.stringify(mockQuestions.quiz));
          localStorage.setItem("codingQuestions", JSON.stringify(mockQuestions.coding));
        } catch (error) {
          console.error("Error saving to localStorage:", error);
        }
        
        setStatus("✅ Demo analysis completed! (Backend not available)");
        
        setTimeout(() => {
          setProcessing(false);
          setProgress(0);
        }, 1500);
      }

    } catch (error) {
      console.error("Upload/analysis error:", error);
      setStatus(`❌ ${error.message}`);
      setProcessing(false);
      setProgress(0);
    }
  };

  // Generate mock analysis for demo purposes
  const generateMockAnalysis = (fileName) => {
    const skills = ["JavaScript", "React", "Node.js", "Python", "SQL", "Git", "HTML", "CSS"];
    const randomSkills = skills.sort(() => 0.5 - Math.random()).slice(0, 4);
    const score = Math.floor(Math.random() * 30) + 70; // Score between 70-100
    
    return {
      matchPercentage: score,
      summary: `Your resume shows strong technical skills in ${randomSkills.join(", ")}. You have ${score}% match with our requirements.`,
      matchedSkills: randomSkills,
      strengths: `Strong foundation in ${randomSkills[0]} and ${randomSkills[1]}. Good project experience and problem-solving skills.`,
      weaknesses: `Could benefit from more experience in cloud technologies and advanced ${randomSkills[2]} frameworks.`,
      recommendations: `Consider adding certifications in cloud platforms and contributing to open-source projects to strengthen your profile.`
    };
  };

  // Generate mock questions for demo
  const generateMockQuestions = () => {
    return {
      quiz: [
        {
          question: "What is the difference between let, const, and var in JavaScript?",
          options: ["No difference", "Scope and hoisting behavior", "Only syntax", "Performance"],
          correct: 1
        },
        {
          question: "What is React's virtual DOM?",
          options: ["Real DOM", "JavaScript representation", "CSS framework", "Database"],
          correct: 1
        }
      ],
      coding: [
        {
          problem: "Write a function to reverse a string in JavaScript.",
          language: "javascript",
          testCases: [
            { input: "hello", expected: "olleh" },
            { input: "world", expected: "dlrow" }
          ]
        }
      ]
    };
  };

  const clearData = () => {
    setFile(null);
    setStatus("");
    setScore(null);
    setAnalysis(null);
    setProcessing(false);
    setProgress(0);
    
    // Clear localStorage
    const keys = [
      "resumeAnalysis",
      "resumeScore", 
      "resumeId",
      "quizQuestions",
      "codingQuestions",
      "round1Score",
      "round1Completed",
      "round2Score", 
      "round2Completed",
      "round3Score",
      "round3Completed"
    ];
    keys.forEach(key => localStorage.removeItem(key));
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-6">
      <div className="bg-white p-10 rounded-2xl shadow-lg w-full max-w-4xl">
        {/* Title */}
        <h1 className="text-3xl font-bold text-center text-gray-800 mb-6">
          📄 Resume Analysis & Interview Setup
        </h1>
        
        <p className="text-gray-600 text-center mb-8">
          Upload your resume (PDF/DOC/DOCX). Our AI will analyze your skills and generate personalized interview questions.
        </p>

        {/* File Upload Section */}
        {!analysis && (
          <div className="mb-8">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-indigo-400 transition-colors">
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileChange}
                disabled={processing}
                className="block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 
                           file:rounded-full file:border-0 file:text-sm file:font-semibold 
                           file:bg-indigo-600 file:text-white hover:file:bg-indigo-700
                           disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <p className="mt-4 text-sm text-gray-500">
                Supported formats: PDF, DOC, DOCX (Max 20MB)
              </p>
            </div>

            {/* Upload Button */}
            <button
              onClick={handleUpload}
              disabled={!file || processing}
              className="w-full mt-4 bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {processing ? "🔄 Processing..." : "🚀 Upload & Analyze Resume"}
            </button>

            {/* Progress Bar */}
            {processing && (
              <div className="mt-4">
                <div className="bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
                <p className="text-sm text-gray-600 mt-2 text-center">
                  {progress < 30 ? "Uploading..." : progress < 100 ? "Analyzing with AI..." : "Complete!"}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Status Message */}
        {status && (
          <div className={`p-4 rounded-lg mb-6 text-center font-medium ${
            status.includes("✅") ? "bg-green-100 text-green-800" :
            status.includes("❌") ? "bg-red-100 text-red-800" :
            status.includes("⚠️") ? "bg-yellow-100 text-yellow-800" :
            "bg-blue-100 text-blue-800"
          }`}>
            {status}
          </div>
        )}

        {/* Analysis Results */}
        {analysis && (
          <div className="space-y-6">
            {/* Score Display */}
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-xl border">
              <h2 className="text-2xl font-bold text-gray-800 text-center mb-4">📊 Resume Analysis Score</h2>
              <div className="text-center">
                <div className="text-6xl font-extrabold text-indigo-600 mb-2">{score}/100</div>
                <p className="text-lg text-gray-700 mb-4">{analysis.summary}</p>
                
                {/* Skills */}
                {analysis.matchedSkills && analysis.matchedSkills.length > 0 && (
                  <div className="mb-4">
                    <p className="font-semibold text-gray-700 mb-2">Identified Skills:</p>
                    <div className="flex flex-wrap gap-2 justify-center">
                      {analysis.matchedSkills.map((skill, index) => (
                        <span 
                          key={index}
                          className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Detailed Analysis */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-green-50 p-4 rounded-lg">
                <h3 className="font-bold text-green-800 mb-2">✅ Strengths</h3>
                <p className="text-green-700 text-sm">{analysis.strengths}</p>
              </div>
              
              <div className="bg-yellow-50 p-4 rounded-lg">
                <h3 className="font-bold text-yellow-800 mb-2">⚠️ Areas for Improvement</h3>
                <p className="text-yellow-700 text-sm">{analysis.weaknesses}</p>
              </div>
            </div>

            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-bold text-blue-800 mb-2">💡 Recommendations</h3>
              <p className="text-blue-700 text-sm">{analysis.recommendations}</p>
            </div>

            {/* Eligibility Gate: Only show rounds if score >= 80 */}
            {Number(score) >= 80 ? (
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={() => navigate("/round1")}
                  className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition"
                >
                  ▶ Start Round 1 (Quiz)
                </button>

                <button
                  onClick={() => navigate("/round2")}
                  className={`px-6 py-3 rounded-lg font-semibold transition ${
                    localStorage.getItem("round1Completed") === "true" 
                      ? "bg-yellow-600 text-white hover:bg-yellow-700" 
                      : "bg-gray-300 text-gray-600 cursor-not-allowed"
                  }`}
                  disabled={localStorage.getItem("round1Completed") !== "true"}
                >
                  ▶ Start Round 2 (Coding)
                </button>

                <button
                  onClick={() => navigate("/round3")}
                  className={`px-6 py-3 rounded-lg font-semibold transition ${
                    localStorage.getItem("round2Completed") === "true" 
                      ? "bg-pink-600 text-white hover:bg-pink-700" 
                      : "bg-gray-300 text-gray-600 cursor-not-allowed"
                  }`}
                  disabled={localStorage.getItem("round2Completed") !== "true"}
                >
                  ▶ Start Round 3 (HR)
                </button>
              </div>
            ) : (
              <div className="text-center p-6 bg-red-50 border border-red-200 rounded-xl">
                <p className="text-red-700 font-semibold text-lg">Better luck next time</p>
                <p className="text-red-600 text-sm mt-1">Your resume score is {score}. You need at least 80 to proceed to the interview rounds.</p>
              </div>
            )}

            {/* Progress Tracking */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
              <div className="p-4 bg-white rounded-lg border text-center">
                <h4 className="font-semibold text-gray-800">Round 1</h4>
                <p className="text-sm text-gray-600">Score: {localStorage.getItem("round1Score") || "-"}</p>
                <p className="text-sm text-gray-600">
                  Status: {localStorage.getItem("round1Completed") === "true" ? "✅ Completed" : "⏳ Pending"}
                </p>
              </div>
              
              <div className="p-4 bg-white rounded-lg border text-center">
                <h4 className="font-semibold text-gray-800">Round 2</h4>
                <p className="text-sm text-gray-600">Score: {localStorage.getItem("round2Score") || "-"}</p>
                <p className="text-sm text-gray-600">
                  Status: {localStorage.getItem("round2Completed") === "true" ? "✅ Completed" : "⏳ Pending"}
                </p>
              </div>
              
              <div className="p-4 bg-white rounded-lg border text-center">
                <h4 className="font-semibold text-gray-800">Round 3</h4>
                <p className="text-sm text-gray-600">Score: {localStorage.getItem("round3Score") || "-"}</p>
                <p className="text-sm text-gray-600">
                  Status: {localStorage.getItem("round3Completed") === "true" ? "✅ Completed" : "⏳ Pending"}
                </p>
              </div>
            </div>

            {/* Reset Button */}
            <div className="text-center">
              <button
                onClick={clearData}
                className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition text-sm"
              >
                🔄 Upload New Resume
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}