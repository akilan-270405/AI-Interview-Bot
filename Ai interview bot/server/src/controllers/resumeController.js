import mongoose from "mongoose";
import Resume from "../models/Resume.js";
import User from "../models/User.js";
import geminiService from "../utils/geminiService.js";
import fs from "fs";
import path from "path";
import pdfParse from "pdf-parse/lib/pdf-parse.js";
import mammoth from "mammoth";
function boostFullstackIfApplicable(analysis, resumeText) {
  const text = (resumeText || "").toLowerCase();
  const hasReact = /\breact\b|react\.js|reactjs/.test(text);
  const hasNode = /\bnode\b|node\.js|nodejs|express\b/.test(text);
  const hasMongo = /\bmongo(db)?\b/.test(text);
  const hasMern = /\bmern\b/.test(text);
  const hasFullstack = /full\s*stack|full-stack|full stack/.test(text);

  const isFullstack = (hasReact && hasNode) || hasMern || hasFullstack || (hasNode && hasMongo);
  if (isFullstack) {
    const boosted = { ...analysis };
    const current = Number(boosted.matchPercentage || 0);
    const bump = current < 70 ? 20 : 10; // stronger boost if initially low
    boosted.matchPercentage = Math.min(95, current + bump);
    const skills = new Set([...(boosted.matchedSkills || []), "React", "Node.js", "Express", "MongoDB"]);
    boosted.matchedSkills = Array.from(skills);
    if (boosted.summary) {
      boosted.summary = `${boosted.summary} Detected fullstack profile.`;
    } else {
      boosted.summary = "Detected fullstack profile.";
    }
    return boosted;
  }
  return analysis;
}

// Upload and analyze resume
export const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: "No resume file uploaded" });
    }

    // Validate file type (no disk writes, memory-only)
    const allowedTypes = [".pdf", ".doc", ".docx"];
    const fileExt = path.extname(req.file.originalname).toLowerCase();
    if (!allowedTypes.includes(fileExt)) {
      return res.status(400).json({ success: false, error: "Only PDF, DOC, and DOCX files are allowed" });
    }

    // Direct in-memory analysis; no auth, no DB, no local file storage
    let direct;
    try {
      direct = await directAnalyzeBuffer(req.file.buffer, req.file.originalname);
    } catch (e) {
      console.warn("Immediate analysis failed, sending minimal fallback:", e.message);
      direct = {
        analysis: {
          matchedSkills: [],
          matchPercentage: 0,
          summary: "No text extracted from resume.",
          strengths: "",
          weaknesses: "",
          recommendations: "Try uploading a text-based PDF."
        },
        questions: { quiz: [], coding: [] }
      };
    }

    return res.status(200).json({
      success: true,
      message: "Resume analyzed successfully.",
      status: "completed",
      resumeId: null,
      analysis: direct.analysis,
      questions: direct.questions
    });
  } catch (error) {
    console.error("Resume upload error:", error);
    res.status(500).json({ success: false, error: "Failed to upload resume" });
  }
};

// Get resume analysis results
export const getResumeAnalysis = async (req, res) => {
  try {
    const { resumeId } = req.params;
    
    const resume = await Resume.findById(resumeId);
    
    if (!resume) {
      return res.status(404).json({ 
        success: false, 
        error: "Resume not found" 
      });
    }

    // Check if user has access to this resume
    if (resume.user && req.user?.id !== resume.user.toString()) {
      return res.status(403).json({ 
        success: false, 
        error: "Access denied" 
      });
    }

    // Disable caching so polling always gets fresh status
    res.set({
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
      "Pragma": "no-cache",
      "Expires": "0",
      "Surrogate-Control": "no-store"
    });

    res.json({
      success: true,
      data: {
        id: resume._id,
        originalName: resume.originalName,
        processingStatus: resume.processingStatus,
        analysis: {
          matchedSkills: resume.matchedSkills,
          matchPercentage: resume.matchPercentage,
          summary: resume.analysisSummary,
          strengths: resume.strengths,
          weaknesses: resume.weaknesses,
          recommendations: resume.recommendations
        },
        questions: {
          quiz: resume.quizQuestions,
          coding: resume.codingQuestions
        },
        createdAt: resume.createdAt,
        updatedAt: resume.updatedAt
      }
    });

  } catch (error) {
    console.error("Get resume analysis error:", error);
    res.status(500).json({ 
      success: false, 
      error: "Failed to get resume analysis" 
    });
  }
};

// Get user's resumes
export const getUserResumes = async (req, res) => {
  try {
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ 
        success: false, 
        error: "Authentication required" 
      });
    }

    const resumes = await Resume.find({ user: userId })
      .select('-rawModelResponse -filePath')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: resumes
    });

  } catch (error) {
    console.error("Get user resumes error:", error);
    res.status(500).json({ 
      success: false, 
      error: "Failed to get resumes" 
    });
  }
};

