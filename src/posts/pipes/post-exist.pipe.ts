import { ArgumentMetadata, Injectable, NotFoundException, PipeTransform } from "@nestjs/common";
import { PostsService } from "../posts.service";

// this is custom pipe to check if post exists by id
@Injectable()
export class PostExistPipe implements PipeTransform{

    constructor( private readonly postsService: PostsService ){}

    async transform(value: any, metadata: ArgumentMetadata) {
        try {
            await this.postsService.findPostById(Number(value));
        } catch (error) {
            // Re-throw with a clear 404 message while staying inside the request flow
            throw new NotFoundException(`Post with ID ${value} not found`);
        }
        return value;
    }
}