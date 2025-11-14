// src/pages/Round3.jsx
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
// 2D HR-style avatar (SVG)

function HrAvatar2D() {
  return (
    <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      <defs>
        <linearGradient id="bgGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#eef2ff" />
          <stop offset="100%" stopColor="#e0e7ff" />
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#bgGrad)" rx="16" />
      {/* Shoulders / Suit */}
      <path d="M30 170 C 60 130, 140 130, 170 170 L 170 200 L 30 200 Z" fill="#1f2937" />
      {/* Shirt */}
      <path d="M85 110 L100 150 L115 110 Z" fill="#ffffff" />
      {/* Tie */}
      <path d="M100 150 L92 170 L108 170 Z" fill="#6366f1" />
      <circle cx="100" cy="80" r="38" fill="#fcd7bd" />
      {/* Hair */}
      <path d="M62 78 C 62 48, 138 48, 138 78 C 130 60, 70 60, 62 78 Z" fill="#111827" />
      {/* Eyes */}
      <ellipse cx="85" cy="82" rx="6" ry="4" fill="#111827" />
      <ellipse cx="115" cy="82" rx="6" ry="4" fill="#111827" />
      {/* Smile */}
      <path d="M84 98 Q 100 112, 116 98" stroke="#111827" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* Nameplate */}
      <rect x="130" y="150" width="40" height="18" rx="4" fill="#f3f4f6" stroke="#e5e7eb" />
      <text x="150" y="163" fontSize="8" textAnchor="middle" fill="#374151">HR</text>
    </svg>
  );
}

