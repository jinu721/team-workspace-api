import mongoose, { Document, Schema } from 'mongoose';
import { WorkspaceStatus, WorkspaceVisibility } from '@/interfaces/dtos/WorkspaceDTO';

export interface IWorkspace extends Document {
  name: string;
  slug: string;
  description?: string;
  visibility: WorkspaceVisibility;
  status: WorkspaceStatus;
  logo?: string;
  color?: string;
  ownerId: mongoose.Types.ObjectId;
  memberCount: number;
  teamCount: number;
  projectCount: number;
  settings: {
    allowGuestAccess: boolean;
    requireApproval: boolean;
    defaultTeamRole: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const workspaceSchema = new Schema<IWorkspace>({
  name: {
    type: String,
    required: [true, 'Workspace name is required'],
    trim: true,
    maxlength: [100, 'Workspace name cannot exceed 100 characters']
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  visibility: {
    type: String,
    enum: Object.values(WorkspaceVisibility),
    default: WorkspaceVisibility.PRIVATE
  },
  status: {
    type: String,
    enum: Object.values(WorkspaceStatus),
    default: WorkspaceStatus.ACTIVE
  },
  logo: {
    type: String,
    trim: true
  },
  color: {
    type: String,
    trim: true,
    match: [/^#[0-9A-F]{6}$/i, 'Color must be a valid hex color']
  },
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
  teamCount: {
    type: Number,
    default: 0,
    min: 0
  },
  projectCount: {
    type: Number,
    default: 0,
    min: 0
  },
  settings: {
    allowGuestAccess: {
      type: Boolean,
      default: false
    },
    requireApproval: {
      type: Boolean,
      default: true
    },
    defaultTeamRole: {
      type: String,
      default: 'member'
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

workspaceSchema.index({ slug: 1 });
workspaceSchema.index({ ownerId: 1 });
workspaceSchema.index({ status: 1 });
workspaceSchema.index({ visibility: 1 });
workspaceSchema.index({ name: 'text', description: 'text' });

export const Workspace = mongoose.model<IWorkspace>('Workspace', workspaceSchema);