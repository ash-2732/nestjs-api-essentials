import { Injectable , CanActivate, ExecutionContext, ForbiddenException} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Observable } from "rxjs";
import { UserRole } from "src/posts/entities/user.entity";
import { ROLES_KEY } from "../decorators/roles.decorators";



// workflow
// client --> jwt-auth.guard --> valiadte token and attached the current user to request
// --> roles.guard --> check if the user has the required role to access the route 
// --> if match found allow and proceed to controller handler otherwise throw forbidden exception

@Injectable()
export class RolesGuard implements CanActivate{

    // this reflector is utility that will help me to access the metadata
    constructor( private reflector: Reflector ){}

    canActivate(context: ExecutionContext): boolean {
        
        const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if( !requiredRoles ){
            return true;
        }

        const { user } = context.switchToHttp().getRequest();
        if( !user ){
            throw new ForbiddenException('User not authenticated');
        }

        const hashRole = requiredRoles.some( ( role ) => user.role === role );
        if( !hashRole ){
            throw new ForbiddenException('Insufficient permissions');
        }

        return true;
    }
}