import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PostsModule } from './posts/posts.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PostEntity } from './posts/entities/post.entity';
import { AuthModule } from './auth/auth.module';
import { UserEntity } from './posts/entities/user.entity';
import { ThrottlerModule } from '@nestjs/throttler';
import { CacheModule } from '@nestjs/cache-manager';

@Module({
  imports: [
    PostsModule, 

    ThrottlerModule.forRoot([
      {
        ttl: 6000,
        limit:5,
      }
    ]),

    CacheModule.register({
      isGlobal: true,
      ttl: 30000,
      max: 100,
    }),

    TypeOrmModule.forRoot({
    type: 'postgres',
    host: 'localhost',
    port: 5432,
    username: 'postgres',
    password: '12345',
    database: 'nest-js-project',
    entities: [PostEntity , UserEntity], // array of entities that u want to register
    synchronize: true,  // only for development, auto create database schema
  }), 
  AuthModule],

  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
