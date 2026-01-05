import mongoose, { Document, Schema } from 'mongoose';
import { TeamStatus } from '@/interfaces/dtos/TeamDTO';

export interface ITeam extends Document {
  workspaceId: mongoose.Types.ObjectId;
  name: string;
  slug: string;
  description?: string;
  color?: string;
  isPrivate: boolean;
  status: TeamStatus;
  leadId: mongoose.Types.ObjectId;
  memberCount: number;
  projectCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const teamSchema = new Schema<ITeam>({
  workspaceId: {
    type: Schema.Types.ObjectId,
    ref: 'Workspace',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Team name is required'],
    trim: true,
    maxlength: [100, 'Team name cannot exceed 100 characters']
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
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  color: {
    type: String,
    trim: true,
    match: [/^#[0-9A-F]{6}$/i, 'Color must be a valid hex color']
  },
  isPrivate: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: Object.values(TeamStatus),
    default: TeamStatus.ACTIVE
  },
  leadId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  memberCount: {
    type: Number,
    default: 1,
    min: 0
  },
  projectCount: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

teamSchema.index({ workspaceId: 1, slug: 1 }, { unique: true });
teamSchema.index({ workspaceId: 1 });
teamSchema.index({ leadId: 1 });
teamSchema.index({ status: 1 });
teamSchema.index({ isPrivate: 1 });
teamSchema.index({ name: 'text', description: 'text' });

export const Team = mongoose.model<ITeam>('Team', teamSchema);