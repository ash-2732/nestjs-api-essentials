import { UserRole } from "src/posts/entities/user.entity";


export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserRole[]) => {
    return Reflect.metadata(ROLES_KEY, roles);
}