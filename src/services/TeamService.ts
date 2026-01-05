import { ITeamService } from '@/interfaces/services/ITeamService';
import { ITeamRepository } from '@/interfaces/repositories/ITeamRepository';
import { ITeamMemberRepository } from '@/interfaces/repositories/ITeamMemberRepository';
import { IWorkspaceMemberRepository } from '@/interfaces/repositories/IWorkspaceMemberRepository';
import { IWorkspaceRepository } from '@/interfaces/repositories/IWorkspaceRepository';
import { CreateTeamDTO, UpdateTeamDTO, TeamResponseDTO, TeamMemberDTO, AddTeamMemberDTO, UpdateTeamMemberDTO, SearchTeamsDTO, PaginatedTeamsResponseDTO, TeamStatus, TeamRole } from '@/interfaces/dtos/TeamDTO';
import { WorkspaceMemberRole } from '@/models/WorkspaceMember';
import { AppError } from '@/utils/AppError';
import { generateSlug } from '@/utils/slugUtils';
import { createPagination } from '@/utils/paginationUtils';

export class TeamService implements ITeamService {
  constructor(
    private teamRepository: ITeamRepository,
    private teamMemberRepository: ITeamMemberRepository,
    private workspaceMemberRepository: IWorkspaceMemberRepository,
    private workspaceRepository: IWorkspaceRepository
  ) {}

  async createTeam(workspaceId: string, userId: string, teamData: CreateTeamDTO): Promise<TeamResponseDTO> {
    await this.checkWorkspacePermission(userId, workspaceId, [WorkspaceMemberRole.OWNER, WorkspaceMemberRole.ADMIN, WorkspaceMemberRole.MEMBER]);

    const slug = await generateSlug(teamData.name, (slug) => 
      this.teamRepository.slugExists(workspaceId, slug)
    );

    const team = await this.teamRepository.create({
      ...teamData,
      workspaceId,
      leadId: userId,
      slug
    });

    await this.teamMemberRepository.create({
      userId,
      teamId: team.id,
      role: TeamRole.LEAD
    });

    const teamCount = await this.teamRepository.findByWorkspaceId(workspaceId).then(result => result.total + 1);
    await this.workspaceRepository.updateCounts(workspaceId, { teamCount });

    return this.mapToTeamResponse(team);
  }

  async getTeamById(id: string, userId: string): Promise<TeamResponseDTO> {
    const team = await this.teamRepository.findById(id);
    if (!team) {
      throw new AppError('Team not found', 404);
    }

    await this.checkTeamAccess(userId, team.workspaceId.toString(), id);
    return this.mapToTeamResponse(team);
  }

  async getTeamBySlug(workspaceId: string, slug: string, userId: string): Promise<TeamResponseDTO> {
    const team = await this.teamRepository.findBySlug(workspaceId, slug);
    if (!team) {
      throw new AppError('Team not found', 404);
    }

    await this.checkTeamAccess(userId, workspaceId, team.id);
    return this.mapToTeamResponse(team);
  }

  async getWorkspaceTeams(workspaceId: string, userId: string, page = 1, limit = 10): Promise<{ teams: TeamResponseDTO[]; pagination: any }> {
    await this.checkWorkspacePermission(userId, workspaceId, [WorkspaceMemberRole.OWNER, WorkspaceMemberRole.ADMIN, WorkspaceMemberRole.MEMBER]);

    const { teams, total } = await this.teamRepository.findByWorkspaceId(workspaceId, page, limit);
    
    const teamResponses = teams.map(team => this.mapToTeamResponse(team));
    const pagination = createPagination(page, limit, total);

    return { teams: teamResponses, pagination };
  }

  async getUserTeams(userId: string, workspaceId?: string, page = 1, limit = 10): Promise<{ teams: TeamResponseDTO[]; pagination: any }> {
    const { teams, total } = await this.teamRepository.findUserTeams(userId, workspaceId, page, limit);
    
    const teamResponses = teams.map(team => this.mapToTeamResponse(team));
    const pagination = createPagination(page, limit, total);

    return { teams: teamResponses, pagination };
  }

