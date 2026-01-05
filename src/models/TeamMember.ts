import mongoose, { Document, Schema } from 'mongoose';
import { TeamRole } from '@/interfaces/dtos/TeamDTO';

export interface ITeamMember extends Document {
  userId: mongoose.Types.ObjectId;
  teamId: mongoose.Types.ObjectId;
  role: TeamRole;
  joinedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const teamMemberSchema = new Schema<ITeamMember>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  teamId: {
    type: Schema.Types.ObjectId,
    ref: 'Team',
    required: true
  },
  role: {
    type: String,
    enum: Object.values(TeamRole),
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

teamMemberSchema.index({ userId: 1, teamId: 1 }, { unique: true });
teamMemberSchema.index({ teamId: 1 });
teamMemberSchema.index({ role: 1 });

export const TeamMember = mongoose.model<ITeamMember>('TeamMember', teamMemberSchema);