// Delete resume
export const deleteResume = async (req, res) => {
  try {
    const { resumeId } = req.params;
    const userId = req.user?.id;
    
    const resume = await Resume.findById(resumeId);
    
    if (!resume) {
      return res.status(404).json({ 
        success: false, 
        error: "Resume not found" 
      });
    }

    // Check if user has access to this resume
    if (resume.user && userId !== resume.user.toString()) {
      return res.status(403).json({ 
        success: false, 
        error: "Access denied" 
      });
    }

    // Delete file from filesystem
    if (fs.existsSync(resume.filePath)) {
      fs.unlinkSync(resume.filePath);
    }

    // Delete from database
    await Resume.findByIdAndDelete(resumeId);

    res.json({
      success: true,
      message: "Resume deleted successfully"
    });

  } catch (error) {
    console.error("Delete resume error:", error);
    res.status(500).json({ 
      success: false, 
      error: "Failed to delete resume" 
    });
  }
};

// Background processing function
async function processResumeAsync(resumeId, filePath) {
  try {
    console.log(`Starting resume processing for ${resumeId}`);
    
    // Read and parse resume (PDF or DOCX)
    const fileBuffer = fs.readFileSync(filePath);
    let resumeText = "";
    const ext = path.extname(filePath).toLowerCase();
    try {
      if (ext === ".docx") {
        const { value } = await mammoth.extractRawText({ buffer: fileBuffer });
        resumeText = value || "";
      } else {
        const pdfData = await pdfParse(fileBuffer);
        resumeText = pdfData.text || "";
      }
    } catch (e) {
      console.warn("Resume parse error, continuing with empty text fallback:", e.message);
      resumeText = "";
    }

    // Analyze resume with Gemini (with fallback)
    let analysis;
    try {
      analysis = await geminiService.analyzeResume(resumeText);
    } catch (err) {
      console.warn("Gemini unavailable, using fallback analysis:", err.message);
      analysis = fallbackAnalysis(resumeText);
    }

    // Boost for fullstack profiles
    analysis = boostFullstackIfApplicable(analysis, resumeText);

    // Generate questions based on skills (with fallback)
    let quizQuestions = [];
    let codingQuestions = [];
    try {
      [quizQuestions, codingQuestions] = await Promise.all([
        geminiService.generateQuizQuestions(analysis.matchedSkills, 10),
        geminiService.generateCodingQuestions(analysis.matchedSkills, 6)
      ]);
    } catch (err) {
      console.warn("Gemini question gen failed, using fallback questions:", err.message);
      const fb = fallbackQuestions(analysis.matchedSkills);
      quizQuestions = fb.quizQuestions;
      codingQuestions = fb.codingQuestions;
    }

    // If no text extracted, still mark as completed with minimal analysis
    if (!resumeText.trim()) {
      await Resume.findByIdAndUpdate(resumeId, {
        matchedSkills: [],
        matchPercentage: 0,
        analysisSummary: "No text extracted from resume.",
        strengths: "",
        weaknesses: "",
        recommendations: "Try uploading a text-based PDF.",
        quizQuestions: [],
        codingQuestions: [],
        processingStatus: 'completed',
        rawModelResponse: JSON.stringify({ note: 'Empty-text fallback' })
      });
      console.log(`Resume processing completed (empty-text fallback) for ${resumeId}`);
      return;
    }

    // Update resume with results
    await Resume.findByIdAndUpdate(resumeId, {
      matchedSkills: analysis.matchedSkills,
      matchPercentage: analysis.matchPercentage,
      analysisSummary: analysis.summary,
      strengths: analysis.strengths,
      weaknesses: analysis.weaknesses,
      recommendations: analysis.recommendations,
      quizQuestions: quizQuestions,
      codingQuestions: codingQuestions,
      processingStatus: 'completed',
      rawModelResponse: JSON.stringify(analysis)
    });

    console.log(`Resume processing completed for ${resumeId}`);

  } catch (error) {
    console.error(`Resume processing failed for ${resumeId}:`, error);
    
    // Update resume with error status
    await Resume.findByIdAndUpdate(resumeId, {
      processingStatus: 'failed',
      processingError: error.message
    });
  }
}

