import { Injectable, NotFoundException} from '@nestjs/common';
import { Post} from './interfaces/post.interface';
import { retry } from 'rxjs';
import { InjectRepository } from '@nestjs/typeorm';
import { PostEntity } from './entities/post.entity';
import { Repository } from 'typeorm';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';

@Injectable()
export class PostsService {

    // injecting PostEntity repository
    constructor(
        @InjectRepository(PostEntity)
        private postRepository: Repository<PostEntity>,
    ){}

    async findAll(): Promise<PostEntity[]>{
        return this.postRepository.find();
    }

    async findPostById( id : number ): Promise<PostEntity>{
        const singlePost = await this.postRepository.findOneBy({ id });
        if( !singlePost ){
            throw new NotFoundException(`Post with ID ${id} not found`);
        }
        return singlePost;
    }

    async createPost( createPostData: CreatePostDto): Promise<PostEntity>{
        const newPost = this.postRepository.create({
            title: createPostData.title,
            content: createPostData.content,
            author: createPostData.author,
        });
        return this.postRepository.save(newPost);
    }

    async updatePost( id: number , updatePostData: UpdatePostDto):
    Promise<PostEntity>{
        const postToUpdate = await this.findPostById(id);
        if( updatePostData.title ){
            postToUpdate.title = updatePostData.title;
        }
        if( updatePostData.content ){
            postToUpdate.content = updatePostData.content;
        }
        if( updatePostData.author ){
            postToUpdate.author = updatePostData.author;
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
