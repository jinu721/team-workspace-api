import { IWorkspaceService } from '@/interfaces/services/IWorkspaceService';
import { IWorkspaceRepository } from '@/interfaces/repositories/IWorkspaceRepository';
import { IWorkspaceMemberRepository } from '@/interfaces/repositories/IWorkspaceMemberRepository';
import { CreateWorkspaceDTO, UpdateWorkspaceDTO, WorkspaceResponseDTO, WorkspaceStatsDTO, WorkspaceStatus, WorkspaceVisibility } from '@/interfaces/dtos/WorkspaceDTO';
import { WorkspaceMemberRole, WorkspaceMemberStatus } from '@/models/WorkspaceMember';
import { AppError } from '@/utils/AppError';
import { generateSlug } from '@/utils/slugUtils';
import { createPagination } from '@/utils/paginationUtils';

export class WorkspaceService implements IWorkspaceService {
  constructor(
    private workspaceRepository: IWorkspaceRepository,
    private workspaceMemberRepository: IWorkspaceMemberRepository
  ) {}

  async createWorkspace(userId: string, workspaceData: CreateWorkspaceDTO): Promise<WorkspaceResponseDTO> {
    const slug = await generateSlug(workspaceData.name, (slug) => 
      this.workspaceRepository.slugExists(slug)
    );

    const workspace = await this.workspaceRepository.create({
      ...workspaceData,
      ownerId: userId,
      slug
    });

    await this.workspaceMemberRepository.create({
      userId,
      workspaceId: workspace.id,
      role: WorkspaceMemberRole.OWNER
    });

    return this.mapToWorkspaceResponse(workspace);
  }

  async getWorkspaceById(id: string, userId: string): Promise<WorkspaceResponseDTO> {
    const workspace = await this.workspaceRepository.findById(id);
    if (!workspace) {
      throw new AppError('Workspace not found', 404);
    }

    await this.checkWorkspaceAccess(userId, workspace.id);
    return this.mapToWorkspaceResponse(workspace);
  }

  async getWorkspaceBySlug(slug: string, userId: string): Promise<WorkspaceResponseDTO> {
    const workspace = await this.workspaceRepository.findBySlug(slug);
    if (!workspace) {
      throw new AppError('Workspace not found', 404);
    }

    await this.checkWorkspaceAccess(userId, workspace.id);
    return this.mapToWorkspaceResponse(workspace);
  }

  async getUserWorkspaces(userId: string, page = 1, limit = 10): Promise<{ workspaces: WorkspaceResponseDTO[]; pagination: any }> {
    const { workspaces, total } = await this.workspaceRepository.findUserWorkspaces(userId, page, limit);
    
    const workspaceResponses = workspaces.map(workspace => this.mapToWorkspaceResponse(workspace));
    const pagination = createPagination(page, limit, total);

    return { workspaces: workspaceResponses, pagination };
  }

  async updateWorkspace(id: string, userId: string, updateData: UpdateWorkspaceDTO): Promise<WorkspaceResponseDTO> {
    await this.checkWorkspacePermission(userId, id, [WorkspaceMemberRole.OWNER, WorkspaceMemberRole.ADMIN]);

    const workspace = await this.workspaceRepository.update(id, updateData);
    if (!workspace) {
      throw new AppError('Workspace not found', 404);
    }

    return this.mapToWorkspaceResponse(workspace);
  }

  async updateWorkspaceStatus(id: string, userId: string, status: WorkspaceStatus): Promise<WorkspaceResponseDTO> {
    await this.checkWorkspacePermission(userId, id, [WorkspaceMemberRole.OWNER]);

    const workspace = await this.workspaceRepository.updateStatus(id, status);
    if (!workspace) {
      throw new AppError('Workspace not found', 404);
    }

    return this.mapToWorkspaceResponse(workspace);
  }

  async deleteWorkspace(id: string, userId: string): Promise<void> {
    await this.checkWorkspacePermission(userId, id, [WorkspaceMemberRole.OWNER]);
    await this.workspaceRepository.delete(id);
  }

  async searchWorkspaces(
    query: string,
    filters?: { visibility?: WorkspaceVisibility; status?: WorkspaceStatus },
    page = 1,
    limit = 10
  ): Promise<{ workspaces: WorkspaceResponseDTO[]; pagination: any }> {
    const { workspaces, total } = await this.workspaceRepository.search(query, filters, page, limit);
    
    const workspaceResponses = workspaces.map(workspace => this.mapToWorkspaceResponse(workspace));
    const pagination = createPagination(page, limit, total);

    return { workspaces: workspaceResponses, pagination };
  }

  async getWorkspaceStats(id: string, userId: string): Promise<WorkspaceStatsDTO> {
    await this.checkWorkspaceAccess(userId, id);

    const workspace = await this.workspaceRepository.findById(id);
    if (!workspace) {
      throw new AppError('Workspace not found', 404);
    }

    return {
      totalMembers: workspace.memberCount,
      totalTeams: workspace.teamCount,
      totalProjects: workspace.projectCount,
      activeProjects: 0,
      completedProjects: 0,
      recentActivity: {
        newMembers: 0,
        newProjects: 0,
        completedTasks: 0
      }
    };
  }

