import { IRefreshTokenRepository } from '@/interfaces/repositories/IRefreshTokenRepository';
import { RefreshToken, IRefreshToken } from '@/models/RefreshToken';

export class RefreshTokenRepository implements IRefreshTokenRepository {
  async create(tokenData: { token: string; userId: string; expiresAt: Date }): Promise<IRefreshToken> {
    const refreshToken = new RefreshToken(tokenData);
    return await refreshToken.save();
  }

  async findByToken(token: string): Promise<IRefreshToken | null> {
    return await RefreshToken.findOne({ token }).populate('userId', 'firstName lastName email');
  }

  async findByUserId(userId: string): Promise<IRefreshToken[]> {
    return await RefreshToken.find({ userId }).populate('userId', 'firstName lastName email');
  }

  async deleteByToken(token: string): Promise<void> {
    await RefreshToken.findOneAndDelete({ token });
  }

  async deleteByUserId(userId: string): Promise<void> {
    await RefreshToken.deleteMany({ userId });
  }

  async deleteExpired(): Promise<void> {
    await RefreshToken.deleteMany({ expiresAt: { $lt: new Date() } });
  }

  async isValid(token: string): Promise<boolean> {
    const refreshToken = await RefreshToken.findOne({
      token,
      expiresAt: { $gt: new Date() }
    }).select('_id');
    return !!refreshToken;
  }
}