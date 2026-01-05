import { IWorkspaceRepository } from '@/interfaces/repositories/IWorkspaceRepository';
import { Workspace, IWorkspace } from '@/models/Workspace';
import { CreateWorkspaceDTO, UpdateWorkspaceDTO, WorkspaceStatus, WorkspaceVisibility } from '@/interfaces/dtos/WorkspaceDTO';

export class WorkspaceRepository implements IWorkspaceRepository {
  async create(workspaceData: CreateWorkspaceDTO & { ownerId: string; slug: string }): Promise<IWorkspace> {
    const workspace = new Workspace(workspaceData);
    return await workspace.save();
  }

  async findById(id: string): Promise<IWorkspace | null> {
    return await Workspace.findById(id).populate('ownerId', 'firstName lastName email');
  }

  async findBySlug(slug: string): Promise<IWorkspace | null> {
    return await Workspace.findOne({ slug }).populate('ownerId', 'firstName lastName email');
  }

  async findByOwnerId(ownerId: string, page = 1, limit = 10): Promise<{ workspaces: IWorkspace[]; total: number }> {
    const skip = (page - 1) * limit;
    const [workspaces, total] = await Promise.all([
      Workspace.find({ ownerId })
        .populate('ownerId', 'firstName lastName email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Workspace.countDocuments({ ownerId })
    ]);
    return { workspaces, total };
  }

  async findUserWorkspaces(userId: string, page = 1, limit = 10): Promise<{ workspaces: IWorkspace[]; total: number }> {
    const skip = (page - 1) * limit;
    const [workspaces, total] = await Promise.all([
      Workspace.aggregate([
        {
          $lookup: {
            from: 'workspacemembers',
            localField: '_id',
            foreignField: 'workspaceId',
            as: 'membership'
          }
        },
        {
          $match: {
            $or: [
              { ownerId: userId },
              { 'membership.userId': userId, 'membership.status': 'active' }
            ]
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
      Workspace.aggregate([
        {
          $lookup: {
            from: 'workspacemembers',
            localField: '_id',
            foreignField: 'workspaceId',
            as: 'membership'
          }
        },
        {
          $match: {
            $or: [
              { ownerId: userId },
              { 'membership.userId': userId, 'membership.status': 'active' }
            ]
          }
        },
        { $count: 'total' }
      ]).then(result => result[0]?.total || 0)
    ]);
    return { workspaces, total };
  }

  async update(id: string, updateData: UpdateWorkspaceDTO): Promise<IWorkspace | null> {
    return await Workspace.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).populate('ownerId', 'firstName lastName email');
  }

  async updateStatus(id: string, status: WorkspaceStatus): Promise<IWorkspace | null> {
    return await Workspace.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    ).populate('ownerId', 'firstName lastName email');
  }

  async updateCounts(id: string, counts: { memberCount?: number; teamCount?: number; projectCount?: number }): Promise<void> {
    await Workspace.findByIdAndUpdate(id, { $set: counts });
  }

  async search(
    query: string,
    filters?: { visibility?: WorkspaceVisibility; status?: WorkspaceStatus },
    page = 1,
    limit = 10
  ): Promise<{ workspaces: IWorkspace[]; total: number }> {
    const skip = (page - 1) * limit;
    const searchQuery: any = {
      $text: { $search: query }
    };

    if (filters?.visibility) {
      searchQuery.visibility = filters.visibility;
    }
    if (filters?.status) {
      searchQuery.status = filters.status;
    }

    const [workspaces, total] = await Promise.all([
      Workspace.find(searchQuery)
        .populate('ownerId', 'firstName lastName email')
        .sort({ score: { $meta: 'textScore' } })
        .skip(skip)
        .limit(limit),
      Workspace.countDocuments(searchQuery)
    ]);
    return { workspaces, total };
  }

  async delete(id: string): Promise<void> {
    await Workspace.findByIdAndDelete(id);
  }

  async exists(id: string): Promise<boolean> {
    const workspace = await Workspace.findById(id).select('_id');
    return !!workspace;
  }

  async slugExists(slug: string, excludeId?: string): Promise<boolean> {
    const query: any = { slug };
    if (excludeId) {
      query._id = { $ne: excludeId };
    }
    const workspace = await Workspace.findOne(query).select('_id');
    return !!workspace;
  }
}