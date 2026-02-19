import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async signup(signupDto: SignupDto) {
    const existingUser = await this.usersService.findByEmail(signupDto.email);
    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    const hashedPassword = await bcrypt.hash(signupDto.password, 10);
    const user = await this.usersService.create({
      ...signupDto,
      password: hashedPassword,
    });

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _, ...result } = user;
    const token = this.generateToken(user.id, user.email);

    return {
      user: result,
      accessToken: token,
    };
  }

  async login(loginDto: LoginDto) {
    const user = await this.usersService.findByEmail(loginDto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _, ...result } = user;
    const token = this.generateToken(user.id, user.email);

    return {
      user: result,
      accessToken: token,
    };
  }

  async forgotPassword(forgotPasswordDto: ForgotPasswordDto) {
    const user = await this.usersService.findByEmail(forgotPasswordDto.email);
    if (!user) {
      return {
        message: 'If the email exists, a reset link has been sent',
      };
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = await bcrypt.hash(resetToken, 10);
    const expiry = new Date();
    expiry.setHours(expiry.getHours() + 1);

    await this.usersService.updateResetToken(user.id, hashedToken, expiry);

    console.log(
      'Reset link:',
      `http://localhost:3000/reset-password?token=${resetToken}&email=${user.email}`,
    );

    return {
      link: `http://localhost:3000/reset-password?token=${resetToken}&email=${user.email}`,
      message: 'If the email exists, a reset link has been sent',
    };
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto) {
    const { token, newPassword } = resetPasswordDto;

    const users = await this.usersService.findAll();
    let validUser = null;

    for (const user of users) {
      if (
        user.resetPasswordToken &&
        user.resetPasswordExpires &&
        user.resetPasswordExpires > new Date()
      ) {
        const isTokenValid = await bcrypt.compare(
          token,
          user.resetPasswordToken,
        );
        if (isTokenValid) {
          validUser = user;
          break;
        }
      }
    }

    if (!validUser) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const isOldPassword = await bcrypt.compare(newPassword, validUser.password);

    if (isOldPassword) {
      throw new BadRequestException(
        'New password cannot be the same as the old password',
      );
    }

    await this.usersService.updatePassword(validUser.id, hashedPassword);
    await this.usersService.updateResetToken(validUser.id, null, null);

    return {
      message: 'Password successfully reset',
    };
  }

  async validateUser(userId: string) {
    return await this.usersService.findOne(userId);
  }

  private generateToken(userId: string, email: string): string {
    const payload = { sub: userId, email };
    return this.jwtService.sign(payload);
  }
}
