import mongoose, { Document, Schema } from 'mongoose';

export enum ProjectMemberRole {
  OWNER = 'owner',
  MANAGER = 'manager',
  CONTRIBUTOR = 'contributor',
  VIEWER = 'viewer'
}

export interface IProjectMember extends Document {
  userId: mongoose.Types.ObjectId;
  projectId: mongoose.Types.ObjectId;
  role: ProjectMemberRole;
  joinedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const projectMemberSchema = new Schema<IProjectMember>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  projectId: {
    type: Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  role: {
    type: String,
    enum: Object.values(ProjectMemberRole),
    required: true
  },
  joinedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

projectMemberSchema.index({ userId: 1, projectId: 1 }, { unique: true });
projectMemberSchema.index({ projectId: 1 });
projectMemberSchema.index({ role: 1 });

export const ProjectMember = mongoose.model<IProjectMember>('ProjectMember', projectMemberSchema);