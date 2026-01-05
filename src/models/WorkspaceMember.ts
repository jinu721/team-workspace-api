import mongoose, { Document, Schema } from 'mongoose';

export enum WorkspaceMemberRole {
  OWNER = 'owner',
  ADMIN = 'admin',
  MEMBER = 'member',
  GUEST = 'guest'
}

export enum WorkspaceMemberStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  PENDING = 'pending'
}

export interface IWorkspaceMember extends Document {
  userId: mongoose.Types.ObjectId;
  workspaceId: mongoose.Types.ObjectId;
  role: WorkspaceMemberRole;
  status: WorkspaceMemberStatus;
  joinedAt: Date;
  lastActiveAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const workspaceMemberSchema = new Schema<IWorkspaceMember>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  workspaceId: {
    type: Schema.Types.ObjectId,
    ref: 'Workspace',
    required: true
  },
  role: {
    type: String,
    enum: Object.values(WorkspaceMemberRole),
    required: true
  },
  status: {
    type: String,
    enum: Object.values(WorkspaceMemberStatus),
    default: WorkspaceMemberStatus.ACTIVE
  },
  joinedAt: {
    type: Date,
    default: Date.now
  },
  lastActiveAt: {
    type: Date
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

workspaceMemberSchema.index({ userId: 1, workspaceId: 1 }, { unique: true });
workspaceMemberSchema.index({ workspaceId: 1 });
workspaceMemberSchema.index({ role: 1 });
workspaceMemberSchema.index({ status: 1 });

export const WorkspaceMember = mongoose.model<IWorkspaceMember>('WorkspaceMember', workspaceMemberSchema);