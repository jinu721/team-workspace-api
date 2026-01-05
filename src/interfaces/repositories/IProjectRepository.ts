import { IProject } from '@/models/Project';
import { CreateProjectDTO, UpdateProjectDTO, ProjectStatus, SearchProjectsDTO } from '@/interfaces/dtos/ProjectDTO';

export interface IProjectRepository {
  create(projectData: CreateProjectDTO & { workspaceId: string; ownerId: string; slug: string }): Promise<IProject>;
  findById(id: string): Promise<IProject | null>;
  findBySlug(workspaceId: string, slug: string): Promise<IProject | null>;
  findByWorkspaceId(workspaceId: string, page?: number, limit?: number): Promise<{ projects: IProject[]; total: number }>;
  findByTeamId(teamId: string, page?: number, limit?: number): Promise<{ projects: IProject[]; total: number }>;
  findUserProjects(userId: string, workspaceId?: string, page?: number, limit?: number): Promise<{ projects: IProject[]; total: number }>;
  update(id: string, updateData: UpdateProjectDTO): Promise<IProject | null>;
  updateStatus(id: string, status: ProjectStatus): Promise<IProject | null>;
  updateProgress(id: string, progress: number): Promise<IProject | null>;
  updateCounts(id: string, counts: { memberCount?: number; taskCount?: number; completedTaskCount?: number }): Promise<void>;
  search(workspaceId: string, searchParams: SearchProjectsDTO): Promise<{ projects: IProject[]; total: number }>;
  findOverdueProjects(workspaceId?: string): Promise<IProject[]>;
  delete(id: string): Promise<void>;
  exists(id: string): Promise<boolean>;
  slugExists(workspaceId: string, slug: string, excludeId?: string): Promise<boolean>;
}