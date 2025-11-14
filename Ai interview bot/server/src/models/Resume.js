import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema(
  {
    user: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
      required: false 
    },
    filePath: { 
      type: String, 
      required: true 
    },
    originalName: { 
      type: String, 
      required: true 
    },
    fileSize: { 
      type: Number 
    },
    fileType: { 
      type: String 
    },
    
    // Resume Analysis Results
    matchedSkills: [{ 
      type: String 
    }],
    matchPercentage: { 
      type: Number, 
      min: 0, 
      max: 100 
    },
    analysisSummary: { 
      type: String 
    },
    strengths: { 
      type: String 
    },
    weaknesses: { 
      type: String 
    },
    recommendations: { 
      type: String 
    },
    
    // Generated Questions
    quizQuestions: [{
      id: { type: Number, required: true },
      question: { type: String, required: true },
      options: [{ type: String, required: true }],
      answer: { type: String, required: true },
      difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
      category: { type: String, default: 'General' }
    }],
    
    codingQuestions: [{
      id: { type: Number, required: true },
      level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], required: true },
      language: { type: String, required: true },
      question: { type: String, required: true },
      expectedOutput: { type: String, required: true },
      testCases: [{ 
        input: String, 
        output: String 
      }],
      hints: [{ type: String }]
    }],
    
    // Metadata
    rawModelResponse: { 
      type: String 
    },
    processingStatus: { 
      type: String, 
      enum: ['processing', 'completed', 'failed'], 
      default: 'processing' 
    },
    processingError: { 
      type: String 
    }
  },
  { 
    timestamps: true 
  }
);

// Index for faster queries
resumeSchema.index({ user: 1, createdAt: -1 });
resumeSchema.index({ processingStatus: 1 });

export default mongoose.model("Resume", resumeSchema);