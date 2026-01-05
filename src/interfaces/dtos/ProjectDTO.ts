export enum ProjectStatus {
  PLANNING = 'planning',
  ACTIVE = 'active',
  ON_HOLD = 'on_hold',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

export enum ProjectPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent'
}

export interface CreateProjectDTO {
  name: string;
  description?: string;
  priority: ProjectPriority;
  startDate?: Date;
  endDate?: Date;
  teamId?: string;
  tags?: string[];
}

export interface UpdateProjectDTO {
  name?: string;
  description?: string;
  status?: ProjectStatus;
  priority?: ProjectPriority;
  startDate?: Date;
  endDate?: Date;
  teamId?: string;
  tags?: string[];
  progress?: number;
}

export interface ProjectResponseDTO {
  id: string;
  workspaceId: string;
  teamId?: string;
  name: string;
  slug: string;
  description?: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  progress: number;
  startDate?: Date;
  endDate?: Date;
  tags: string[];
  ownerId: string;
  memberCount: number;
  taskCount: number;
  completedTaskCount: number;
  isOverdue: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectMemberDTO {
  id: string;
  userId: string;
  projectId: string;
  role: string;
  joinedAt: Date;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    avatar?: string;
  };
}

export interface AddProjectMemberDTO {
  userId: string;
  role: string;
}

export interface SearchProjectsDTO {
  query?: string;
  status?: ProjectStatus;
  priority?: ProjectPriority;
  teamId?: string;
  tags?: string[];
  isOverdue?: boolean;
  page?: number;
  limit?: number;
  sortBy?: 'name' | 'createdAt' | 'updatedAt' | 'priority' | 'endDate';
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedProjectsResponseDTO {
  projects: ProjectResponseDTO[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalProjects: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}