  async updateTeam(id: string, userId: string, updateData: UpdateTeamDTO): Promise<TeamResponseDTO> {
    const team = await this.teamRepository.findById(id);
    if (!team) {
      throw new AppError('Team not found', 404);
    }

    await this.checkTeamPermission(userId, id, [TeamRole.LEAD]);

    const updatedTeam = await this.teamRepository.update(id, updateData);
    if (!updatedTeam) {
      throw new AppError('Team not found', 404);
    }

    return this.mapToTeamResponse(updatedTeam);
  }

  async updateTeamStatus(id: string, userId: string, status: TeamStatus): Promise<TeamResponseDTO> {
    const team = await this.teamRepository.findById(id);
    if (!team) {
      throw new AppError('Team not found', 404);
    }

    await this.checkTeamPermission(userId, id, [TeamRole.LEAD]);

    const updatedTeam = await this.teamRepository.updateStatus(id, status);
    if (!updatedTeam) {
      throw new AppError('Team not found', 404);
    }

    return this.mapToTeamResponse(updatedTeam);
  }

  async deleteTeam(id: string, userId: string): Promise<void> {
    const team = await this.teamRepository.findById(id);
    if (!team) {
      throw new AppError('Team not found', 404);
    }

    await this.checkTeamPermission(userId, id, [TeamRole.LEAD]);
    await this.teamRepository.delete(id);

    const teamCount = await this.teamRepository.findByWorkspaceId(team.workspaceId.toString()).then(result => Math.max(0, result.total - 1));
    await this.workspaceRepository.updateCounts(team.workspaceId.toString(), { teamCount });
  }

  async searchTeams(workspaceId: string, userId: string, searchParams: SearchTeamsDTO): Promise<PaginatedTeamsResponseDTO> {
    await this.checkWorkspacePermission(userId, workspaceId, [WorkspaceMemberRole.OWNER, WorkspaceMemberRole.ADMIN, WorkspaceMemberRole.MEMBER]);

    const { teams, total } = await this.teamRepository.search(workspaceId, searchParams);
    
    const teamResponses = teams.map(team => this.mapToTeamResponse(team));
    const pagination = createPagination(searchParams.page || 1, searchParams.limit || 10, total);

    return {
      teams: teamResponses,
      pagination: {
        currentPage: pagination.currentPage,
        totalPages: pagination.totalPages,
        totalTeams: total,
        hasNext: pagination.hasNext,
        hasPrev: pagination.hasPrev
      }
    };
  }

  async addMember(teamId: string, userId: string, memberData: AddTeamMemberDTO): Promise<TeamMemberDTO> {
    await this.checkTeamPermission(userId, teamId, [TeamRole.LEAD]);

    const exists = await this.teamMemberRepository.exists(memberData.userId, teamId);
    if (exists) {
      throw new AppError('User is already a member of this team', 409);
    }

    const member = await this.teamMemberRepository.create({
      userId: memberData.userId,
      teamId,
      role: memberData.role
    });

    const memberCount = await this.teamMemberRepository.countByTeam(teamId);
    await this.teamRepository.updateCounts(teamId, { memberCount });

    return this.mapToTeamMemberResponse(member);
  }

  async removeMember(teamId: string, userId: string, targetUserId: string): Promise<void> {
    await this.checkTeamPermission(userId, teamId, [TeamRole.LEAD]);

    const team = await this.teamRepository.findById(teamId);
    if (team?.leadId.toString() === targetUserId) {
      throw new AppError('Cannot remove team lead', 400);
    }

    await this.teamMemberRepository.deleteByUserAndTeam(targetUserId, teamId);

    const memberCount = await this.teamMemberRepository.countByTeam(teamId);
    await this.teamRepository.updateCounts(teamId, { memberCount });
  }

