import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

interface UserRecord {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
}

@Injectable()
export class AuthService {
  private readonly users: UserRecord[] = [
    {
      id: 1,
      name: 'Muhammad Dhiyaul Auliyah',
      email: '4ulmostt@gmail.com',
      passwordHash: bcrypt.hashSync('4uLmosttt_', 10),
    },
  ];

  private nextId = 2;

  constructor(private readonly jwtService: JwtService) {}

  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();
    const exists = this.users.find((user) => user.email === email);
    if (exists) {
      throw new ConflictException('Email sudah terdaftar');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user: UserRecord = {
      id: this.nextId++,
      name: dto.name.trim(),
      email,
      passwordHash,
    };
    this.users.push(user);

    return this.buildAuthResponse(user);
  }

  async login(dto: LoginDto) {
    const email = dto.email.trim().toLowerCase();
    const user = this.users.find((item) => item.email === email);
    if (!user) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Email atau password salah');
    }

    return this.buildAuthResponse(user);
  }

  private buildAuthResponse(user: UserRecord) {
    const payload = { sub: user.id, email: user.email, name: user.name };
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    };
  }
}
