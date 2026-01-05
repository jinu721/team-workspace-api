import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { IAuthService } from '@/interfaces/services/IAuthService';
import { IUserRepository } from '@/interfaces/repositories/IUserRepository';
import { IRefreshTokenRepository } from '@/interfaces/repositories/IRefreshTokenRepository';
import { RegisterDTO, LoginDTO, UpdateProfileDTO, ChangePasswordDTO, AuthResponseDTO, UserResponseDTO, TokenResponseDTO } from '@/interfaces/dtos/UserDTO';
import { AppError } from '@/utils/AppError';
import { generateTokens } from '@/utils/tokenUtils';

export class AuthService implements IAuthService {
  constructor(
    private userRepository: IUserRepository,
    private refreshTokenRepository: IRefreshTokenRepository
  ) {}

  async register(registerData: RegisterDTO): Promise<AuthResponseDTO> {
    const { firstName, lastName, email, password, confirmPassword } = registerData;

    if (password !== confirmPassword) {
      throw new AppError('Passwords do not match', 400);
    }

    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new AppError('User already exists with this email', 409);
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await this.userRepository.create({
      firstName,
      lastName,
      email: email.toLowerCase(),
      password: hashedPassword,
      confirmPassword
    });

    const { accessToken, refreshToken } = await generateTokens(user.id);
    await this.refreshTokenRepository.create({
      token: refreshToken,
      userId: user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    });

    const userResponse: UserResponseDTO = {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      avatar: user.avatar,
      bio: user.bio,
      title: user.title,
      department: user.department,
      timezone: user.timezone,
      isEmailVerified: user.isEmailVerified,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };

    return {
      user: userResponse,
      accessToken,
      refreshToken,
      expiresIn: '15m'
    };
  }

  async login(loginData: LoginDTO): Promise<AuthResponseDTO> {
    const { email, password } = loginData;

    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new AppError('Invalid credentials', 401);
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new AppError('Invalid credentials', 401);
    }

    await this.userRepository.updateLastLogin(user.id);

    const { accessToken, refreshToken } = await generateTokens(user.id);
    await this.refreshTokenRepository.create({
      token: refreshToken,
      userId: user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    });

    const userResponse: UserResponseDTO = {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      avatar: user.avatar,
      bio: user.bio,
      title: user.title,
      department: user.department,
      timezone: user.timezone,
      isEmailVerified: user.isEmailVerified,
      lastLoginAt: new Date(),
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };

    return {
      user: userResponse,
      accessToken,
      refreshToken,
      expiresIn: '15m'
    };
  }

  async refreshToken(refreshToken: string): Promise<TokenResponseDTO> {
    const tokenDoc = await this.refreshTokenRepository.findByToken(refreshToken);
    if (!tokenDoc) {
      throw new AppError('Invalid refresh token', 401);
    }

    if (tokenDoc.expiresAt < new Date()) {
      await this.refreshTokenRepository.deleteByToken(refreshToken);
      throw new AppError('Refresh token expired', 401);
    }

    const { accessToken, refreshToken: newRefreshToken } = await generateTokens(tokenDoc.userId.toString());

    await this.refreshTokenRepository.deleteByToken(refreshToken);
    await this.refreshTokenRepository.create({
      token: newRefreshToken,
      userId: tokenDoc.userId.toString(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    });

    return {
      accessToken,
      refreshToken: newRefreshToken,
      expiresIn: '15m'
    };
  }

  async logout(refreshToken: string): Promise<void> {
    await this.refreshTokenRepository.deleteByToken(refreshToken);
  }

  async logoutAll(userId: string): Promise<void> {
    await this.refreshTokenRepository.deleteByUserId(userId);
  }

  async getProfile(userId: string): Promise<UserResponseDTO> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    return {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      avatar: user.avatar,
      bio: user.bio,
      title: user.title,
      department: user.department,
      timezone: user.timezone,
      isEmailVerified: user.isEmailVerified,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
  }

  async updateProfile(userId: string, updateData: UpdateProfileDTO): Promise<UserResponseDTO> {
    const user = await this.userRepository.update(userId, updateData);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    return {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      avatar: user.avatar,
      bio: user.bio,
      title: user.title,
      department: user.department,
      timezone: user.timezone,
      isEmailVerified: user.isEmailVerified,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
  }

  async changePassword(userId: string, passwordData: ChangePasswordDTO): Promise<void> {
    const { currentPassword, newPassword, confirmNewPassword } = passwordData;

    if (newPassword !== confirmNewPassword) {
      throw new AppError('New passwords do not match', 400);
    }

    const user = await this.userRepository.findByEmail('');
    const userWithPassword = await this.userRepository.findById(userId);
    if (!userWithPassword) {
      throw new AppError('User not found', 404);
    }

    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, userWithPassword.password);
    if (!isCurrentPasswordValid) {
      throw new AppError('Current password is incorrect', 400);
    }

    const hashedNewPassword = await bcrypt.hash(newPassword, 12);
    await this.userRepository.updatePassword(userId, hashedNewPassword);
    await this.refreshTokenRepository.deleteByUserId(userId);
  }

  async verifyEmail(userId: string): Promise<void> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    await this.userRepository.verifyEmail(userId);
  }
}