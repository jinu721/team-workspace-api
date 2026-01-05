import { ITeamRepository } from '@/interfaces/repositories/ITeamRepository';
import { Team, ITeam } from '@/models/Team';
import { CreateTeamDTO, UpdateTeamDTO, TeamStatus, SearchTeamsDTO } from '@/interfaces/dtos/TeamDTO';

export class TeamRepository implements ITeamRepository {
  async create(teamData: CreateTeamDTO & { workspaceId: string; leadId: string; slug: string }): Promise<ITeam> {
    const team = new Team(teamData);
    return await team.save();
  }

  async findById(id: string): Promise<ITeam | null> {
    return await Team.findById(id)
      .populate('workspaceId', 'name slug')
      .populate('leadId', 'firstName lastName email');
  }

  async findBySlug(workspaceId: string, slug: string): Promise<ITeam | null> {
    return await Team.findOne({ workspaceId, slug })
      .populate('workspaceId', 'name slug')
      .populate('leadId', 'firstName lastName email');
  }

  async findByWorkspaceId(workspaceId: string, page = 1, limit = 10): Promise<{ teams: ITeam[]; total: number }> {
    const skip = (page - 1) * limit;
    const [teams, total] = await Promise.all([
      Team.find({ workspaceId })
        .populate('workspaceId', 'name slug')
        .populate('leadId', 'firstName lastName email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Team.countDocuments({ workspaceId })
    ]);
    return { teams, total };
  }

  async findUserTeams(userId: string, workspaceId?: string, page = 1, limit = 10): Promise<{ teams: ITeam[]; total: number }> {
    const skip = (page - 1) * limit;
    const matchQuery: any = {
      $or: [
        { leadId: userId },
        { 'membership.userId': userId }
      ]
    };

    if (workspaceId) {
      matchQuery.workspaceId = workspaceId;
    }

    const [teams, total] = await Promise.all([
      Team.aggregate([
        {
          $lookup: {
            from: 'teammembers',
            localField: '_id',
            foreignField: 'teamId',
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
            from: 'users',
            localField: 'leadId',
            foreignField: '_id',
            as: 'lead'
          }
        },
        {
          $addFields: {
            workspace: { $arrayElemAt: ['$workspace', 0] },
            lead: { $arrayElemAt: ['$lead', 0] }
          }
        },
        {
          $project: {
            'lead.password': 0,
            membership: 0
          }
        },
        { $sort: { createdAt: -1 } },
        { $skip: skip },
        { $limit: limit }
      ]),
      Team.aggregate([
        {
          $lookup: {
            from: 'teammembers',
            localField: '_id',
            foreignField: 'teamId',
            as: 'membership'
          }
        },
        { $match: matchQuery },
        { $count: 'total' }
      ]).then(result => result[0]?.total || 0)
    ]);
    return { teams, total };
  }

  async update(id: string, updateData: UpdateTeamDTO): Promise<ITeam | null> {
    return await Team.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    )
      .populate('workspaceId', 'name slug')
      .populate('leadId', 'firstName lastName email');
  }

  async updateStatus(id: string, status: TeamStatus): Promise<ITeam | null> {
    return await Team.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    )
      .populate('workspaceId', 'name slug')
      .populate('leadId', 'firstName lastName email');
  }

  async updateCounts(id: string, counts: { memberCount?: number; projectCount?: number }): Promise<void> {
    await Team.findByIdAndUpdate(id, { $set: counts });
  }

  async search(workspaceId: string, searchParams: SearchTeamsDTO): Promise<{ teams: ITeam[]; total: number }> {
    const {
      query,
      status,
      isPrivate,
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
    if (typeof isPrivate === 'boolean') {
      searchQuery.isPrivate = isPrivate;
    }

    const sortOptions: any = {};
    sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const [teams, total] = await Promise.all([
      Team.find(searchQuery)
        .populate('workspaceId', 'name slug')
        .populate('leadId', 'firstName lastName email')
        .sort(sortOptions)
        .skip(skip)
        .limit(limit),
      Team.countDocuments(searchQuery)
    ]);
    return { teams, total };
  }

  async delete(id: string): Promise<void> {
    await Team.findByIdAndDelete(id);
  }

  async exists(id: string): Promise<boolean> {
    const team = await Team.findById(id).select('_id');
    return !!team;
  }

  async slugExists(workspaceId: string, slug: string, excludeId?: string): Promise<boolean> {
    const query: any = { workspaceId, slug };
    if (excludeId) {
      query._id = { $ne: excludeId };
    }
    const team = await Team.findOne(query).select('_id');
    return !!team;
  }
}