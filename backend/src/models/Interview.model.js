import mongoose from 'mongoose';

const interviewSchema = new mongoose.Schema(
  {
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
      index: true,
    },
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
    scheduledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    roundNumber: {
      type: Number,
      required: true,
      min: [1, 'Round number must be at least 1'],
      default: 1,
    },
    roundTitle: {
      type: String,
      required: [true, 'Round title is required'],
      trim: true,
      maxlength: 120,
    },
    scheduledAt: {
      type: Date,
      required: [true, 'Scheduled date/time is required'],
    },
    durationMinutes: {
      type: Number,
      required: true,
      min: [15, 'Duration must be at least 15 minutes'],
      max: [480, 'Duration cannot exceed 480 minutes'],
      default: 45,
    },
    interviewType: {
      type: String,
      enum: ['Video', 'In-Person', 'Phone'],
      required: [true, 'Interview type is required'],
    },
    meetingLinkOrLocation: {
      type: String,
      required: [true, 'Meeting link or location is required'],
      trim: true,
      maxlength: 500,
    },
    status: {
      type: String,
      enum: ['Scheduled', 'Rescheduled', 'Completed', 'Cancelled'],
      required: true,
      default: 'Scheduled',
    },
  },
  { timestamps: true }
);

interviewSchema.index({ application: 1, roundNumber: 1 });
interviewSchema.index({ candidate: 1, scheduledAt: 1 });
interviewSchema.index({ scheduledBy: 1, scheduledAt: 1 });

const Interview = mongoose.model('Interview', interviewSchema);
export default Interview;
