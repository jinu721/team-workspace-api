import { CreateProjectDTO, UpdateProjectDTO, ProjectResponseDTO, ProjectMemberDTO, AddProjectMemberDTO, SearchProjectsDTO, PaginatedProjectsResponseDTO, ProjectStatus } from '@/interfaces/dtos/ProjectDTO';

export interface IProjectService {
  createProject(workspaceId: string, userId: string, projectData: CreateProjectDTO): Promise<ProjectResponseDTO>;
  getProjectById(id: string, userId: string): Promise<ProjectResponseDTO>;
  getProjectBySlug(workspaceId: string, slug: string, userId: string): Promise<ProjectResponseDTO>;
  getWorkspaceProjects(workspaceId: string, userId: string, page?: number, limit?: number): Promise<{ projects: ProjectResponseDTO[]; pagination: any }>;
  getTeamProjects(teamId: string, userId: string, page?: number, limit?: number): Promise<{ projects: ProjectResponseDTO[]; pagination: any }>;
  getUserProjects(userId: string, workspaceId?: string, page?: number, limit?: number): Promise<{ projects: ProjectResponseDTO[]; pagination: any }>;
  updateProject(id: string, userId: string, updateData: UpdateProjectDTO): Promise<ProjectResponseDTO>;
  updateProjectStatus(id: string, userId: string, status: ProjectStatus): Promise<ProjectResponseDTO>;
  updateProjectProgress(id: string, userId: string, progress: number): Promise<ProjectResponseDTO>;
  deleteProject(id: string, userId: string): Promise<void>;
  searchProjects(workspaceId: string, userId: string, searchParams: SearchProjectsDTO): Promise<PaginatedProjectsResponseDTO>;
  getOverdueProjects(workspaceId: string, userId: string): Promise<ProjectResponseDTO[]>;
  addMember(projectId: string, userId: string, memberData: AddProjectMemberDTO): Promise<ProjectMemberDTO>;
  removeMember(projectId: string, userId: string, targetUserId: string): Promise<void>;
  updateMemberRole(projectId: string, userId: string, targetUserId: string, role: string): Promise<ProjectMemberDTO>;
  getMembers(projectId: string, userId: string, page?: number, limit?: number): Promise<{ members: ProjectMemberDTO[]; pagination: any }>;
  leaveProject(projectId: string, userId: string): Promise<void>;
}