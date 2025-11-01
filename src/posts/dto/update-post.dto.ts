
import { IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from "class-validator";

// there is no mandatory that user will update all fields
export class UpdatePostDto{

    @IsOptional()  // to make field optional
    @IsNotEmpty({message: 'Title should not be empty'})
    @IsString({message: 'Title must be a string'})
    @MinLength( 3 , { message: 'Title must be at least 3 characters long' } )
    @MaxLength( 50 , { message: 'Title must be at most 50 characters long' } )
    title?: string;

    @IsOptional()  // to make field optional
    @IsNotEmpty({message: 'Content should not be empty'})
    @IsString({message: 'Content must be a string'})
    @MinLength( 50 , { message: 'Content must be at least 50 characters long' } )
    content?: string;

    @IsOptional()  // to make field optional
    @IsNotEmpty({message: 'Author should not be empty'})
    @IsString({message: 'Author must be a string'})
    @MinLength( 3 , { message: 'Author must be at least 3 characters long' } )
    @MaxLength( 30 , { message: 'Author must be at most 30 characters long' } )
    author?: string;
}