import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import { User } from './schemas/user.schema';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name)
    private userModel: Model<User>,
    private jwtService: JwtService,
  ) {}

  async register(data: any) {
    const existingUser = await this.userModel.findOne({
      email: data.email,
    });

    if (existingUser) {
      throw new BadRequestException('Email already exists');
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const user = new this.userModel({
      name: data.name,
      email: data.email,
      password: hashedPassword,
    });

    await user.save();

    return {
      message: 'Register success',
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
      },
    };
  }

  async login(data: any) {
    const user = await this.userModel.findOne({ email: data.email });

    if (!user) {
      throw new BadRequestException('Invalid email or password');
    }

    const isMatch = await bcrypt.compare(data.password, user.password);

    if (!isMatch) {
      throw new BadRequestException('Invalid email or password');
    }

    const payload = {
      sub: user._id,
      email: user.email,
    };

    const accessToken = this.jwtService.sign(payload);

    return {
      message: 'Login success',
      accessToken,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
      },
    };
  }
}
