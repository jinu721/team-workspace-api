import { IProjectMemberRepository } from '@/interfaces/repositories/IProjectMemberRepository';
import { ProjectMember, IProjectMember, ProjectMemberRole } from '@/models/ProjectMember';

export class ProjectMemberRepository implements IProjectMemberRepository {
  async create(memberData: { userId: string; projectId: string; role: ProjectMemberRole }): Promise<IProjectMember> {
    const member = new ProjectMember(memberData);
    return await member.save();
  }

  async findById(id: string): Promise<IProjectMember | null> {
    return await ProjectMember.findById(id)
      .populate('userId', 'firstName lastName email avatar')
      .populate('projectId', 'name slug workspaceId teamId');
  }

  async findByUserAndProject(userId: string, projectId: string): Promise<IProjectMember | null> {
    return await ProjectMember.findOne({ userId, projectId })
      .populate('userId', 'firstName lastName email avatar')
      .populate('projectId', 'name slug workspaceId teamId');
  }

  async findByProjectId(projectId: string, page = 1, limit = 10): Promise<{ members: IProjectMember[]; total: number }> {
    const skip = (page - 1) * limit;
    const [members, total] = await Promise.all([
      ProjectMember.find({ projectId })
        .populate('userId', 'firstName lastName email avatar')
        .populate('projectId', 'name slug workspaceId teamId')
        .sort({ joinedAt: -1 })
        .skip(skip)
        .limit(limit),
      ProjectMember.countDocuments({ projectId })
    ]);
    return { members, total };
  }

  async findByUserId(userId: string, page = 1, limit = 10): Promise<{ members: IProjectMember[]; total: number }> {
    const skip = (page - 1) * limit;
    const [members, total] = await Promise.all([
      ProjectMember.find({ userId })
        .populate('userId', 'firstName lastName email avatar')
        .populate('projectId', 'name slug workspaceId teamId')
        .sort({ joinedAt: -1 })
        .skip(skip)
        .limit(limit),
      ProjectMember.countDocuments({ userId })
    ]);
    return { members, total };
  }

  async updateRole(id: string, role: ProjectMemberRole): Promise<IProjectMember | null> {
    return await ProjectMember.findByIdAndUpdate(
      id,
      { role },
      { new: true }
    )
      .populate('userId', 'firstName lastName email avatar')
      .populate('projectId', 'name slug workspaceId teamId');
  }

  async delete(id: string): Promise<void> {
    await ProjectMember.findByIdAndDelete(id);
  }

  async deleteByUserAndProject(userId: string, projectId: string): Promise<void> {
    await ProjectMember.findOneAndDelete({ userId, projectId });
  }

  async exists(userId: string, projectId: string): Promise<boolean> {
    const member = await ProjectMember.findOne({ userId, projectId }).select('_id');
    return !!member;
  }

  async countByProject(projectId: string): Promise<number> {
    return await ProjectMember.countDocuments({ projectId });
  }

  async hasPermission(userId: string, projectId: string, requiredRoles: ProjectMemberRole[]): Promise<boolean> {
    const member = await ProjectMember.findOne({
      userId,
      projectId,
      role: { $in: requiredRoles }
    }).select('_id');
    return !!member;
  }
}