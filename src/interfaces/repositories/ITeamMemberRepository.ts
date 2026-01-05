import { ITeamMember } from '@/models/TeamMember';
import { TeamRole } from '@/interfaces/dtos/TeamDTO';

export interface ITeamMemberRepository {
  create(memberData: { userId: string; teamId: string; role: TeamRole }): Promise<ITeamMember>;
  findById(id: string): Promise<ITeamMember | null>;
  findByUserAndTeam(userId: string, teamId: string): Promise<ITeamMember | null>;
  findByTeamId(teamId: string, page?: number, limit?: number): Promise<{ members: ITeamMember[]; total: number }>;
  findByUserId(userId: string, page?: number, limit?: number): Promise<{ members: ITeamMember[]; total: number }>;
  updateRole(id: string, role: TeamRole): Promise<ITeamMember | null>;
  delete(id: string): Promise<void>;
  deleteByUserAndTeam(userId: string, teamId: string): Promise<void>;
  exists(userId: string, teamId: string): Promise<boolean>;
  countByTeam(teamId: string): Promise<number>;
  hasPermission(userId: string, teamId: string, requiredRoles: TeamRole[]): Promise<boolean>;
}