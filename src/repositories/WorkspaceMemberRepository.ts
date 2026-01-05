import { IWorkspaceMemberRepository } from '@/interfaces/repositories/IWorkspaceMemberRepository';
import { WorkspaceMember, IWorkspaceMember, WorkspaceMemberRole, WorkspaceMemberStatus } from '@/models/WorkspaceMember';

export class WorkspaceMemberRepository implements IWorkspaceMemberRepository {
  async create(memberData: { userId: string; workspaceId: string; role: WorkspaceMemberRole }): Promise<IWorkspaceMember> {
    const member = new WorkspaceMember(memberData);
    return await member.save();
  }

  async findById(id: string): Promise<IWorkspaceMember | null> {
    return await WorkspaceMember.findById(id)
      .populate('userId', 'firstName lastName email avatar')
      .populate('workspaceId', 'name slug');
  }

  async findByUserAndWorkspace(userId: string, workspaceId: string): Promise<IWorkspaceMember | null> {
    return await WorkspaceMember.findOne({ userId, workspaceId })
      .populate('userId', 'firstName lastName email avatar')
      .populate('workspaceId', 'name slug');
  }

  async findByWorkspaceId(workspaceId: string, page = 1, limit = 10): Promise<{ members: IWorkspaceMember[]; total: number }> {
    const skip = (page - 1) * limit;
    const [members, total] = await Promise.all([
      WorkspaceMember.find({ workspaceId })
        .populate('userId', 'firstName lastName email avatar')
        .populate('workspaceId', 'name slug')
        .sort({ joinedAt: -1 })
        .skip(skip)
        .limit(limit),
      WorkspaceMember.countDocuments({ workspaceId })
    ]);
    return { members, total };
  }

  async findByUserId(userId: string, page = 1, limit = 10): Promise<{ members: IWorkspaceMember[]; total: number }> {
    const skip = (page - 1) * limit;
    const [members, total] = await Promise.all([
      WorkspaceMember.find({ userId })
        .populate('userId', 'firstName lastName email avatar')
        .populate('workspaceId', 'name slug')
        .sort({ joinedAt: -1 })
        .skip(skip)
        .limit(limit),
      WorkspaceMember.countDocuments({ userId })
    ]);
    return { members, total };
  }

  async updateRole(id: string, role: WorkspaceMemberRole): Promise<IWorkspaceMember | null> {
    return await WorkspaceMember.findByIdAndUpdate(
      id,
      { role },
      { new: true }
    )
      .populate('userId', 'firstName lastName email avatar')
      .populate('workspaceId', 'name slug');
  }

  async updateStatus(id: string, status: WorkspaceMemberStatus): Promise<IWorkspaceMember | null> {
    return await WorkspaceMember.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    )
      .populate('userId', 'firstName lastName email avatar')
      .populate('workspaceId', 'name slug');
  }

  async updateLastActive(userId: string, workspaceId: string): Promise<void> {
    await WorkspaceMember.findOneAndUpdate(
      { userId, workspaceId },
      { lastActiveAt: new Date() }
    );
  }

  async delete(id: string): Promise<void> {
    await WorkspaceMember.findByIdAndDelete(id);
  }

  async deleteByUserAndWorkspace(userId: string, workspaceId: string): Promise<void> {
    await WorkspaceMember.findOneAndDelete({ userId, workspaceId });
  }

  async exists(userId: string, workspaceId: string): Promise<boolean> {
    const member = await WorkspaceMember.findOne({ userId, workspaceId }).select('_id');
    return !!member;
  }

  async countByWorkspace(workspaceId: string): Promise<number> {
    return await WorkspaceMember.countDocuments({ workspaceId, status: WorkspaceMemberStatus.ACTIVE });
  }

  async hasPermission(userId: string, workspaceId: string, requiredRoles: WorkspaceMemberRole[]): Promise<boolean> {
    const member = await WorkspaceMember.findOne({
      userId,
      workspaceId,
      status: WorkspaceMemberStatus.ACTIVE,
      role: { $in: requiredRoles }
    }).select('_id');
    return !!member;
  }
}