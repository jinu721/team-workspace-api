import { ITeamMemberRepository } from '@/interfaces/repositories/ITeamMemberRepository';
import { TeamMember, ITeamMember } from '@/models/TeamMember';
import { TeamRole } from '@/interfaces/dtos/TeamDTO';

export class TeamMemberRepository implements ITeamMemberRepository {
  async create(memberData: { userId: string; teamId: string; role: TeamRole }): Promise<ITeamMember> {
    const member = new TeamMember(memberData);
    return await member.save();
  }

  async findById(id: string): Promise<ITeamMember | null> {
    return await TeamMember.findById(id)
      .populate('userId', 'firstName lastName email avatar')
      .populate('teamId', 'name slug workspaceId');
  }

  async findByUserAndTeam(userId: string, teamId: string): Promise<ITeamMember | null> {
    return await TeamMember.findOne({ userId, teamId })
      .populate('userId', 'firstName lastName email avatar')
      .populate('teamId', 'name slug workspaceId');
  }

  async findByTeamId(teamId: string, page = 1, limit = 10): Promise<{ members: ITeamMember[]; total: number }> {
    const skip = (page - 1) * limit;
    const [members, total] = await Promise.all([
      TeamMember.find({ teamId })
        .populate('userId', 'firstName lastName email avatar')
        .populate('teamId', 'name slug workspaceId')
        .sort({ joinedAt: -1 })
        .skip(skip)
        .limit(limit),
      TeamMember.countDocuments({ teamId })
    ]);
    return { members, total };
  }

  async findByUserId(userId: string, page = 1, limit = 10): Promise<{ members: ITeamMember[]; total: number }> {
    const skip = (page - 1) * limit;
    const [members, total] = await Promise.all([
      TeamMember.find({ userId })
        .populate('userId', 'firstName lastName email avatar')
        .populate('teamId', 'name slug workspaceId')
        .sort({ joinedAt: -1 })
        .skip(skip)
        .limit(limit),
      TeamMember.countDocuments({ userId })
    ]);
    return { members, total };
  }

  async updateRole(id: string, role: TeamRole): Promise<ITeamMember | null> {
    return await TeamMember.findByIdAndUpdate(
      id,
      { role },
      { new: true }
    )
      .populate('userId', 'firstName lastName email avatar')
      .populate('teamId', 'name slug workspaceId');
  }

  async delete(id: string): Promise<void> {
    await TeamMember.findByIdAndDelete(id);
  }

  async deleteByUserAndTeam(userId: string, teamId: string): Promise<void> {
    await TeamMember.findOneAndDelete({ userId, teamId });
  }

  async exists(userId: string, teamId: string): Promise<boolean> {
    const member = await TeamMember.findOne({ userId, teamId }).select('_id');
    return !!member;
  }

  async countByTeam(teamId: string): Promise<number> {
    return await TeamMember.countDocuments({ teamId });
  }

  async hasPermission(userId: string, teamId: string, requiredRoles: TeamRole[]): Promise<boolean> {
    const member = await TeamMember.findOne({
      userId,
      teamId,
      role: { $in: requiredRoles }
    }).select('_id');
    return !!member;
  }
}