// 3D HR-style avatar with mouth animation
function HrAvatar3D({ talking = false }) {
  const groupRef = useRef(null);
  const mouthRef = useRef(null);
  const blinkRefLeft = useRef(null);
  const blinkRefRight = useRef(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    // Subtle idle rotation
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(t * 0.2) * 0.1;
    }
    // Mouth open/close when talking
    if (mouthRef.current) {
      const base = 0.08;
      const amp = talking ? 0.12 : 0.02;
      const speed = talking ? 8 : 2;
      const s = base + Math.abs(Math.sin(t * speed)) * amp;
      mouthRef.current.scale.y = THREE.MathUtils.clamp(s / base, 0.6, 2.0);
    }
    // Occasional eye blink
    const blink = Math.abs(Math.sin(t * 0.8)) > 0.98 ? 0.15 : 1;
    if (blinkRefLeft.current) blinkRefLeft.current.scale.y = blink;
    if (blinkRefRight.current) blinkRefRight.current.scale.y = blink;
  });

  return (
    <group ref={groupRef} position={[0, -0.4, 0]}>
      {/* Head */}
      <mesh position={[0, 1.4, 0]} castShadow>
        <sphereGeometry args={[0.35, 32, 32]} />
        <meshStandardMaterial color="#fcd7bd" />
      </mesh>

      {/* Hair */}
      <mesh position={[0, 1.6, -0.05]}>
        <sphereGeometry args={[0.36, 32, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#111827" />
      </mesh>

      {/* Eyes */}
      <mesh ref={blinkRefLeft} position={[-0.12, 1.5, 0.28]}>
        <boxGeometry args={[0.08, 0.04, 0.02]} />
        <meshStandardMaterial color="#111827" />
      </mesh>
      <mesh ref={blinkRefRight} position={[0.12, 1.5, 0.28]}>
        <boxGeometry args={[0.08, 0.04, 0.02]} />
        <meshStandardMaterial color="#111827" />
      </mesh>

      {/* Mouth */}
      <mesh ref={mouthRef} position={[0, 1.35, 0.31]}>
        <boxGeometry args={[0.16, 0.08, 0.02]} />
        <meshStandardMaterial color="#ef4444" />
      </mesh>

      {/* Body/Suit */}
      <mesh position={[0, 0.65, 0]}>
        <boxGeometry args={[0.8, 1.1, 0.35]} />
        <meshStandardMaterial color="#1f2937" />
      </mesh>
      {/* Shirt */}
      <mesh position={[0, 0.9, 0.18]}>
        <boxGeometry args={[0.4, 0.4, 0.02]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      {/* Tie */}
      <mesh position={[0, 0.7, 0.19]}>
        <boxGeometry args={[0.12, 0.35, 0.02]} />
        <meshStandardMaterial color="#6366f1" />
      </mesh>
    </group>
  );
}

export default function Round3() {
  const navigate = useNavigate();
  const userId = localStorage.getItem("userId");


  // HR Interview Questions
  const questions = [
    {
      id: 1,
      question: "Tell me about yourself and why you are interested in this role.",
    },
    {
      id: 2,
      question: "Describe a challenging situation you faced and how you handled it.",
    },
    {
      id: 3,
      question: "Where do you see yourself in 5 years?",
    },
    {
      id: 4,
      question: "How do you handle feedback and criticism?",
    },
    {
      id: 5,
      question: "Why should we hire you over other candidates?",
    },
  ];

  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [malpracticeCount, setMalpracticeCount] = useState(0);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);
  const terminatedRef = useRef(false);
  const meetUrl = import.meta.env.VITE_HR_MEET_URL || "";
  const [liveMode] = useState(Boolean(meetUrl));

  // 🚨 Anti-cheating detection
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) terminateRound("Tab switch detected! Round 3 terminated.");
    };
    const handleCopyPaste = (e) => {
      e.preventDefault();
      handleMalpractice("Copy/Paste not allowed!");
    };
    const handleScreenshot = (e) => {
      e.preventDefault();
      handleMalpractice("Screenshots not allowed!");
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    document.addEventListener("copy", handleCopyPaste);
    document.addEventListener("paste", handleCopyPaste);
    document.addEventListener("keydown", (e) => {
      if (e.key === "PrintScreen") handleScreenshot(e);
    });

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      document.removeEventListener("copy", handleCopyPaste);
      document.removeEventListener("paste", handleCopyPaste);
    };
  }, [malpracticeCount]);

  // Force fullscreen on mount and terminate if user exits fullscreen
  useEffect(() => {
    const el = document.documentElement;
    const reqFs = el.requestFullscreen || el.webkitRequestFullscreen || el.mozRequestFullScreen || el.msRequestFullscreen;
    if (reqFs) {
      reqFs.call(el).catch(() => {
        // If fullscreen fails, still proceed but rely on visibility checks
      });
    }

    const onFsChange = () => {
      const inFs = document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement;
      if (!inFs) terminateRound("Exited fullscreen. Round 3 terminated.");
    };

    document.addEventListener("fullscreenchange", onFsChange);
    document.addEventListener("webkitfullscreenchange", onFsChange);
    document.addEventListener("mozfullscreenchange", onFsChange);
    document.addEventListener("MSFullscreenChange", onFsChange);

    return () => {
      document.removeEventListener("fullscreenchange", onFsChange);
      document.removeEventListener("webkitfullscreenchange", onFsChange);
      document.removeEventListener("mozfullscreenchange", onFsChange);
      document.removeEventListener("MSFullscreenChange", onFsChange);
    };
  }, []);

  const terminateRound = (reason) => {
    if (terminatedRef.current) return;
    terminatedRef.current = true;
    alert(reason);
    // Optionally record termination status
    localStorage.setItem("round3Completed", "false");
    navigate("/dashboard", { state: { terminated: true, round: 3 } });
  };

  // Voice recognition setup
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recog = new SpeechRecognition();
      recog.lang = "en-US";
      recog.interimResults = false;
      recog.continuous = false;
      recog.onresult = (e) => {
        const transcript = e.results[0][0].transcript;
        setAnswers((prev) => ({ ...prev, [questions[current].id]: transcript }));
      };
      recog.onend = () => setListening(false);
      recognitionRef.current = recog;
    }
  }, [current]);

  const speak = (text, onEnd) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    u.onend = () => {
      if (typeof onEnd === "function") onEnd();
    };
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  };

  useEffect(() => {
    if (!liveMode) {
      // Speak the question, then start listening automatically
      speak(questions[current].question, () => startListening());
    }
  }, [current, liveMode]);

  const startListening = () => {
    if (recognitionRef.current) {
      setListening(true);
      recognitionRef.current.start();
    } else {
      alert("Voice recognition not supported in this browser.");
    }
  };

  const handleMalpractice = (msg) => {
    alert(msg);
    setMalpracticeCount((prev) => {
      if (prev + 1 >= 3) {
        navigate("/dashboard", { state: { terminated: true } });
      }
      return prev + 1;
    });
  };

  const handleNext = () => {
    if (current + 1 < questions.length) {
      setCurrent(current + 1);
    } else {
      // ✅ End of interview → Save completion and go back to the score page
      localStorage.setItem("round3Score", "100");
      localStorage.setItem("round3Completed", "true");
      navigate("/resume");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-pink-100 to-blue-100 flex flex-col items-center justify-center p-6">
      <div className="bg-white shadow-lg rounded-xl p-8 w-full max-w-5xl transition transform hover:scale-105">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">
          🗣️ Round 3 - HR Interview
        </h1>

        {liveMode ? (
          <>
            {/* Live Human HR (video meeting embed) */}
            <div className="rounded-xl overflow-hidden border mb-4" style={{ height: "70vh" }}>
              <iframe
                src={meetUrl}
                title="HR Live Interview"
                allow="camera; microphone; fullscreen; display-capture; clipboard-read; clipboard-write"
                style={{ width: "100%", height: "100%", border: "0" }}
              />
            </div>
            <div className="flex justify-between items-center">
              <p className="text-sm text-gray-600">
                You are in a live interview with HR. Keep fullscreen; exiting will terminate the round.
              </p>
              <button
                onClick={handleNext}
                className="px-6 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition"
              >
                Finish
              </button>
            </div>
          </>
        ) : (
          <>
            {/* 3D HR Avatar with mouth action */}
            <div className="mb-6 w-full flex justify-center">
              <div className="w-[420px] h-[420px] rounded-2xl shadow-lg overflow-hidden bg-gradient-to-b from-blue-50 to-indigo-100">
                <Canvas camera={{ position: [0, 0.6, 3], fov: 45 }}>
                  <ambientLight intensity={0.6} />
                  <directionalLight position={[4, 6, 5]} intensity={1} />
                  <HrAvatar3D talking={listening || window.speechSynthesis?.speaking} />
                  <OrbitControls enablePan={false} enableZoom={false} maxPolarAngle={Math.PI / 2} minPolarAngle={Math.PI / 3} />
                </Canvas>
              </div>
            </div>

            {/* Question */}
            <p className="text-lg font-semibold text-gray-700 mb-4 text-center">
              {questions[current].question}
            </p>
          </>
        )}

        {/* Answer Box */}
        <textarea
          className="w-full h-40 p-3 border rounded font-sans text-sm"
          placeholder="Type your answer here..."
          value={answers[questions[current].id] || ""}
          onChange={(e) =>
            setAnswers({ ...answers, [questions[current].id]: e.target.value })
          }
        ></textarea>

        {!liveMode && (
          <div className="mt-4 flex items-center justify-between flex-wrap gap-3">
            <div className="flex gap-3 items-center">
              <button
                onClick={() => speak(questions[current].question, () => startListening())}
                className="px-4 py-2 bg-indigo-100 text-indigo-800 rounded hover:bg-indigo-200"
              >
                🔊 Ask Again
              </button>
              <button
                onClick={startListening}
                className="px-4 py-2 bg-green-100 text-green-800 rounded hover:bg-green-200"
                disabled={listening}
              >
                🎤 {listening ? "Listening..." : "Answer by Voice"}
              </button>
              {listening && (
                <span className="text-sm text-gray-600">(Speak now... 🎙️)</span>
              )}
            </div>
            <button
              onClick={handleNext}
              className="px-6 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition"
            >
              {current + 1 === questions.length ? "Finish" : "Next"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
