import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PostsModule } from './posts/posts.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PostEntity } from './posts/entities/post.entity';
import { AuthModule } from './auth/auth.module';
import { UserEntity } from './posts/entities/user.entity';

@Module({
  imports: [PostsModule, TypeOrmModule.forRoot({
    type: 'postgres',
    host: 'localhost',
    port: 5432,
    username: 'postgres',
    password: '12345',
    database: 'nest-js-project',
    entities: [PostEntity , UserEntity], // array of entities that u want to register
    synchronize: true,  // only for development, auto create database schema
  }), AuthModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
