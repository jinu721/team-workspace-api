import { CreateWorkspaceDTO, UpdateWorkspaceDTO, WorkspaceResponseDTO, WorkspaceStatsDTO, WorkspaceStatus, WorkspaceVisibility } from '@/interfaces/dtos/WorkspaceDTO';
import { WorkspaceMemberRole } from '@/models/WorkspaceMember';

export interface IWorkspaceService {
  createWorkspace(userId: string, workspaceData: CreateWorkspaceDTO): Promise<WorkspaceResponseDTO>;
  getWorkspaceById(id: string, userId: string): Promise<WorkspaceResponseDTO>;
  getWorkspaceBySlug(slug: string, userId: string): Promise<WorkspaceResponseDTO>;
  getUserWorkspaces(userId: string, page?: number, limit?: number): Promise<{ workspaces: WorkspaceResponseDTO[]; pagination: any }>;
  updateWorkspace(id: string, userId: string, updateData: UpdateWorkspaceDTO): Promise<WorkspaceResponseDTO>;
  updateWorkspaceStatus(id: string, userId: string, status: WorkspaceStatus): Promise<WorkspaceResponseDTO>;
  deleteWorkspace(id: string, userId: string): Promise<void>;
  searchWorkspaces(query: string, filters?: { visibility?: WorkspaceVisibility; status?: WorkspaceStatus }, page?: number, limit?: number): Promise<{ workspaces: WorkspaceResponseDTO[]; pagination: any }>;
  getWorkspaceStats(id: string, userId: string): Promise<WorkspaceStatsDTO>;
  addMember(workspaceId: string, userId: string, targetUserId: string, role: WorkspaceMemberRole): Promise<void>;
  removeMember(workspaceId: string, userId: string, targetUserId: string): Promise<void>;
  updateMemberRole(workspaceId: string, userId: string, targetUserId: string, role: WorkspaceMemberRole): Promise<void>;
  getMembers(workspaceId: string, userId: string, page?: number, limit?: number): Promise<{ members: any[]; pagination: any }>;
  leaveWorkspace(workspaceId: string, userId: string): Promise<void>;
}