  async addMember(workspaceId: string, userId: string, targetUserId: string, role: WorkspaceMemberRole): Promise<void> {
    await this.checkWorkspacePermission(userId, workspaceId, [WorkspaceMemberRole.OWNER, WorkspaceMemberRole.ADMIN]);

    const exists = await this.workspaceMemberRepository.exists(targetUserId, workspaceId);
    if (exists) {
      throw new AppError('User is already a member of this workspace', 409);
    }

    await this.workspaceMemberRepository.create({
      userId: targetUserId,
      workspaceId,
      role
    });

    const memberCount = await this.workspaceMemberRepository.countByWorkspace(workspaceId);
    await this.workspaceRepository.updateCounts(workspaceId, { memberCount });
  }

  async removeMember(workspaceId: string, userId: string, targetUserId: string): Promise<void> {
    await this.checkWorkspacePermission(userId, workspaceId, [WorkspaceMemberRole.OWNER, WorkspaceMemberRole.ADMIN]);

    const workspace = await this.workspaceRepository.findById(workspaceId);
    if (workspace?.ownerId.toString() === targetUserId) {
      throw new AppError('Cannot remove workspace owner', 400);
    }

    await this.workspaceMemberRepository.deleteByUserAndWorkspace(targetUserId, workspaceId);

    const memberCount = await this.workspaceMemberRepository.countByWorkspace(workspaceId);
    await this.workspaceRepository.updateCounts(workspaceId, { memberCount });
  }

  async updateMemberRole(workspaceId: string, userId: string, targetUserId: string, role: WorkspaceMemberRole): Promise<void> {
    await this.checkWorkspacePermission(userId, workspaceId, [WorkspaceMemberRole.OWNER, WorkspaceMemberRole.ADMIN]);

    const member = await this.workspaceMemberRepository.findByUserAndWorkspace(targetUserId, workspaceId);
    if (!member) {
      throw new AppError('Member not found', 404);
    }

    await this.workspaceMemberRepository.updateRole(member.id, role);
  }

  async getMembers(workspaceId: string, userId: string, page = 1, limit = 10): Promise<{ members: any[]; pagination: any }> {
    await this.checkWorkspaceAccess(userId, workspaceId);

    const { members, total } = await this.workspaceMemberRepository.findByWorkspaceId(workspaceId, page, limit);
    const pagination = createPagination(page, limit, total);

    return { members, pagination };
  }

  async leaveWorkspace(workspaceId: string, userId: string): Promise<void> {
    const workspace = await this.workspaceRepository.findById(workspaceId);
    if (workspace?.ownerId.toString() === userId) {
      throw new AppError('Workspace owner cannot leave workspace', 400);
    }

    await this.workspaceMemberRepository.deleteByUserAndWorkspace(userId, workspaceId);

    const memberCount = await this.workspaceMemberRepository.countByWorkspace(workspaceId);
    await this.workspaceRepository.updateCounts(workspaceId, { memberCount });
  }

  private async checkWorkspaceAccess(userId: string, workspaceId: string): Promise<void> {
    const workspace = await this.workspaceRepository.findById(workspaceId);
    if (!workspace) {
      throw new AppError('Workspace not found', 404);
    }

    if (workspace.ownerId.toString() === userId) {
      return;
    }

    const member = await this.workspaceMemberRepository.findByUserAndWorkspace(userId, workspaceId);
    if (!member || member.status !== WorkspaceMemberStatus.ACTIVE) {
      throw new AppError('Access denied', 403);
    }
  }

  private async checkWorkspacePermission(userId: string, workspaceId: string, requiredRoles: WorkspaceMemberRole[]): Promise<void> {
    const workspace = await this.workspaceRepository.findById(workspaceId);
    if (!workspace) {
      throw new AppError('Workspace not found', 404);
    }

    if (workspace.ownerId.toString() === userId && requiredRoles.includes(WorkspaceMemberRole.OWNER)) {
      return;
    }

    const hasPermission = await this.workspaceMemberRepository.hasPermission(userId, workspaceId, requiredRoles);
    if (!hasPermission) {
      throw new AppError('Insufficient permissions', 403);
    }
  }

  private mapToWorkspaceResponse(workspace: any): WorkspaceResponseDTO {
    return {
      id: workspace._id || workspace.id,
      name: workspace.name,
      slug: workspace.slug,
      description: workspace.description,
      visibility: workspace.visibility,
      status: workspace.status,
      logo: workspace.logo,
      color: workspace.color,
      ownerId: workspace.ownerId._id || workspace.ownerId,
      memberCount: workspace.memberCount,
      teamCount: workspace.teamCount,
      projectCount: workspace.projectCount,
      settings: workspace.settings,
      createdAt: workspace.createdAt,
      updatedAt: workspace.updatedAt
    };
  }
}