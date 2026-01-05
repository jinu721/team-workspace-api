import { IUserRepository } from '@/interfaces/repositories/IUserRepository';
import { User, IUser } from '@/models/User';
import { RegisterDTO, UpdateProfileDTO } from '@/interfaces/dtos/UserDTO';

export class UserRepository implements IUserRepository {
  async create(userData: RegisterDTO): Promise<IUser> {
    const user = new User(userData);
    return await user.save();
  }

  async findById(id: string): Promise<IUser | null> {
    return await User.findById(id).select('-password');
  }

  async findByEmail(email: string): Promise<IUser | null> {
    return await User.findOne({ email: email.toLowerCase() });
  }

  async update(id: string, updateData: UpdateProfileDTO): Promise<IUser | null> {
    return await User.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-password');
  }

  async updatePassword(id: string, hashedPassword: string): Promise<void> {
    await User.findByIdAndUpdate(id, { password: hashedPassword });
  }

  async verifyEmail(id: string): Promise<void> {
    await User.findByIdAndUpdate(id, { 
      isEmailVerified: true,
      emailVerifiedAt: new Date()
    });
  }

  async updateLastLogin(id: string): Promise<void> {
    await User.findByIdAndUpdate(id, { lastLoginAt: new Date() });
  }

  async delete(id: string): Promise<void> {
    await User.findByIdAndDelete(id);
  }

  async exists(id: string): Promise<boolean> {
    const user = await User.findById(id).select('_id');
    return !!user;
  }
}