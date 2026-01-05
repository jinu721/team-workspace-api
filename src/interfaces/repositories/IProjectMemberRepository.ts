import { IProjectMember, ProjectMemberRole } from '@/models/ProjectMember';

export interface IProjectMemberRepository {
  create(memberData: { userId: string; projectId: string; role: ProjectMemberRole }): Promise<IProjectMember>;
  findById(id: string): Promise<IProjectMember | null>;
  findByUserAndProject(userId: string, projectId: string): Promise<IProjectMember | null>;
  findByProjectId(projectId: string, page?: number, limit?: number): Promise<{ members: IProjectMember[]; total: number }>;
  findByUserId(userId: string, page?: number, limit?: number): Promise<{ members: IProjectMember[]; total: number }>;
  updateRole(id: string, role: ProjectMemberRole): Promise<IProjectMember | null>;
  delete(id: string): Promise<void>;
  deleteByUserAndProject(userId: string, projectId: string): Promise<void>;
  exists(userId: string, projectId: string): Promise<boolean>;
  countByProject(projectId: string): Promise<number>;
  hasPermission(userId: string, projectId: string, requiredRoles: ProjectMemberRole[]): Promise<boolean>;
}