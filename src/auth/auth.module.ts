import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from 'src/posts/entities/user.entity';

@Module({
  
  imports: [
      // this will register PostEntity with TypeOrm module available in this module
      TypeOrmModule.forFeature([UserEntity])
    ],
  controllers: [AuthController],
  providers: [AuthService]
})
export class AuthModule {}
