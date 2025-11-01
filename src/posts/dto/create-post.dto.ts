
import { IsNotEmpty, IsString, MaxLength, MinLength } from "class-validator";

export class CreatePostDto{

    @IsNotEmpty({message: 'Title should not be empty'})
    @IsString({message: 'Title must be a string'})
    @MinLength( 3 , { message: 'Title must be at least 3 characters long' } )
    @MaxLength( 50 , { message: 'Title must be at most 50 characters long' } )
    title: string;

    @IsNotEmpty({message: 'Content should not be empty'})
    @IsString({message: 'Content must be a string'})
    @MinLength( 5 , { message: 'Content must be at least 5 characters long' } )
    @MaxLength( 500 , { message: 'Content must be at most 500 characters long' } )
    content: string;

    @IsNotEmpty({message: 'Author should not be empty'})
    @IsString({message: 'Author must be a string'})
    @MinLength( 3 , { message: 'Author must be at least 3 characters long' } )
    @MaxLength( 30 , { message: 'Author must be at most 30 characters long' } )
    author: string;
}