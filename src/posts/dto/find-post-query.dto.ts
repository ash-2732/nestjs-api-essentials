import { IsOptional, IsString, MaxLength } from "class-validator";
import { paginationQueryDto } from "src/common/dto/pagination-query.dto";


export class FindPostQueryDto extends paginationQueryDto{

    @IsOptional()
    @IsString({ message: "Title must be a string" })
    @MaxLength( 255 , { message: "Title must be less than 255 characters"})
    title?: string;
}