  async updateMemberRole(teamId: string, userId: string, targetUserId: string, updateData: UpdateTeamMemberDTO): Promise<TeamMemberDTO> {
    await this.checkTeamPermission(userId, teamId, [TeamRole.LEAD]);

    const member = await this.teamMemberRepository.findByUserAndTeam(targetUserId, teamId);
    if (!member) {
      throw new AppError('Member not found', 404);
    }

    if (!updateData.role) {
      throw new AppError('Role is required', 400);
    }

    const updatedMember = await this.teamMemberRepository.updateRole(member.id, updateData.role);
    if (!updatedMember) {
      throw new AppError('Failed to update member role', 500);
    }

    return this.mapToTeamMemberResponse(updatedMember);
  }

  async getMembers(teamId: string, userId: string, page = 1, limit = 10): Promise<{ members: TeamMemberDTO[]; pagination: any }> {
    const team = await this.teamRepository.findById(teamId);
    if (!team) {
      throw new AppError('Team not found', 404);
    }

    await this.checkTeamAccess(userId, team.workspaceId.toString(), teamId);

    const { members, total } = await this.teamMemberRepository.findByTeamId(teamId, page, limit);
    const memberResponses = members.map(member => this.mapToTeamMemberResponse(member));
    const pagination = createPagination(page, limit, total);

    return { members: memberResponses, pagination };
  }

  async leaveTeam(teamId: string, userId: string): Promise<void> {
    const team = await this.teamRepository.findById(teamId);
    if (!team) {
      throw new AppError('Team not found', 404);
    }

    if (team.leadId.toString() === userId) {
      throw new AppError('Team lead cannot leave team', 400);
    }

    await this.teamMemberRepository.deleteByUserAndTeam(userId, teamId);

    const memberCount = await this.teamMemberRepository.countByTeam(teamId);
    await this.teamRepository.updateCounts(teamId, { memberCount });
  }

  private async checkWorkspacePermission(userId: string, workspaceId: string, requiredRoles: WorkspaceMemberRole[]): Promise<void> {
    const hasPermission = await this.workspaceMemberRepository.hasPermission(userId, workspaceId, requiredRoles);
    if (!hasPermission) {
      throw new AppError('Insufficient workspace permissions', 403);
    }
  }

  private async checkTeamAccess(userId: string, workspaceId: string, teamId: string): Promise<void> {
    const team = await this.teamRepository.findById(teamId);
    if (!team) {
      throw new AppError('Team not found', 404);
    }

    if (team.leadId.toString() === userId) {
      return;
    }

    const member = await this.teamMemberRepository.findByUserAndTeam(userId, teamId);
    if (member) {
      return;
    }

    await this.checkWorkspacePermission(userId, workspaceId, [WorkspaceMemberRole.OWNER, WorkspaceMemberRole.ADMIN]);
  }

  private async checkTeamPermission(userId: string, teamId: string, requiredRoles: TeamRole[]): Promise<void> {
    const hasPermission = await this.teamMemberRepository.hasPermission(userId, teamId, requiredRoles);
    if (!hasPermission) {
      throw new AppError('Insufficient team permissions', 403);
    }
  }

  private mapToTeamResponse(team: any): TeamResponseDTO {
    return {
      id: team._id || team.id,
      workspaceId: team.workspaceId._id || team.workspaceId,
      name: team.name,
      slug: team.slug,
      description: team.description,
      color: team.color,
      isPrivate: team.isPrivate,
      status: team.status,
      leadId: team.leadId._id || team.leadId,
      memberCount: team.memberCount,
      projectCount: team.projectCount,
      createdAt: team.createdAt,
      updatedAt: team.updatedAt
    };
  }

  private mapToTeamMemberResponse(member: any): TeamMemberDTO {
    return {
      id: member._id || member.id,
      userId: member.userId._id || member.userId,
      teamId: member.teamId._id || member.teamId,
      role: member.role,
      joinedAt: member.joinedAt,
      user: {
        id: member.userId._id || member.userId.id,
        firstName: member.userId.firstName,
        lastName: member.userId.lastName,
        email: member.userId.email,
        avatar: member.userId.avatar
      }
    };
  }
}