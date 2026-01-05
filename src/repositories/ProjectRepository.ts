import { IProjectRepository } from '@/interfaces/repositories/IProjectRepository';
import { Project, IProject } from '@/models/Project';
import { CreateProjectDTO, UpdateProjectDTO, ProjectStatus, SearchProjectsDTO } from '@/interfaces/dtos/ProjectDTO';

export class ProjectRepository implements IProjectRepository {
  async create(projectData: CreateProjectDTO & { workspaceId: string; ownerId: string; slug: string }): Promise<IProject> {
    const project = new Project(projectData);
    return await project.save();
  }

  async findById(id: string): Promise<IProject | null> {
    return await Project.findById(id)
      .populate('workspaceId', 'name slug')
      .populate('teamId', 'name slug')
      .populate('ownerId', 'firstName lastName email');
  }

  async findBySlug(workspaceId: string, slug: string): Promise<IProject | null> {
    return await Project.findOne({ workspaceId, slug })
      .populate('workspaceId', 'name slug')
      .populate('teamId', 'name slug')
      .populate('ownerId', 'firstName lastName email');
  }

  async findByWorkspaceId(workspaceId: string, page = 1, limit = 10): Promise<{ projects: IProject[]; total: number }> {
    const skip = (page - 1) * limit;
    const [projects, total] = await Promise.all([
      Project.find({ workspaceId })
        .populate('workspaceId', 'name slug')
        .populate('teamId', 'name slug')
        .populate('ownerId', 'firstName lastName email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Project.countDocuments({ workspaceId })
    ]);
    return { projects, total };
  }

  async findByTeamId(teamId: string, page = 1, limit = 10): Promise<{ projects: IProject[]; total: number }> {
    const skip = (page - 1) * limit;
    const [projects, total] = await Promise.all([
      Project.find({ teamId })
        .populate('workspaceId', 'name slug')
        .populate('teamId', 'name slug')
        .populate('ownerId', 'firstName lastName email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Project.countDocuments({ teamId })
    ]);
    return { projects, total };
  }

  async findUserProjects(userId: string, workspaceId?: string, page = 1, limit = 10): Promise<{ projects: IProject[]; total: number }> {
    const skip = (page - 1) * limit;
    const matchQuery: any = {
      $or: [
        { ownerId: userId },
        { 'membership.userId': userId }
      ]
    };

    if (workspaceId) {
      matchQuery.workspaceId = workspaceId;
    }

    const [projects, total] = await Promise.all([
      Project.aggregate([
        {
          $lookup: {
            from: 'projectmembers',
            localField: '_id',
            foreignField: 'projectId',
            as: 'membership'
          }
        },
        { $match: matchQuery },
        {
          $lookup: {
            from: 'workspaces',
            localField: 'workspaceId',
            foreignField: '_id',
            as: 'workspace'
          }
        },
        {
          $lookup: {
            from: 'teams',
            localField: 'teamId',
            foreignField: '_id',
            as: 'team'
          }
        },
        {
          $lookup: {
            from: 'users',
            localField: 'ownerId',
            foreignField: '_id',
            as: 'owner'
          }
        },
        {
          $addFields: {
            workspace: { $arrayElemAt: ['$workspace', 0] },
            team: { $arrayElemAt: ['$team', 0] },
            owner: { $arrayElemAt: ['$owner', 0] }
          }
        },
        {
          $project: {
            'owner.password': 0,
            membership: 0
          }
        },
        { $sort: { createdAt: -1 } },
        { $skip: skip },
        { $limit: limit }
      ]),
      Project.aggregate([
        {
          $lookup: {
            from: 'projectmembers',
            localField: '_id',
            foreignField: 'projectId',
            as: 'membership'
          }
        },
        { $match: matchQuery },
        { $count: 'total' }
      ]).then(result => result[0]?.total || 0)
    ]);
    return { projects, total };
  }

  async update(id: string, updateData: UpdateProjectDTO): Promise<IProject | null> {
    return await Project.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    )
      .populate('workspaceId', 'name slug')
      .populate('teamId', 'name slug')
      .populate('ownerId', 'firstName lastName email');
  }

  async updateStatus(id: string, status: ProjectStatus): Promise<IProject | null> {
    return await Project.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    )
      .populate('workspaceId', 'name slug')
      .populate('teamId', 'name slug')
      .populate('ownerId', 'firstName lastName email');
  }

  async updateProgress(id: string, progress: number): Promise<IProject | null> {
    return await Project.findByIdAndUpdate(
      id,
      { progress },
      { new: true }
    )
      .populate('workspaceId', 'name slug')
      .populate('teamId', 'name slug')
      .populate('ownerId', 'firstName lastName email');
  }

  async updateCounts(id: string, counts: { memberCount?: number; taskCount?: number; completedTaskCount?: number }): Promise<void> {
    await Project.findByIdAndUpdate(id, { $set: counts });
  }

  async search(workspaceId: string, searchParams: SearchProjectsDTO): Promise<{ projects: IProject[]; total: number }> {
    const {
      query,
      status,
      priority,
      teamId,
      tags,
      isOverdue,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = searchParams;

    const skip = (page - 1) * limit;
    const searchQuery: any = { workspaceId };

    if (query) {
      searchQuery.$text = { $search: query };
    }
    if (status) {
      searchQuery.status = status;
    }
    if (priority) {
      searchQuery.priority = priority;
    }
    if (teamId) {
      searchQuery.teamId = teamId;
    }
    if (tags && tags.length > 0) {
      searchQuery.tags = { $in: tags };
    }
    if (typeof isOverdue === 'boolean' && isOverdue) {
      searchQuery.endDate = { $lt: new Date() };
      searchQuery.status = { $nin: [ProjectStatus.COMPLETED, ProjectStatus.CANCELLED] };
    }

    const sortOptions: any = {};
    sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const [projects, total] = await Promise.all([
      Project.find(searchQuery)
        .populate('workspaceId', 'name slug')
        .populate('teamId', 'name slug')
        .populate('ownerId', 'firstName lastName email')
        .sort(sortOptions)
        .skip(skip)
        .limit(limit),
      Project.countDocuments(searchQuery)
    ]);
    return { projects, total };
  }

  async findOverdueProjects(workspaceId?: string): Promise<IProject[]> {
    const query: any = {
      endDate: { $lt: new Date() },
      status: { $nin: [ProjectStatus.COMPLETED, ProjectStatus.CANCELLED] }
    };

    if (workspaceId) {
      query.workspaceId = workspaceId;
    }

    return await Project.find(query)
      .populate('workspaceId', 'name slug')
      .populate('teamId', 'name slug')
      .populate('ownerId', 'firstName lastName email')
      .sort({ endDate: 1 });
  }

  async delete(id: string): Promise<void> {
    await Project.findByIdAndDelete(id);
  }

  async exists(id: string): Promise<boolean> {
    const project = await Project.findById(id).select('_id');
    return !!project;
  }

  async slugExists(workspaceId: string, slug: string, excludeId?: string): Promise<boolean> {
    const query: any = { workspaceId, slug };
    if (excludeId) {
      query._id = { $ne: excludeId };
    }
    const project = await Project.findOne(query).select('_id');
    return !!project;
  }
}