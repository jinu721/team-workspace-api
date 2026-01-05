import { ITeam } from '@/models/Team';
import { CreateTeamDTO, UpdateTeamDTO, TeamStatus, SearchTeamsDTO } from '@/interfaces/dtos/TeamDTO';

export interface ITeamRepository {
  create(teamData: CreateTeamDTO & { workspaceId: string; leadId: string; slug: string }): Promise<ITeam>;
  findById(id: string): Promise<ITeam | null>;
  findBySlug(workspaceId: string, slug: string): Promise<ITeam | null>;
  findByWorkspaceId(workspaceId: string, page?: number, limit?: number): Promise<{ teams: ITeam[]; total: number }>;
  findUserTeams(userId: string, workspaceId?: string, page?: number, limit?: number): Promise<{ teams: ITeam[]; total: number }>;
  update(id: string, updateData: UpdateTeamDTO): Promise<ITeam | null>;
  updateStatus(id: string, status: TeamStatus): Promise<ITeam | null>;
  updateCounts(id: string, counts: { memberCount?: number; projectCount?: number }): Promise<void>;
  search(workspaceId: string, searchParams: SearchTeamsDTO): Promise<{ teams: ITeam[]; total: number }>;
  delete(id: string): Promise<void>;
  exists(id: string): Promise<boolean>;
  slugExists(workspaceId: string, slug: string, excludeId?: string): Promise<boolean>;
}