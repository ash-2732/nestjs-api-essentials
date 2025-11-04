import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserEntity, UserRole } from 'src/posts/entities/user.entity';
import { Repository } from 'typeorm';
import { RegisterDto } from './dto/register.dto';
import * as bycrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {

    constructor(
        @InjectRepository(UserEntity)
        private userRepository: Repository<UserEntity>,
        private jwtService: JwtService,
    ){}

    // register
    async registerUser( RegisterDto: RegisterDto){
        const existingUser = await this.userRepository.findOne({
            where: { email: RegisterDto.email }
        })
        if( existingUser ){
            throw new ConflictException('User with this email already exists');
        }

        const hashedPassword = await this.hashPassword(RegisterDto.password);
        
        const newUser = this.userRepository.create({
            name: RegisterDto.name,
            email: RegisterDto.email,
            password: hashedPassword,
            role: UserRole.USER,
        });
        const savedUser = await this.userRepository.save(newUser);

        const { password, ...result } = savedUser;
        return {
            user: result,
            message: 'User registered successfully'
        }
    }

    // for creating admin user
    async createAdminUser( RegisterDto: RegisterDto){
        const existingUser = await this.userRepository.findOne({
            where: { email: RegisterDto.email }
        })
        if( existingUser ){
            throw new ConflictException('User with this email already exists');
        }

        const hashedPassword = await this.hashPassword(RegisterDto.password);
        
        const newUser = this.userRepository.create({
            name: RegisterDto.name,
            email: RegisterDto.email,
            password: hashedPassword,
            role: UserRole.ADMIN,
        });
        const savedUser = await this.userRepository.save(newUser);

        const { password, ...result } = savedUser;
        return {
            user: result,
            message: 'Admin user registered successfully'
        }
    }

    // login
    async loginUser( loginDto: LoginDto ){
        const user = await this.userRepository.findOne({
            where: { email: loginDto.email }
        });
        if( !user || !( await this.verifyPassword( loginDto.password , user.password ) ) ){
            throw new ConflictException('Invalid email or password');
        }

        const tokens = this.generateTokens( user );
        const { password, ...result } = user;
        return {
            user: result,
            message: 'User logged in successfully',
            tokens
        }
    }

    // refresh token
    async refreshToken( refreshToken: string ){
        try {
            const payload = this.jwtService.verify( refreshToken , {
                secret: 'jwt_refresh_secret_key',
            })
            const user = await this.userRepository.findOne({
                where: { id: payload.sub }
            });

            if( !user ){
                throw new UnauthorizedException('Invalid refresh token');
            }

            const accessToken = this.generateAccessToken( user );
            return {
                accessToken
            };
        } catch (error) {
            throw new UnauthorizedException('Invalid refresh token from catch block');
        }
    }

    // get current user by id
    async getUserById( userId : number ){
        const user = await this.userRepository.findOne({
            where: { id: userId}
        })
        if( !user ){
            throw new UnauthorizedException('User not found');
        }
        const { password, ...result } = user;
        return result;
    }


    private async verifyPassword( plainPassword: string , hashedPassword: string ): Promise<boolean>{
        return bycrypt.compare( plainPassword , hashedPassword );
    }

    private async hashPassword( password: string ): Promise<string>{
        return bycrypt.hash( password , 10 );
    }

    private generateTokens( user: UserEntity ){
        // generate JWT tokens ( access token and refresh token )
        // to do
        return {
            accessToken: this.generateAccessToken( user ),
            refreshToken: this.generateRefreshToken( user ),
        }
    }

    private generateAccessToken( user: UserEntity ): string{
        // generate JWT access token
        // to do
        const payload = {
            email : user.email,
            sub : user.id,
            role : user.role,
        }
        return this.jwtService.sign( payload , {
            expiresIn: '1h',
            secret: 'jwt_secret_key',
        } );
    }

    private generateRefreshToken( user: UserEntity ): string{
        // generate JWT refresh token
        // to do
        const payload = {
            sub : user.id,
        }
        return this.jwtService.sign( payload , {
            expiresIn: '7d',
            secret: 'jwt_refresh_secret_key',
        } );
    }
}