// Direct analyze helper when DB/polling not available
async function directAnalyzeFile(filePath) {
  let resumeText = "";
  const ext = (originalName?.split(".").pop() || "").toLowerCase();
  try {
    if (ext === "docx") {
      const { value } = await mammoth.extractRawText({ buffer: fileBuffer });
      resumeText = value || "";
    } else {
      const pdfData = await pdfParse(fileBuffer);
      resumeText = pdfData.text || "";
    }
  } catch (e) {
    // Parse error; continue with empty text fallback
    resumeText = "";
  }

  if (!resumeText.trim()) {
    // Even if empty, return a minimal analysis so UI can proceed
    return {
      analysis: {
        matchedSkills: [],
        matchPercentage: 0,
        summary: "No text extracted from resume.",
        strengths: "",
        weaknesses: "",
        recommendations: "Try uploading a text-based PDF."
      },
      questions: {
        quiz: [],
        coding: []
      }
    };
  }

  let analysis;
  try {
    analysis = await geminiService.analyzeResume(resumeText);
  } catch {
    analysis = fallbackAnalysis(resumeText);
  }

  let quizQuestions = [];
  let codingQuestions = [];
  try {
    [quizQuestions, codingQuestions] = await Promise.all([
      geminiService.generateQuizQuestions(analysis.matchedSkills, 10),
      geminiService.generateCodingQuestions(analysis.matchedSkills, 6)
    ]);
  } catch {
    const fb = fallbackQuestions(analysis.matchedSkills);
    quizQuestions = fb.quizQuestions;
    codingQuestions = fb.codingQuestions;
  }

  return { analysis, questions: { quiz: quizQuestions, coding: codingQuestions } };
}

// Fallback simple analysis when Gemini is unavailable
function fallbackAnalysis(resumeText) {
  const catalog = [
    "JavaScript", "TypeScript", "React", "Node.js", "Express", 
    "MongoDB", "PostgreSQL", "Python", "Django", "Flask",
    "Java", "Spring", "C++", "C", "Go", "Docker", "Kubernetes",
    "AWS", "Azure", "GCP", "Redis", "GraphQL", "Tailwind", "CSS", "HTML"
  ];
  const matchedSkills = catalog.filter(s => resumeText.includes(s));
  const matchPercentage = Math.min(100, Math.round((matchedSkills.length / Math.max(5, catalog.length)) * 100));
  let analysis = {
    matchedSkills,
    matchPercentage,
    summary: "Fallback analysis based on detected keywords in the resume.",
    strengths: "Resume includes relevant technical keywords and experience.",
    weaknesses: "Model analysis unavailable; semantic insights limited.",
    recommendations: "Consider adding quantified achievements and detailed project outcomes."
  };
  // Apply fullstack boost in fallback
  analysis = boostFullstackIfApplicable(analysis, resumeText);
  return analysis;
}

// Fallback question generation
function fallbackQuestions(skills = []) {
  const primary = skills[0] || "JavaScript";
  const secondary = skills[1] || "React";
  return {
    quizQuestions: [
      { id: 1, question: `Which is true about ${primary}?`, options: ["It is a programming language", "It is a database", "It is an OS", "It is a browser"], answer: "It is a programming language", difficulty: "Easy", category: primary },
      { id: 2, question: `${secondary}: what is the Virtual DOM?`, options: ["A lightweight in-memory representation of the UI", "A CSS preprocessor", "A DB abstraction", "An HTTP protocol"], answer: "A lightweight in-memory representation of the UI", difficulty: "Medium", category: secondary },
      { id: 3, question: `Which HTTP method is idempotent?`, options: ["GET", "POST", "PATCH", "CONNECT"], answer: "GET", difficulty: "Medium", category: "Web" },
      { id: 4, question: `Which statement about REST is correct?`, options: ["Stateless", "Stateful by default", "Requires SOAP", "Only XML"], answer: "Stateless", difficulty: "Easy", category: "API" },
      { id: 5, question: `Which data structure uses FIFO?`, options: ["Queue", "Stack", "Tree", "Graph"], answer: "Queue", difficulty: "Easy", category: "DSA" }
    ],
    codingQuestions: [
      { id: 1, level: "Intermediate", language: "python", question: "Write a function to check palindrome.", expectedOutput: "True", testCases: [{ input: "level", output: "True" }, { input: "world", output: "False" }], hints: ["Use two-pointer technique"] },
      { id: 2, level: "Intermediate", language: "javascript", question: "Implement debounce(fn, delay).", expectedOutput: "debounce", testCases: [{ input: "calls", output: "throttled" }], hints: ["Use setTimeout/clearTimeout"] },
      { id: 3, level: "Advanced", language: "java", question: "Implement LRU Cache with get/put in O(1).", expectedOutput: "LRU", testCases: [{ input: "put,get", output: "ok" }], hints: ["Use LinkedHashMap or DLL+HashMap"] }
    ]
  };
}

// Health check for Gemini service
export const geminiHealthCheck = async (req, res) => {
  try {
    const health = await geminiService.healthCheck();
    res.json({
      success: true,
      gemini: health
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Health check failed"
    });
  }
};