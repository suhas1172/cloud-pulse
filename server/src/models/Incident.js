import mongoose from 'mongoose';

export const SEVERITY_LEVELS = ['Critical', 'High', 'Medium', 'Low'];
export const INCIDENT_STATUSES = ['Open', 'Investigating', 'Mitigated', 'Resolved'];

const noteSchema = new mongoose.Schema(
  {
    authorName: {
      type: String,
      required: true,
      trim: true,
    },
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    message: {
      type: String,
      required: [true, 'Note message is required'],
      trim: true,
      maxlength: [1000, 'Note cannot exceed 1000 characters'],
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Incident title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [160, 'Title cannot exceed 160 characters'],
    },
    description: {
      type: String,
      required: [true, 'Incident description is required'],
      trim: true,
      maxlength: [4000, 'Description cannot exceed 4000 characters'],
    },
    serviceName: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true,
      maxlength: [80, 'Service name cannot exceed 80 characters'],
    },
    severity: {
      type: String,
      enum: {
        values: SEVERITY_LEVELS,
        message: 'Severity must be Critical, High, Medium, or Low',
      },
      default: 'Medium',
    },
    status: {
      type: String,
      enum: {
        values: INCIDENT_STATUSES,
        message: 'Status must be Open, Investigating, Mitigated, or Resolved',
      },
      default: 'Open',
    },
    assignee: {
      type: String,
      trim: true,
      default: 'Unassigned',
      maxlength: [80, 'Assignee name cannot exceed 80 characters'],
    },
    rootCause: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Root cause cannot exceed 2000 characters'],
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    notes: {
      type: [noteSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// Compound and single-field indexes for fast filtering, sorting, and analytics
incidentSchema.index({ status: 1, severity: 1, createdAt: -1 });
incidentSchema.index({ serviceName: 1 });
incidentSchema.index({ createdAt: -1 });

// Automatically maintain resolvedAt timestamp when status transitions
incidentSchema.pre('save', function syncResolvedAt(next) {
  if (this.isModified('status')) {
    if (this.status === 'Resolved' && !this.resolvedAt) {
      this.resolvedAt = new Date();
    } else if (this.status !== 'Resolved') {
      this.resolvedAt = null;
    }
  }
  next();
});

export const Incident = mongoose.model('Incident', incidentSchema);
