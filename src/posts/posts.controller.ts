import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Post, Put, Query } from '@nestjs/common';
import { PostsService } from './posts.service';
import type { Post as PostInterface } from './interfaces/post.interface';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { PostExistPipe } from './pipes/post-exist.pipe';
import { PostEntity } from './entities/post.entity';



@Controller('posts')
export class PostsController {

    constructor( private readonly postsService: PostsService ) { }

    @Get()
    findAll(): Promise<PostEntity[]>{
        return this.postsService.findAll();
    }
    
    @Get(':id')
    async indPostById( @Param('id' , ParseIntPipe , PostExistPipe) id: number ): Promise<PostEntity>{
        return this.postsService.findPostById( id );
    }

    @Post('create')
    @HttpCode(HttpStatus.CREATED)
    async createPost(@Body() createPostData: CreatePostDto): Promise<PostEntity>{
        return this.postsService.createPost( createPostData );
    }

    @Put('update/:id')
    async updatePost(@Param('id' , ParseIntPipe , PostExistPipe) id: number , 
    @Body() updatePostData: UpdatePostDto ): Promise<PostEntity>{
        return this.postsService.updatePost( id , updatePostData );
    }

    @Delete('delete/:id')
    @HttpCode(HttpStatus.OK)
    async deletePost( @Param('id' , ParseIntPipe , PostExistPipe) id: number ): Promise<{ message: string }> {
        return this.postsService.deletePost( id );
    }

}
