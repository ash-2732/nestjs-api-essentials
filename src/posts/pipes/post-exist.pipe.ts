import { ArgumentMetadata, Injectable, NotFoundException, PipeTransform } from "@nestjs/common";
import { PostsService } from "../posts.service";

// this is custom pipe to check if post exists by id
@Injectable()
export class PostExistPipe implements PipeTransform{

    constructor( private readonly postsService: PostsService ){}

    transform(value: any, metadata: ArgumentMetadata) {
        try {
            this.postsService.findPostById( Number(value) );

        } catch (error) {
            throw new NotFoundException(`Post with ID ${value} not found and it saying from custom pipe`);
        }
        return value;
    }
}