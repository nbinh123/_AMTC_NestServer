import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';

import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtGuard } from './jwt.guard';

import { User, UserSchema } from './schemas/user.schema';

@Module({
  imports: [
    // 👇 KHAI BÁO USER MODEL TẠI ĐÂY (BẮT BUỘC)
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
    ]),

    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '1h' },
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    JwtGuard,
  ],
  exports: [
    JwtModule,
    JwtGuard,
  ],
})
export class AuthModule {}
