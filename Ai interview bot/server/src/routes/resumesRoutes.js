const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const pdfParse = require("pdf-parse");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const ResumeModel = require("../models/Resume");

dotenv.config();

const router = express.Router();

// Ensure uploads directory exists
const uploadDir = path.resolve(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// === Storage setup for resume uploads ===
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});

const upload = multer({ storage });

// === Resume Upload API ===
router.post("/upload", upload.single("resume"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No resume file uploaded" });
    }

    // Only support PDF for now
    const ext = path.extname(req.file.originalname).toLowerCase();
    if (ext !== ".pdf") {
      return res.status(400).json({ error: "Only PDF resumes are supported right now" });
    }

    // Read file buffer
    const fileBuffer = fs.readFileSync(req.file.path);

    // Parse PDF text
    const data = await pdfParse(fileBuffer);
    const resumeText = data.text || "";

    // Call Gemini to analyze (with fallback)
    let geminiResult = null;
    let analysis;
    try {
      geminiResult = await analyzeWithGemini(resumeText);
      analysis = parseGeminiResponse(geminiResult);
    } catch (modelErr) {
      console.warn("Gemini unavailable, falling back:", modelErr.message);
      const requiredSkills = ["JavaScript", "Node.js", "React", "MongoDB", "Express", "CSS", "HTML"];
      const matchedSkills = requiredSkills.filter((s) => resumeText.includes(s));
      const matchPercentage = Math.round((matchedSkills.length / requiredSkills.length) * 100);
      analysis = {
        matchedSkills,
        matchPercentage,
        summary: "Model unavailable. Provided fallback keyword-based analysis.",
        strengths: "",
        weaknesses: "",
        recommendations: "Add missing required skills and relevant project details.",
      };
    }

    // Save to DB
    // Generate questions based on skills using Gemini (best-effort)
    const { quizQuestions, codingQuestions } = await generateQuestions(analysis.matchedSkills);

    const saved = await ResumeModel.create({
      user: req.user?.id ? new mongoose.Types.ObjectId(req.user.id) : undefined,
      filePath: req.file.path,
      originalName: req.file.originalname,
      matchedSkills: analysis.matchedSkills,
      matchPercentage: analysis.matchPercentage,
      analysisSummary: analysis.summary,
      strengths: analysis.strengths,
      weaknesses: analysis.weaknesses,
      recommendations: analysis.recommendations,
      rawModelResponse: geminiResult ? JSON.stringify(geminiResult) : undefined,
      quizQuestions,
      codingQuestions,
    });

    res.json({ id: saved._id.toString(), ...analysis, quizQuestions, codingQuestions });
  } catch (err) {
    console.error("Resume parsing error:", err);
    res.status(500).json({ error: "Failed to process resume" });
  }
});

module.exports = router;

async function analyzeWithGemini(resumeText) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY not set");
  const prompt = `You are an expert resume screener. Given this resume text, extract key skills, rate match percentage (0-100), write a short summary, list strengths, weaknesses, and actionable recommendations. Return strict JSON with keys: matchedSkills (array of strings), matchPercentage (number 0-100), summary (string), strengths (string), weaknesses (string), recommendations (string). Resume:\n\n${resumeText}`;
  const fetchImpl = global.fetch || (await import("node-fetch")).default;
  const resp = await fetchImpl(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    }
  );
  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`Gemini API error: ${text}`);
  }
  return await resp.json();
}

function parseGeminiResponse(modelJson) {
  const candidates = modelJson?.candidates || [];
  const text = candidates[0]?.content?.parts?.[0]?.text || "";
  try {
    const parsed = JSON.parse(text);
    return {
      matchedSkills: parsed.matchedSkills || [],
      matchPercentage: Number(parsed.matchPercentage) || 0,
      summary: parsed.summary || "",
      strengths: parsed.strengths || "",
      weaknesses: parsed.weaknesses || "",
      recommendations: parsed.recommendations || "",
    };
  } catch (e) {
    return {
      matchedSkills: [],
      matchPercentage: 0,
      summary: text.slice(0, 500),
      strengths: "",
      weaknesses: "",
      recommendations: "",
    };
  }
}

async function generateQuestions(skills = []) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !skills.length) {
    // Fallback simple questions
    return {
      quizQuestions: [
        { id: 1, question: `What is ${skills[0] || "JavaScript"}?`, options: ["Language", "Database", "OS", "Protocol"], answer: "Language" },
        { id: 2, question: `One core feature of ${skills[1] || "React"}?`, options: ["Virtual DOM", "Kernel", "JDBC", "ARP"], answer: "Virtual DOM" },
      ],
      codingQuestions: [
        { id: 1, level: "Intermediate", language: "python", question: "Write a function to check palindrome.", expectedOutput: "True" },
        { id: 2, level: "Advanced", language: "javascript", question: "Implement debounce(fn, delay).", expectedOutput: "debounce" },
      ],
    };
  }

  const prompt = `Given the candidate skills: ${skills.join(", ")}, generate:
  1) 10 aptitude/tech MCQs as JSON array of objects: {id, question, options[4], answer}
  2) 6 coding questions as JSON array of objects: {id, level (Intermediate/Advanced), language (one of python, javascript, java, c, cpp), question, expectedOutput (short string to validate)}
Return strict JSON with keys: quizQuestions, codingQuestions.`;

  const fetchImpl = global.fetch || (await import("node-fetch")).default;
  const resp = await fetchImpl(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    }
  );
  if (!resp.ok) {
    return { quizQuestions: [], codingQuestions: [] };
  }
  const json = await resp.json();
  const t = json?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  try {
    const parsed = JSON.parse(t);
    return {
      quizQuestions: Array.isArray(parsed.quizQuestions) ? parsed.quizQuestions : [],
      codingQuestions: Array.isArray(parsed.codingQuestions) ? parsed.codingQuestions : [],
    };
  } catch {
    return { quizQuestions: [], codingQuestions: [] };
  }
}
