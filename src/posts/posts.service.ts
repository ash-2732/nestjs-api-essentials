import { Injectable, NotFoundException} from '@nestjs/common';
import { Post} from './interfaces/post.interface';
import { retry } from 'rxjs';

@Injectable()
export class PostsService {

    private posts : Post[] = [
        {
            id: 1,
            title: 'First Post',
            content: 'This is the content of the first post.',
            author: 'Author 1',
            createdAt: new Date(),
        }
    ]

    findAll(): Post[]{
        return this.posts;
    }

    findPostById( id : number ): Post{
        const singlePost = this.posts.find( post => post.id === id );
        if( !singlePost ){
            throw new NotFoundException(`Post with ID ${id} not found`);
        }
        return singlePost;
    }

    createPost( createPostData: Omit<Post , 'id' | 'createdAt' >): Post{
        const newPost : Post = {
            id: this.getNextId(),
            ...createPostData,
            createdAt: new Date(),
        }
        this.posts.push( newPost );
        return newPost;
    }

    updatePost( id: number , updatePostData: Partial<Omit<Post , 'id' | 'createdAt'>>):
    Post{
        const postIndex = this.posts.findIndex( post => post.id === id );
        if( postIndex === - 1 ){
            throw new NotFoundException(`Post with ID ${id} not found`);
        }
        const updatePost = {
            ...this.posts[ postIndex ],
            ...updatePostData,
            updatedAt: new Date(),
        }
        this.posts[ postIndex ] = updatePost;
        return updatePost;
    }

    deletePost( id: number ): { message: string }{
        const deletePostIndex = this.posts.findIndex( post => post.id === id );
        if( deletePostIndex === -1 ){
            throw new NotFoundException(`Post with ID ${id} not found`);
        }
        this.posts.splice( deletePostIndex , 1 );
        return {
            message: `Post with ID ${id} has been deleted successfully`
        }
    }

    private getNextId(): number{
        return this.posts.length > 0 
            ? Math.max( ...this.posts.map( post => post.id ) ) + 1
            : 1;
    }
}
