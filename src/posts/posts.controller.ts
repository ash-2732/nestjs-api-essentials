import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Post, Put, Query, UseGuards } from '@nestjs/common';
import { PostsService } from './posts.service';
import type { Post as PostInterface } from './interfaces/post.interface';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { PostExistPipe } from './pipes/post-exist.pipe';
import { PostEntity } from './entities/post.entity';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { CurrentUser } from 'src/auth/decorators/current-user.decorators';
import { Roles } from 'src/auth/decorators/roles.decorators';
import { UserRole } from './entities/user.entity';
import { RolesGuard } from 'src/auth/guards/roles.guard';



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

    @UseGuards(JwtAuthGuard)
    @Post('create')
    @HttpCode(HttpStatus.CREATED)
    async createPost(@Body() createPostData: CreatePostDto , @CurrentUser() user: any ): Promise<PostEntity>{
        return this.postsService.createPost( createPostData , user );
    }

    @UseGuards(JwtAuthGuard)
    @Put('update/:id')
    async updatePost(@Param('id' , ParseIntPipe , PostExistPipe) id: number , 
    @Body() updatePostData: UpdatePostDto , @CurrentUser() user: any ): Promise<PostEntity>{
        return this.postsService.updatePost( id , updatePostData , user);
    }

    @Roles(UserRole.ADMIN)
    @UseGuards(JwtAuthGuard , RolesGuard)
    @Delete('delete/:id')
    @HttpCode(HttpStatus.OK)
    async deletePost( @Param('id' , ParseIntPipe , PostExistPipe) id: number ): Promise<{ message: string }> {
        return this.postsService.deletePost( id );
    }

}
