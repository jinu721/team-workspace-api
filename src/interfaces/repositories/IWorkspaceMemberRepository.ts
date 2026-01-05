import { IWorkspaceMember, WorkspaceMemberRole, WorkspaceMemberStatus } from '@/models/WorkspaceMember';

export interface IWorkspaceMemberRepository {
  create(memberData: { userId: string; workspaceId: string; role: WorkspaceMemberRole }): Promise<IWorkspaceMember>;
  findById(id: string): Promise<IWorkspaceMember | null>;
  findByUserAndWorkspace(userId: string, workspaceId: string): Promise<IWorkspaceMember | null>;
  findByWorkspaceId(workspaceId: string, page?: number, limit?: number): Promise<{ members: IWorkspaceMember[]; total: number }>;
  findByUserId(userId: string, page?: number, limit?: number): Promise<{ members: IWorkspaceMember[]; total: number }>;
  updateRole(id: string, role: WorkspaceMemberRole): Promise<IWorkspaceMember | null>;
  updateStatus(id: string, status: WorkspaceMemberStatus): Promise<IWorkspaceMember | null>;
  updateLastActive(userId: string, workspaceId: string): Promise<void>;
  delete(id: string): Promise<void>;
  deleteByUserAndWorkspace(userId: string, workspaceId: string): Promise<void>;
  exists(userId: string, workspaceId: string): Promise<boolean>;
  countByWorkspace(workspaceId: string): Promise<number>;
  hasPermission(userId: string, workspaceId: string, requiredRoles: WorkspaceMemberRole[]): Promise<boolean>;
}