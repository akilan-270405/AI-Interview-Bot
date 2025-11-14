import API from "../utils/api.js";

class ResumeService {
  // Upload resume file
  async uploadResume(file) {
    try {
      const formData = new FormData();
      formData.append("resume", file);

      const response = await API.post("/resume/upload", formData);

      return response.data;
    } catch (error) {
      console.error("Resume upload error:", error);
      throw new Error(error.response?.data?.error || "Failed to upload resume");
    }
  }

  // Get resume analysis results
  async getResumeAnalysis(resumeId) {
    try {
      const response = await API.get(`/resume/analysis/${resumeId}`);
      return response.data;
    } catch (error) {
      console.error("Get resume analysis error:", error);
      throw new Error(error.response?.data?.error || "Failed to get resume analysis");
    }
  }

  // Get user's resumes
  async getUserResumes() {
    try {
      const response = await API.get("/resume/user");
      return response.data;
    } catch (error) {
      console.error("Get user resumes error:", error);
      throw new Error(error.response?.data?.error || "Failed to get resumes");
    }
  }

  // Delete resume
  async deleteResume(resumeId) {
    try {
      const response = await API.delete(`/resume/${resumeId}`);
      return response.data;
    } catch (error) {
      console.error("Delete resume error:", error);
      throw new Error(error.response?.data?.error || "Failed to delete resume");
    }
  }

  // Check Gemini health
  async checkGeminiHealth() {
    try {
      const response = await API.get("/resume/health/gemini");
      return response.data;
    } catch (error) {
      console.error("Gemini health check error:", error);
      return { success: false, error: "Health check failed" };
    }
  }

  // Poll for processing completion
  async pollForCompletion(resumeId, maxAttempts = 30, interval = 2000) {
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      try {
        const result = await this.getResumeAnalysis(resumeId);
        
        if (result.data.processingStatus === "completed") {
          return result.data;
        } else if (result.data.processingStatus === "failed") {
          throw new Error("Resume processing failed");
        }
        
        // Wait before next attempt
        await new Promise(resolve => setTimeout(resolve, interval));
      } catch (error) {
        if (attempt === maxAttempts - 1) {
          throw error;
        }
        await new Promise(resolve => setTimeout(resolve, interval));
      }
    }
    
    throw new Error("Processing timeout - please try again later");
  }
}

export default new ResumeService();


