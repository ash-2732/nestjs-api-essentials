import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Post, Put, Query } from '@nestjs/common';
import { PostsService } from './posts.service';
import type { Post as PostInterface } from './interfaces/post.interface';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { PostExistPipe } from './pipes/post-exist.pipe';



@Controller('posts')
export class PostsController {

    constructor( private readonly postsService: PostsService ) { }

    @Get()
    findAll(@Query('search') search?: string): PostInterface[]{
        const extractedPosts = this.postsService.findAll();
        if( search){
            return extractedPosts.filter( singlePost => 
                singlePost.title.toLowerCase().includes(search.toLowerCase())
            )
        }
        return extractedPosts;
    }
    
    @Get(':id')
    findPostById( @Param('id' , ParseIntPipe , PostExistPipe) id: number ): PostInterface{
        return this.postsService.findPostById( id );
    }

    @Post('create')
    @HttpCode(HttpStatus.CREATED)
    createPost(@Body() createPostData: CreatePostDto): PostInterface{
        return this.postsService.createPost( createPostData );
    }

    @Put('update/:id')
    updatePost(@Param('id' , ParseIntPipe , PostExistPipe) id: number , 
    @Body() updatePostData: UpdatePostDto ): PostInterface{
        return this.postsService.updatePost( id , updatePostData );
    }

    @Delete('delete/:id')
    @HttpCode(HttpStatus.OK)
    deletePost( @Param('id' , ParseIntPipe , PostExistPipe) id: number ): { message: string } {
        return this.postsService.deletePost( id );
    }

}
