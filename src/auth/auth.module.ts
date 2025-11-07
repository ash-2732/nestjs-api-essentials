import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from 'src/posts/entities/user.entity';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from './strategies/jwt.strategy';
import { RolesGuard } from './guards/roles.guard';


@Module({
  
  imports: [
      // this will register PostEntity with TypeOrm module available in this module
      TypeOrmModule.forFeature([UserEntity]),
      PassportModule,
      // configure JwtModule if needed
      JwtModule.register({}),

    ],
  controllers: [AuthController],
  providers: [AuthService , JwtStrategy , RolesGuard ],
  exports: [AuthService , RolesGuard],
})
export class AuthModule {}
