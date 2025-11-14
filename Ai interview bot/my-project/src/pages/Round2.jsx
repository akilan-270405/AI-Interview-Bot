import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

// Default fallback questions
const defaultQuestions = [
    {
      id: 1,
      level: "Intermediate",
      language: "python",
      question: "Write a Python function to check if a number is prime.",
    expectedOutput: "True",
    testCases: [
      { input: "7", output: "True" },
      { input: "4", output: "False" }
    ],
    hints: ["Use a loop to check divisibility", "Only check up to sqrt(n)"]
    },
    {
      id: 2,
      level: "Intermediate",
    language: "javascript",
    question: "Write a JavaScript function to reverse a string.",
      expectedOutput: "olleh",
    testCases: [
      { input: "hello", output: "olleh" },
      { input: "world", output: "dlrow" }
    ],
    hints: ["Use string methods", "Consider array methods"]
  }
];

export default function Round2() {
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);
  const [code, setCode] = useState("");
  const [compiler, setCompiler] = useState("python");
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [malpracticeCount, setMalpracticeCount] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  // Load dynamic questions from localStorage or use defaults
  const questions = useMemo(() => {
    try {
      const saved = localStorage.getItem("codingQuestions");
      const parsed = saved ? JSON.parse(saved) : null;
      if (Array.isArray(parsed) && parsed.length > 0) {
        console.log("Using dynamic coding questions:", parsed.length);
        return parsed;
      }
    } catch (error) {
      console.error("Error loading coding questions:", error);
    }
    console.log("Using default coding questions:", defaultQuestions.length);
    return defaultQuestions;
  }, []);

  // Auto-select program based on question language on mount and when current changes
  useEffect(() => {
    const qLang = questions[current]?.language || "python";
    setCompiler(qLang);
    setCode(getSampleCode(qLang));
    setIsCorrect(false);
  }, [current, questions]);

  // Anti-cheating detection
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) handleMalpractice("⚠️ Tab switch detected!");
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
  }, [malpracticeCount]);

  const handleMalpractice = (msg) => {
    alert(msg);
    setMalpracticeCount((prev) => {
      if (prev + 1 >= 3) {
        navigate("/dashboard", { state: { terminated: true } });
      }
      return prev + 1;
    });
  };

  const getSampleCode = (lang) => {
    switch (lang) {
      case "python":
        return `# Sample: check if number is prime\n\nimport math\n\ndef is_prime(n):\n    if n < 2:\n        return False\n    for i in range(2, int(math.sqrt(n)) + 1):\n        if n % i == 0:\n            return False\n    return True\n\nprint(is_prime(7))  # True`;
      case "java":
        return `// Sample: reverse a string\n\npublic class Main {\n    public static String reverse(String s){\n        return new StringBuilder(s).reverse().toString();\n    }\n    public static void main(String[] args){\n        System.out.println(reverse("hello")); // olleh\n    }\n}`;
      case "c":
        return `// Sample: quicksort skeleton\n\n#include <stdio.h>\n\nvoid quicksort(int arr[], int low, int high) {\n    // implement partition and recursive calls here\n}\n\nint main(){\n    int a[5] = {3,1,4,1,5};\n    quicksort(a, 0, 4);\n    printf("Sorted\\n");\n    return 0;\n}`;
      case "cpp":
        return `// Sample: adjacency list graph\n\n#include <bits/stdc++.h>\nusing namespace std;\nint main(){\n    int n = 5;\n    vector<vector<int>> g(n);\n    g[0].push_back(1);\n    g[1].push_back(2);\n    cout << "Graph" << endl;\n    return 0;\n}`;
      case "javascript":
        return `// Sample: two-sum\n\nfunction twoSum(nums, target){\n  const map = new Map();\n  for(let i=0;i<nums.length;i++){\n    const need = target - nums[i];\n    if(map.has(need)) return [map.get(need), i];\n    map.set(nums[i], i);\n  }\n  return [];\n}\n\nconsole.log(twoSum([2,7,11,15], 9)); // [0,1]`;
      case "typescript":
        return `// Sample: generic stack\n\nclass Stack<T> {\n  private items: T[] = [];\n  push(item: T){ this.items.push(item); }\n  pop(): T | undefined { return this.items.pop(); }\n}\n\nconst s = new Stack<number>();\n s.push(1);\n console.log(s.pop());`;
      case "csharp":
        return `// Sample: palindrome check\n\nusing System;\nclass Program {\n  static bool IsPalindrome(string s){\n    var r = new string(s.ToCharArray());\n    Array.Reverse(r.ToCharArray());\n    return s == new string(s.ToCharArray().Reverse().ToArray());\n  }\n  static void Main(){\n    Console.WriteLine(IsPalindrome("level")); // True\n  }\n}`;
      case "go":
        return `// Sample: Fibonacci\n\npackage main\nimport "fmt"\nfunc fib(n int) int {\n  if n < 2 { return n }\n  return fib(n-1)+fib(n-2)\n}\nfunc main(){\n  fmt.Println(fib(10))\n}`;
      case "ruby":
        return `# Sample: factorial\n\ndef fact(n)\n  return 1 if n <= 1\n  n * fact(n-1)\nend\n\nputs fact(5) # 120`;
      case "php":
        return `<?php\n// Sample: sum of array\n$nums = [1,2,3,4];\n$sum = array_sum($nums);\necho $sum; // 10\n?>`;
      default:
        return "";
    }
  };

  const handleCheck = () => {
    const expected = questions[current].expectedOutput.trim();
    if (code.includes(expected)) {
      setIsCorrect(true);
      setScore((prev) => prev + 1);
    } else {
      alert("❌ Wrong answer, try again.");
    }
  };

  const handleFinish = async () => {
    if (submitted) return;
    
    setSubmitted(true);
    
    try {
      await fetch("http://localhost:5000/api/results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          candidateId: localStorage.getItem("userId") || "guest123",
          round: "Round 2",
          score: score,
          passed: score >= Math.floor(questions.length * 0.6), // 60% pass rate
        }),
      });
    } catch (err) {
      console.error("Error saving results:", err);
    }

    localStorage.setItem("round2Score", String(Math.round((score / questions.length) * 100)));
    localStorage.setItem("round2Completed", "true");
    
    // Show results briefly then navigate
    setTimeout(() => {
      navigate("/resume");
    }, 2000);
  };

  const handleNext = () => {
    if (current + 1 < questions.length) {
      setCurrent(current + 1);
      setCode("");
      setIsCorrect(false);
    } else {
      handleFinish();
    }
  };

  const handleSkip = () => {
    if (current + 1 < questions.length) {
      setCurrent(current + 1);
      setCode("");
      setIsCorrect(false);
    } else {
      handleFinish();
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-green-50">
        <div className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-md">
          <div className="text-6xl mb-4">✅</div>
          <h2 className="text-2xl font-bold text-green-700 mb-4">Round 2 Completed!</h2>
          <p className="text-gray-600 mb-4">Redirecting to results...</p>
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6 flex flex-col items-center">
      {/* Header */}
      <div className="w-full max-w-6xl mb-6">
        <div className="bg-white shadow-sm rounded-lg p-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-800">
              💻 Round 2 - Technical Coding ({questions[current]?.level || "Medium"})
      </h1>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">
                Question {current + 1} of {questions.length}
              </span>
              <span className="text-sm text-gray-600">
                Score: {score} / {questions.length}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Question Panel */}
        <div className="bg-white shadow-lg rounded-xl p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Problem Statement</h2>
          <p className="text-gray-700 mb-4 leading-relaxed">
            {questions[current]?.question}
          </p>

          {/* Test Cases */}
          {questions[current]?.testCases && questions[current].testCases.length > 0 && (
            <div className="mb-4">
              <h3 className="font-semibold text-gray-800 mb-2">Test Cases:</h3>
              <div className="space-y-2">
                {questions[current].testCases.map((testCase, index) => (
                  <div key={index} className="bg-gray-50 p-3 rounded text-sm">
                    <span className="font-medium">Input:</span> {testCase.input}<br/>
                    <span className="font-medium">Expected Output:</span> {testCase.output}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Hints */}
          {questions[current]?.hints && questions[current].hints.length > 0 && (
            <div className="mb-4">
              <h3 className="font-semibold text-gray-800 mb-2">Hints:</h3>
              <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                {questions[current].hints.map((hint, index) => (
                  <li key={index}>{hint}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Expected Output */}
          <div className="bg-blue-50 p-3 rounded">
            <span className="font-semibold text-blue-800">Expected Output:</span>
            <span className="text-blue-700 ml-2">{questions[current]?.expectedOutput}</span>
          </div>
        </div>

        {/* Code Editor Panel */}
        <div className="bg-white shadow-lg rounded-xl p-6">
      {/* Compiler Selector */}
      <div className="mb-4">
            <label className="mr-2 font-semibold">Language:</label>
        <select
          value={compiler}
              onChange={(e) => {
                const lang = e.target.value;
                setCompiler(lang);
                setCode(getSampleCode(lang));
                setIsCorrect(false);
              }}
          className="p-2 border rounded"
        >
          <option value="python">Python</option>
          <option value="java">Java</option>
          <option value="c">C</option>
          <option value="cpp">C++</option>
              <option value="javascript">JavaScript</option>
              <option value="typescript">TypeScript</option>
              <option value="csharp">C#</option>
              <option value="go">Go</option>
              <option value="ruby">Ruby</option>
              <option value="php">PHP</option>
        </select>
      </div>

          {/* Code Editor */}
        <textarea
            className="w-full h-80 p-3 border rounded font-mono text-sm resize-none"
          placeholder={`Write your ${compiler} code here...`}
          value={code}
          onChange={(e) => setCode(e.target.value)}
        ></textarea>

          {/* Action Buttons */}
          <div className="mt-4 flex gap-3 flex-wrap">
            <button
              onClick={() => setCode(getSampleCode(compiler))}
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
            >
              Insert Sample
            </button>
          <button
            onClick={handleCheck}
            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
          >
            Check
          </button>
            <button
              onClick={handleSkip}
              className="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600"
            >
              Skip
            </button>

          {isCorrect && (
            <button
              onClick={handleNext}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              {current + 1 < questions.length ? "Next" : "Finish"}
            </button>
          )}
        </div>

          {/* Status */}
          {isCorrect && (
            <div className="mt-4 p-3 bg-green-100 text-green-800 rounded">
              ✅ Correct! You can proceed to the next question.
      </div>
          )}
      </div>
    </div>

      {/* Progress Indicator */}
      <div className="w-full max-w-6xl mt-6">
        <div className="bg-white shadow-sm rounded-lg p-4">
          <div className="flex justify-center gap-2">
            {questions.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrent(index)}
                className={`w-8 h-8 rounded-full text-sm font-medium transition ${
                  index === current
                    ? "bg-indigo-600 text-white"
                    : index < current
                    ? "bg-green-500 text-white"
                    : "bg-gray-200 text-gray-600 hover:bg-gray-300"
                }`}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}