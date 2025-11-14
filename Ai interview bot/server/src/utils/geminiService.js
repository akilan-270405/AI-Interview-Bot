import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();

class GeminiService {
  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY;
    this.baseUrl = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";
    
    if (!this.apiKey) {
      console.warn("GEMINI_API_KEY not found. Gemini features will be disabled.");
    }
  }

  async analyzeResume(resumeText) {
    if (!this.apiKey) {
      throw new Error("Gemini API key not configured");
    }

    const prompt = `You are an expert resume screener and career advisor. Analyze this resume text and provide a comprehensive assessment.

Resume Text:
${resumeText.slice(0, 15000)} // Limit to avoid token limits

Please provide a detailed analysis in the following JSON format:
{
  "matchedSkills": ["skill1", "skill2", "skill3"],
  "matchPercentage": 85,
  "summary": "Brief 2-3 sentence summary of the candidate's profile",
  "strengths": "Key strengths and achievements",
  "weaknesses": "Areas for improvement",
  "recommendations": "Actionable recommendations for career growth"
}

Focus on:
- Technical skills and programming languages
- Work experience and achievements
- Education and certifications
- Soft skills and leadership qualities
- Industry relevance and market demand

Return only valid JSON, no additional text.`;

    try {
      const response = await fetch(`${this.baseUrl}?key=${this.apiKey}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt
                }
              ]
            }
          ],
          generationConfig: {
            temperature: 0.3,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1024,
          }
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Gemini API error: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      
      return this.parseGeminiResponse(text);
    } catch (error) {
      console.error("Gemini resume analysis error:", error);
      throw error;
    }
  }

  async generateQuizQuestions(skills, count = 10) {
    if (!this.apiKey) {
      throw new Error("Gemini API key not configured");
    }

    const prompt = `Generate ${count} multiple choice questions based on these technical skills: ${skills.join(", ")}

Create questions that test:
- Technical knowledge and concepts
- Problem-solving abilities
- Industry best practices
- Practical applications

Return questions in this JSON format:
{
  "questions": [
    {
      "id": 1,
      "question": "What is the primary purpose of React hooks?",
      "options": ["State management", "Styling", "Routing", "Database queries"],
      "answer": "State management",
      "difficulty": "Medium",
      "category": "React"
    }
  ]
}

Requirements:
- Each question should have exactly 4 options
- Only one correct answer per question
- Difficulty levels: Easy, Medium, Hard
- Categories should match the skills provided
- Questions should be practical and relevant

Return only valid JSON, no additional text.`;

    try {
      const response = await fetch(`${this.baseUrl}?key=${this.apiKey}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt
                }
              ]
            }
          ],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 2048,
          }
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Gemini API error: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      
      return this.parseQuizResponse(text);
    } catch (error) {
      console.error("Gemini quiz generation error:", error);
      throw error;
    }
  }

  async generateCodingQuestions(skills, count = 6) {
    if (!this.apiKey) {
      throw new Error("Gemini API key not configured");
    }

    const prompt = `Generate ${count} coding questions based on these technical skills: ${skills.join(", ")}

Create programming challenges that test:
- Algorithm and data structure knowledge
- Language-specific features
- Problem-solving and debugging skills
- Code optimization and best practices

Return questions in this JSON format:
{
  "questions": [
    {
      "id": 1,
      "level": "Intermediate",
      "language": "python",
      "question": "Write a function to find the longest common subsequence between two strings.",
      "expectedOutput": "lcs",
      "testCases": [
        {"input": "ABCDGH, AEDFHR", "output": "ADH"},
        {"input": "AGGTAB, GXTXAYB", "output": "GTAB"}
      ],
      "hints": ["Use dynamic programming", "Consider 2D array approach"]
    }
  ]
}

Requirements:
- Levels: Beginner, Intermediate, Advanced
- Languages: python, javascript, java, c, cpp, csharp, go
- Each question should have 2-3 test cases
- Provide 1-2 helpful hints
- Questions should be practical and commonly asked in interviews

Return only valid JSON, no additional text.`;

    try {
      const response = await fetch(`${this.baseUrl}?key=${this.apiKey}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt
                }
              ]
            }
          ],
          generationConfig: {
            temperature: 0.8,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 2048,
          }
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Gemini API error: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      
      return this.parseCodingResponse(text);
    } catch (error) {
      console.error("Gemini coding generation error:", error);
      throw error;
    }
  }

  parseGeminiResponse(text) {
    try {
      // Clean the response text
      const cleanedText = text.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleanedText);
      
      return {
        matchedSkills: parsed.matchedSkills || [],
        matchPercentage: Math.min(Math.max(parsed.matchPercentage || 0, 0), 100),
        summary: parsed.summary || "Analysis completed",
        strengths: parsed.strengths || "Strengths identified",
        weaknesses: parsed.weaknesses || "Areas for improvement noted",
        recommendations: parsed.recommendations || "Recommendations provided"
      };
    } catch (error) {
      console.error("Failed to parse Gemini response:", error);
      return {
        matchedSkills: [],
        matchPercentage: 0,
        summary: "Analysis completed with limited data",
        strengths: "Strengths identified",
        weaknesses: "Areas for improvement noted", 
        recommendations: "Recommendations provided"
      };
    }
  }

  parseQuizResponse(text) {
    try {
      const cleanedText = text.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleanedText);
      return parsed.questions || [];
    } catch (error) {
      console.error("Failed to parse quiz response:", error);
      return [];
    }
  }

  parseCodingResponse(text) {
    try {
      const cleanedText = text.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleanedText);
      return parsed.questions || [];
    } catch (error) {
      console.error("Failed to parse coding response:", error);
      return [];
    }
  }

  // Health check method
  async healthCheck() {
    if (!this.apiKey) {
      return { status: "disabled", message: "API key not configured" };
    }

    try {
      const response = await fetch(`${this.baseUrl}?key=${this.apiKey}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: "Hello, respond with 'OK'"
                }
              ]
            }
          ]
        })
      });

      if (response.ok) {
        return { status: "healthy", message: "API is working" };
      } else {
        return { status: "error", message: `API returned ${response.status}` };
      }
    } catch (error) {
      return { status: "error", message: error.message };
    }
  }
}

export default new GeminiService();


