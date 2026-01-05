import { CreateTeamDTO, UpdateTeamDTO, TeamResponseDTO, TeamMemberDTO, AddTeamMemberDTO, UpdateTeamMemberDTO, SearchTeamsDTO, PaginatedTeamsResponseDTO, TeamStatus } from '@/interfaces/dtos/TeamDTO';

export interface ITeamService {
  createTeam(workspaceId: string, userId: string, teamData: CreateTeamDTO): Promise<TeamResponseDTO>;
  getTeamById(id: string, userId: string): Promise<TeamResponseDTO>;
  getTeamBySlug(workspaceId: string, slug: string, userId: string): Promise<TeamResponseDTO>;
  getWorkspaceTeams(workspaceId: string, userId: string, page?: number, limit?: number): Promise<{ teams: TeamResponseDTO[]; pagination: any }>;
  getUserTeams(userId: string, workspaceId?: string, page?: number, limit?: number): Promise<{ teams: TeamResponseDTO[]; pagination: any }>;
  updateTeam(id: string, userId: string, updateData: UpdateTeamDTO): Promise<TeamResponseDTO>;
  updateTeamStatus(id: string, userId: string, status: TeamStatus): Promise<TeamResponseDTO>;
  deleteTeam(id: string, userId: string): Promise<void>;
  searchTeams(workspaceId: string, userId: string, searchParams: SearchTeamsDTO): Promise<PaginatedTeamsResponseDTO>;
  addMember(teamId: string, userId: string, memberData: AddTeamMemberDTO): Promise<TeamMemberDTO>;
  removeMember(teamId: string, userId: string, targetUserId: string): Promise<void>;
  updateMemberRole(teamId: string, userId: string, targetUserId: string, updateData: UpdateTeamMemberDTO): Promise<TeamMemberDTO>;
  getMembers(teamId: string, userId: string, page?: number, limit?: number): Promise<{ members: TeamMemberDTO[]; pagination: any }>;
  leaveTeam(teamId: string, userId: string): Promise<void>;
}