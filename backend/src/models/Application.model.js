import mongoose from 'mongoose';

export const APPLICATION_STATUSES = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Selected',
  'Rejected',
];

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      required: true,
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
    note: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { _id: true }
);

const recruiterNoteSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    note: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const applicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    resume: {
      url: { type: String, required: [true, 'Resume URL is required'] },
      publicId: { type: String, default: '' },
      originalName: { type: String, default: '' },
    },
    coverNote: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },
    skillMatch: {
      percentage: { type: Number, min: 0, max: 100, default: 0 },
      matchedSkills: { type: [String], default: [] },
      missingSkills: { type: [String], default: [] },
    },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      required: true,
      default: 'Applied',
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
    recruiterNotes: {
      type: [recruiterNoteSchema],
      default: [],
    },
  },
  { timestamps: true }
);

// Enforce DB-level duplicate application prevention
applicationSchema.index({ job: 1, candidate: 1 }, { unique: true });
applicationSchema.index({ job: 1, status: 1, createdAt: -1 });
applicationSchema.index({ candidate: 1, createdAt: -1 });
applicationSchema.index({ company: 1, status: 1 });

applicationSchema.pre('save', function initStatusHistory(next) {
  if (this.isNew && this.statusHistory.length === 0) {
    this.statusHistory.push({
      status: this.status,
      changedBy: this.candidate,
      changedAt: new Date(),
      note: 'Application submitted',
    });
  }
  next();
});

const Application = mongoose.model('Application', applicationSchema);
export default Application;
