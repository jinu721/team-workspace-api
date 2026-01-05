import { IProjectService } from '@/interfaces/services/IProjectService';
import { IProjectRepository } from '@/interfaces/repositories/IProjectRepository';
import { IProjectMemberRepository } from '@/interfaces/repositories/IProjectMemberRepository';
import { IWorkspaceMemberRepository } from '@/interfaces/repositories/IWorkspaceMemberRepository';
import { ITeamMemberRepository } from '@/interfaces/repositories/ITeamMemberRepository';
import { IWorkspaceRepository } from '@/interfaces/repositories/IWorkspaceRepository';
import { ITeamRepository } from '@/interfaces/repositories/ITeamRepository';
import { CreateProjectDTO, UpdateProjectDTO, ProjectResponseDTO, ProjectMemberDTO, AddProjectMemberDTO, SearchProjectsDTO, PaginatedProjectsResponseDTO, ProjectStatus } from '@/interfaces/dtos/ProjectDTO';
import { WorkspaceMemberRole } from '@/models/WorkspaceMember';
import { TeamRole } from '@/interfaces/dtos/TeamDTO';
import { ProjectMemberRole } from '@/models/ProjectMember';
import { AppError } from '@/utils/AppError';
import { generateSlug } from '@/utils/slugUtils';
import { createPagination } from '@/utils/paginationUtils';

export class ProjectService implements IProjectService {
  constructor(
    private projectRepository: IProjectRepository,
    private projectMemberRepository: IProjectMemberRepository,
    private workspaceMemberRepository: IWorkspaceMemberRepository,
    private teamMemberRepository: ITeamMemberRepository,
    private workspaceRepository: IWorkspaceRepository,
    private teamRepository: ITeamRepository
  ) {}

  async createProject(workspaceId: string, userId: string, projectData: CreateProjectDTO): Promise<Proje