export enum TeamRole {
  LEAD = 'lead',
  MEMBER = 'member',
  CONTRIBUTOR = 'contributor'
}

export enum TeamStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  ARCHIVED = 'archived'
}

export interface CreateTeamDTO {
  name: string;
  description?: string;
  color?: string;
  isPrivate: boolean;
}

export interface UpdateTeamDTO {
  name?: string;
  description?: string;
  color?: string;
  isPrivate?: boolean;
  status?: TeamStatus;
}

export interface TeamResponseDTO {
  id: string;
  workspaceId: string;
  name: string;
  slug: string;
  description?: string;
  color?: string;
  isPrivate: boolean;
  status: TeamStatus;
  leadId: string;
  memberCount: number;
  projectCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TeamMemberDTO {
  id: string;
  userId: string;
  teamId: string;
  role: TeamRole;
  joinedAt: Date;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    avatar?: string;
  };
}

export interface AddTeamMemberDTO {
  userId: string;
  role: TeamRole;
}

export interface UpdateTeamMemberDTO {
  role?: TeamRole;
}

export interface SearchTeamsDTO {
  query?: string;
  status?: TeamStatus;
  isPrivate?: boolean;
  page?: number;
  limit?: number;
  sortBy?: 'name' | 'createdAt' | 'updatedAt' | 'memberCount';
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedTeamsResponseDTO {
  teams: TeamResponseDTO[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalTeams: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}