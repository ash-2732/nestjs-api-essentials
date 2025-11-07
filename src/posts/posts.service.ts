import { ForbiddenException, Injectable, NotFoundException} from '@nestjs/common';
import { Post} from './interfaces/post.interface';
import { retry } from 'rxjs';
import { InjectRepository } from '@nestjs/typeorm';
import { PostEntity } from './entities/post.entity';
import { Repository } from 'typeorm';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { UserEntity, UserRole } from './entities/user.entity';

@Injectable()
export class PostsService {

    // injecting PostEntity repository
    constructor(
        @InjectRepository(PostEntity)
        private postRepository: Repository<PostEntity>,
    ){}

    async findAll(): Promise<PostEntity[]>{
        return this.postRepository.find({
            relations: ['author'],
        });
    }

    async findPostById( id : number ): Promise<PostEntity>{
        const singlePost = await this.postRepository.findOne({
            where: { id },
            relations: ['author'],
        });
        if( !singlePost ){
            throw new NotFoundException(`Post with ID ${id} not found`);
        }
        return singlePost;
    }

    async createPost( createPostData: CreatePostDto, author: UserEntity): Promise<PostEntity>{
        const newPost = this.postRepository.create({
            title: createPostData.title,
            content: createPostData.content,
            author: author,
        });
        return this.postRepository.save(newPost);
    }

    async updatePost( id: number , updatePostData: UpdatePostDto , user: UserEntity):
    Promise<PostEntity>{
        const postToUpdate = await this.findPostById(id);

        if( postToUpdate.author.id !== user.id && user.role !== UserRole.ADMIN ){
            throw new ForbiddenException('You are not allowed to update this post');
        }
        
        if( updatePostData.title ){
            postToUpdate.title = updatePostData.title;
        }
        if( updatePostData.content ){
            postToUpdate.content = updatePostData.content;
        }
        
        return this.postRepository.save(postToUpdate);
    }

    async deletePost( id: number ): Promise<{ message: string }>{
        const postToDelete = await this.findPostById(id);
        await this.postRepository.remove(postToDelete);
        return {
            message: `Post with ID ${id} has been deleted successfully`
        }
    }

}
