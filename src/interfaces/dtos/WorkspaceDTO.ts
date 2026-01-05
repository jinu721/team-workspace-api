export enum WorkspaceStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  ARCHIVED = 'archived'
}

export enum WorkspaceVisibility {
  PRIVATE = 'private',
  INTERNAL = 'internal',
  PUBLIC = 'public'
}

export interface CreateWorkspaceDTO {
  name: string;
  description?: string;
  visibility: WorkspaceVisibility;
  logo?: string;
  color?: string;
}

export interface UpdateWorkspaceDTO {
  name?: string;
  description?: string;
  visibility?: WorkspaceVisibility;
  logo?: string;
  color?: string;
}

export interface WorkspaceResponseDTO {
  id: string;
  name: string;
  slug: string;
  description?: string;
  visibility: WorkspaceVisibility;
  status: WorkspaceStatus;
  logo?: string;
  color?: string;
  ownerId: string;
  memberCount: number;
  teamCount: number;
  projectCount: number;
  settings: {
    allowGuestAccess: boolean;
    requireApproval: boolean;
    defaultTeamRole: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface WorkspaceStatsDTO {
  totalMembers: number;
  totalTeams: number;
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  recentActivity: {
    newMembers: number;
    newProjects: number;
    completedTasks: number;
  };
}