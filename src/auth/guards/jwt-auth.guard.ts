import { Injectable } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";

// this guard will protect the route using jwt strategy
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt'){
    
}