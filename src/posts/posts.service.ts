import { ForbiddenException, Inject, Injectable, NotFoundException} from '@nestjs/common';
import { Post} from './interfaces/post.interface';
import { retry } from 'rxjs';
import { InjectRepository } from '@nestjs/typeorm';
import { PostEntity } from './entities/post.entity';
import { Repository } from 'typeorm';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { UserEntity, UserRole } from './entities/user.entity';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { FindPostQueryDto } from './dto/find-post-query.dto';
import { PaginatedResponseInterface } from 'src/common/interfaces/paginated-response.interface';

@Injectable()
export class PostsService {

    private postListCacheKey : Set<string> = new Set();

    // injecting PostEntity repository
    constructor(
        @InjectRepository(PostEntity)
        private postRepository: Repository<PostEntity>,
        @Inject(CACHE_MANAGER) private cacheManager : Cache
    ){}

    private generatePostsListCacheKey( query: FindPostQueryDto ): string {
        const { page = 1 , limit = 10 , title } = query;
        return `posts_page_${page}_limit_${limit}_title_${title || 'all'}`;
    }

    async findAll( query : FindPostQueryDto ): Promise<PaginatedResponseInterface<PostEntity>>{
        const cacheKey = this.generatePostsListCacheKey(query);

        this.postListCacheKey.add( cacheKey );

        const cachedData = await this.cacheManager.get<PaginatedResponseInterface<PostEntity>>( cacheKey );
        if( cachedData ){
            console.log(`Returning -------> cached data for key: ${cacheKey}`);
            return cachedData;
        }
        console.log(`Cache miss -------> querying database for key: ${cacheKey}`);

        const { page = 1 , limit = 10 , title } = query;

        const skip = ( page - 1 ) * limit;

        const queryBuilder = this.postRepository.createQueryBuilder('post').leftJoinAndSelect('post.author', 'author')
        .orderBy('post.createdAt', 'DESC')
        .skip( skip )
        .take( limit );

        if( title ){
            queryBuilder.andWhere('post.title LIKE :title', { title: `%${title}%` });
        }

        const [ items , totalItems ] = await queryBuilder.getManyAndCount();

        const totalPages = Math.ceil( totalItems / limit );

        const response = {
            items,
            meta : {
                currentPage: page,
                itemsPerPage: limit,
                totalItems,
                totalPages,
                hasPreviousPage: page > 1,
                hasNextPage: page < totalPages,
            }

        }

    // rely on global CacheModule TTL (configured in AppModule)
    await this.cacheManager.set(cacheKey, response);
    console.log(`Cache set -------> key: ${cacheKey}`);
        return response;
         
    }

    async findPostById( id : number ): Promise<PostEntity>{

        const cacheKey = `post_id_${id}`;

        const cachedPost = await this.cacheManager.get<PostEntity>( cacheKey );
        if( cachedPost ){
            console.log(`Returning -------> cached post for key: ${cacheKey}`);
            return cachedPost;
        }
        console.log(`Cache miss -------> querying database for key: ${cacheKey}`);
        const singlePost = await this.postRepository.findOne({
            where: { id },
            relations: ['author'],
        });
        if( !singlePost ){
            throw new NotFoundException(`Post with ID ${id} not found`);
        }

        // store the post in cache
        await this.cacheManager.set( cacheKey , singlePost );
        console.log(`Cache set -------> key: ${cacheKey}`);
        return singlePost;
    }

    async createPost( createPostData: CreatePostDto, author: UserEntity): Promise<PostEntity>{
        const newPost = this.postRepository.create({
            title: createPostData.title,
            content: createPostData.content,
            author: author,
        });

        // invalided all posts list cache
        await this.invalidateAllExistingCache();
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
        
        const updatedPost = await this.postRepository.save(postToUpdate);

        // incalidate cache for this post
        await this.cacheManager.del( `post_id_${id}` );
        await this.invalidateAllExistingCache();
        return updatedPost;
    }

    async deletePost( id: number ): Promise<{ message: string }>{
        const postToDelete = await this.findPostById(id);
        await this.postRepository.remove(postToDelete);

        await this.cacheManager.del( `post_id_${id}` );
        await this.invalidateAllExistingCache();
        return {
            message: `Post with ID ${id} has been deleted successfully`
        }
    }

    private async invalidateAllExistingCache(): Promise<void>{
        console.log(`Invalidating ${ this.postListCacheKey.size } cache entries`);

        for( const key of this.postListCacheKey ){
            await this.cacheManager.del( key );
        }

        this.postListCacheKey.clear();
    }

}
