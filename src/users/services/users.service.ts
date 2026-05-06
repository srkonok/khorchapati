import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';

export interface CreateUserInput {
  mobile?: string | null;
  email?: string | null;
  name?: string | null;
  password_hash?: string | null;
  mobile_verified?: boolean;
  email_verified?: boolean;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async findById(id: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { id } });
  }

  async findByMobile(mobile: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { mobile } });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email } });
  }

  /** Find by mobile or email — used when verifying OTP for either flow. */
  async findByIdentifier(identifier: string): Promise<User | null> {
    const isMobile = /^01[3-9]\d{8}$/.test(identifier);
    return isMobile
      ? this.findByMobile(identifier)
      : this.findByEmail(identifier);
  }

  async create(input: CreateUserInput): Promise<User> {
    const user = this.usersRepository.create({
      mobile: input.mobile ?? null,
      email: input.email ?? null,
      name: input.name ?? null,
      password_hash: input.password_hash ?? null,
      mobile_verified: input.mobile_verified ?? false,
      email_verified: input.email_verified ?? false,
    });
    return this.usersRepository.save(user);
  }

  async update(id: string, data: Partial<User>): Promise<User | null> {
    await this.usersRepository.update(id, data);
    return this.findById(id);
  }
}
