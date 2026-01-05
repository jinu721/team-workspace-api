import { RegisterDTO, LoginDTO, UpdateProfileDTO, ChangePasswordDTO, AuthResponseDTO, UserResponseDTO, TokenResponseDTO } from '@/interfaces/dtos/UserDTO';

export interface IAuthService {
  register(registerData: RegisterDTO): Promise<AuthResponseDTO>;
  login(loginData: LoginDTO): Promise<AuthResponseDTO>;
  refreshToken(refreshToken: string): Promise<TokenResponseDTO>;
  logout(refreshToken: string): Promise<void>;
  logoutAll(userId: string): Promise<void>;
  getProfile(userId: string): Promise<UserResponseDTO>;
  updateProfile(userId: string, updateData: UpdateProfileDTO): Promise<UserResponseDTO>;
  changePassword(userId: string, passwordData: ChangePasswordDTO): Promise<void>;
  verifyEmail(userId: string): Promise<void>;
}