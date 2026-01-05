import { IWorkspace } from '@/models/Workspace';
import { CreateWorkspaceDTO, UpdateWorkspaceDTO, WorkspaceStatus, WorkspaceVisibility } from '@/interfaces/dtos/WorkspaceDTO';

export interface IWorkspaceRepository {
  create(workspaceData: CreateWorkspaceDTO & { ownerId: string; slug: string }): Promise<IWorkspace>;
  findById(id: string): Promise<IWorkspace | null>;
  findBySlug(slug: string): Promise<IWorkspace | null>;
  findByOwnerId(ownerId: string, page?: number, limit?: number): Promise<{ workspaces: IWorkspace[]; total: number }>;
  findUserWorkspaces(userId: string, page?: number, limit?: number): Promise<{ workspaces: IWorkspace[]; total: number }>;
  update(id: string, updateData: UpdateWorkspaceDTO): Promise<IWorkspace | null>;
  updateStatus(id: string, status: WorkspaceStatus): Promise<IWorkspace | null>;
  updateCounts(id: string, counts: { memberCount?: number; teamCount?: number; projectCount?: number }): Promise<void>;
  search(query: string, filters?: { visibility?: WorkspaceVisibility; status?: WorkspaceStatus }, page?: number, limit?: number): Promise<{ workspaces: IWorkspace[]; total: number }>;
  delete(id: string): Promise<void>;
  exists(id: string): Promise<boolean>;
  slugExists(slug: string, excludeId?: string): Promise<boolean>;
}