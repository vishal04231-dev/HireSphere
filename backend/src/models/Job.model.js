import mongoose from 'mongoose';
import { normalizeSkills } from '../utils/normalizeSkills.js';

const jobSchema = new mongoose.Schema(
  {
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true,
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [150, 'Job title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true,
    },
    responsibilities: {
      type: [String],
      default: [],
    },
    jobType: {
      type: String,
      enum: ['Full-Time', 'Part-Time', 'Internship', 'Contract', 'Remote'],
      required: [true, 'Job type is required'],
    },
    experienceLevel: {
      type: String,
      enum: ['Entry', 'Mid', 'Senior', 'Lead', 'Executive'],
      required: [true, 'Experience level is required'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: 150,
    },
    salaryRange: {
      min: { type: Number, min: 0, default: 0 },
      max: { type: Number, min: 0, default: 0 },
      currency: { type: String, default: 'USD', uppercase: true, trim: true },
    },
    requiredSkills: {
      type: [String],
      default: [],
    },
    deadline: {
      type: Date,
      required: [true, 'Application deadline is required'],
    },
    vacancyCount: {
      type: Number,
      min: [1, 'Vacancy count must be at least 1'],
      default: 1,
    },
    applicantsCount: {
      type: Number,
      min: 0,
      default: 0,
    },
    status: {
      type: String,
      enum: ['open', 'closed', 'expired'],
      required: true,
      default: 'open',
    },
  },
  { timestamps: true }
);

jobSchema.index({ postedBy: 1, createdAt: -1 });
jobSchema.index(
  { title: 'text', description: 'text', requiredSkills: 'text' },
  { weights: { title: 10, requiredSkills: 5, description: 1 } }
);
jobSchema.index({ status: 1, jobType: 1, experienceLevel: 1, createdAt: -1 });
jobSchema.index({ status: 1, location: 1, createdAt: -1 });

jobSchema.pre('validate', function validateSalaryRange(next) {
  if (
    this.salaryRange &&
    this.salaryRange.max > 0 &&
    this.salaryRange.min != null &&
    this.salaryRange.max < this.salaryRange.min
  ) {
    this.invalidate('salaryRange.max', 'Maximum salary must be greater than or equal to minimum salary');
  }
  next();
});

jobSchema.pre('save', function normalizeJobFields(next) {
  this.requiredSkills = normalizeSkills(this.requiredSkills);
  if (Array.isArray(this.responsibilities)) {
    this.responsibilities = this.responsibilities.map((r) => String(r).trim()).filter(Boolean);
  }
  next();
});

const Job = mongoose.model('Job', jobSchema);
export default Job;
