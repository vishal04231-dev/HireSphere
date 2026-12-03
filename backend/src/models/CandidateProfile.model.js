import mongoose from 'mongoose';
import { normalizeSkills } from '../utils/normalizeSkills.js';

const experienceSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  company: { type: String, required: true, trim: true },
  location: { type: String, trim: true, default: '' },
  startDate: { type: Date, required: true },
  endDate: { type: Date },
  current: { type: Boolean, default: false },
  description: { type: String, trim: true, default: '' },
});

const educationSchema = new mongoose.Schema({
  institution: { type: String, required: true, trim: true },
  degree: { type: String, required: true, trim: true },
  fieldOfStudy: { type: String, trim: true, default: '' },
  startYear: { type: Number },
  endYear: { type: Number },
  grade: { type: String, trim: true, default: '' },
});

const certificationSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  issuer: { type: String, trim: true, default: '' },
  issueDate: { type: Date },
  credentialUrl: { type: String, trim: true, default: '' },
});

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, trim: true, default: '' },
  techStack: [{ type: String, trim: true }],
  liveUrl: { type: String, trim: true, default: '' },
  repoUrl: { type: String, trim: true, default: '' },
});

const candidateProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    headline: { type: String, trim: true, maxlength: 160, default: '' },
    phone: { type: String, trim: true, maxlength: 30, default: '' },
    location: { type: String, trim: true, maxlength: 120, default: '' },
    bio: { type: String, trim: true, maxlength: 2000, default: '' },
    skills: {
      type: [String],
      default: [],
    },
    experience: { type: [experienceSchema], default: [] },
    education: { type: [educationSchema], default: [] },
    certifications: { type: [certificationSchema], default: [] },
    projects: { type: [projectSchema], default: [] },
    socialLinks: {
      linkedin: { type: String, trim: true, default: '' },
      github: { type: String, trim: true, default: '' },
      portfolio: { type: String, trim: true, default: '' },
    },
    resume: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
      originalName: { type: String, default: '' },
      uploadedAt: { type: Date },
    },
    completionPercentage: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
  },
  { timestamps: true }
);

candidateProfileSchema.index({ skills: 1 });

/**
 * Computes profile completion percentage out of 100 per docs/DATABASE.md rubric.
 */
export const computeProfileCompletion = (profile) => {
  let score = 0;
  if (profile.headline?.trim()) score += 10;
  if (profile.phone?.trim() && profile.location?.trim()) score += 10;
  if (profile.bio?.trim()) score += 10;
  if (profile.skills?.length > 0) score += 15;
  if (profile.experience?.length > 0) score += 15;
  if (profile.education?.length > 0) score += 15;
  if (profile.projects?.length > 0 || profile.certifications?.length > 0) score += 5;
  if (
    profile.socialLinks?.linkedin?.trim() ||
    profile.socialLinks?.github?.trim() ||
    profile.socialLinks?.portfolio?.trim()
  ) {
    score += 5;
  }
  if (profile.resume?.url?.trim()) score += 15;
  return Math.min(100, score);
};

candidateProfileSchema.pre('save', function normalizeAndScore(next) {
  this.skills = normalizeSkills(this.skills);
  this.completionPercentage = computeProfileCompletion(this);
  next();
});

const CandidateProfile = mongoose.model('CandidateProfile', candidateProfileSchema);
export default CandidateProfile;
