import { IRefreshToken } from '@/models/RefreshToken';

export interface IRefreshTokenRepository {
  create(tokenData: { token: string; userId: string; expiresAt: Date }): Promise<IRefreshToken>;
  findByToken(token: string): Promise<IRefreshToken | null>;
  findByUserId(userId: string): Promise<IRefreshToken[]>;
  deleteByToken(token: string): Promise<void>;
  deleteByUserId(userId: string): Promise<void>;
  deleteExpired(): Promise<void>;
  isValid(token: string): Promise<boolean>;
}