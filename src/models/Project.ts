import mongoose, { Document, Schema } from 'mongoose';
import { ProjectStatus, ProjectPriority } from '@/interfaces/dtos/ProjectDTO';

export interface IProject extends Document {
  workspaceId: mongoose.Types.ObjectId;
  teamId?: mongoose.Types.ObjectId;
  name: string;
  slug: string;
  description?: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  progress: number;
  startDate?: Date;
  endDate?: Date;
  tags: string[];
  ownerId: mongoose.Types.ObjectId;
  memberCount: number;
  taskCount: number;
  completedTaskCount: number;
  createdAt: Date;
  updatedAt: Date;
  isOverdue: boolean;
}

const projectSchema = new Schema<IProject>({
  workspaceId: {
    type: Schema.Types.ObjectId,
    ref: 'Workspace',
    required: true
  },
  teamId: {
    type: Schema.Types.ObjectId,
    ref: 'Team'
  },
  name: {
    type: String,
    required: [true, 'Project name is required'],
    trim: true,
    maxlength: [200, 'Project name cannot exceed 200 characters']
  },
  slug: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  description: {
    type: String,
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  status: {
    type: String,
    enum: Object.values(ProjectStatus),
    default: ProjectStatus.PLANNING
  },
  priority: {
    type: String,
    enum: Object.values(ProjectPriority),
    required: true
  },
  progress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  startDate: {
    type: Date
  },
  endDate: {
    type: Date,
    validate: {
      validator: function(this: IProject, value: Date) {
        return !this.startDate || !value || value >= this.startDate;
      },
      message: 'End date must be after start date'
    }
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  ownerId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  memberCount: {
    type: Number,
    default: 1,
    min: 0
  },
  taskCount: {
    type: Number,
    default: 0,
    min: 0
  },
  completedTaskCount: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

projectSchema.virtual('isOverdue').get(function() {
  if (!this.endDate || this.status === ProjectStatus.COMPLETED || this.status === ProjectStatus.CANCELLED) {
    return false;
  }
  return new Date() > this.endDate;
});

projectSchema.index({ workspaceId: 1, slug: 1 }, { unique: true });
projectSchema.index({ workspaceId: 1 });
projectSchema.index({ teamId: 1 });
projectSchema.index({ ownerId: 1 });
projectSchema.index({ status: 1 });
projectSchema.index({ priority: 1 });
projectSchema.index({ tags: 1 });
projectSchema.index({ endDate: 1 });
projectSchema.index({ name: 'text', description: 'text' });

export const Project = mongoose.model<IProject>('Project', projectSchema);