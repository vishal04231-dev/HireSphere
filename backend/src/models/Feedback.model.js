import mongoose from 'mongoose';

const feedbackSchema = new mongoose.Schema(
  {
    interview: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Interview',
      required: true,
      index: true,
    },
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
      index: true,
    },
    interviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    scores: {
      technicalKnowledge: {
        type: Number,
        required: [true, 'Technical Knowledge score is required'],
        min: [0, 'Minimum score is 0'],
        max: [30, 'Technical Knowledge max score is 30'],
      },
      problemSolving: {
        type: Number,
        required: [true, 'Problem Solving score is required'],
        min: [0, 'Minimum score is 0'],
        max: [25, 'Problem Solving max score is 25'],
      },
      communication: {
        type: Number,
        required: [true, 'Communication score is required'],
        min: [0, 'Minimum score is 0'],
        max: [20, 'Communication max score is 20'],
      },
      practicalSkills: {
        type: Number,
        required: [true, 'Practical Skills score is required'],
        min: [0, 'Minimum score is 0'],
        max: [15, 'Practical Skills max score is 15'],
      },
      confidenceAndApproach: {
        type: Number,
        required: [true, 'Confidence & Approach score is required'],
        min: [0, 'Minimum score is 0'],
        max: [10, 'Confidence & Approach max score is 10'],
      },
    },
    totalScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    remarks: {
      type: String,
      trim: true,
      maxlength: 3000,
      default: '',
    },
    recommendation: {
      type: String,
      enum: ['Strong Hire', 'Hire', 'Hold', 'No Hire'],
      required: [true, 'Recommendation is required'],
    },
  },
  { timestamps: true }
);

feedbackSchema.index({ application: 1, createdAt: -1 });
feedbackSchema.index({ interview: 1, interviewer: 1 }, { unique: true });

feedbackSchema.pre('validate', function autoSumScore(next) {
  if (this.scores) {
    this.totalScore =
      Number(this.scores.technicalKnowledge || 0) +
      Number(this.scores.problemSolving || 0) +
      Number(this.scores.communication || 0) +
      Number(this.scores.practicalSkills || 0) +
      Number(this.scores.confidenceAndApproach || 0);
  }
  next();
});

const Feedback = mongoose.model('Feedback', feedbackSchema);
export default Feedback;
