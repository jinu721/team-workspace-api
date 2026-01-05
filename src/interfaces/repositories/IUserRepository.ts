import { IUser } from '@/models/User';
import { RegisterDTO, UpdateProfileDTO } from '@/interfaces/dtos/UserDTO';

export interface IUserRepository {
  create(userData: RegisterDTO): Promise<IUser>;
  findById(id: string): Promise<IUser | null>;
  findByEmail(email: string): Promise<IUser | null>;
  update(id: string, updateData: UpdateProfileDTO): Promise<IUser | null>;
  updatePassword(id: string, hashedPassword: string): Promise<void>;
  verifyEmail(id: string): Promise<void>;
  updateLastLogin(id: string): Promise<void>;
  delete(id: string): Promise<void>;
  exists(id: string): Promise<boolean>;
}