import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { UserEntity, UserRole } from 'src/posts/entities/user.entity';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentUser } from './decorators/current-user.decorators';
import { use } from 'passport';
import { Roles } from './decorators/roles.decorators';
import { RolesGuard } from './guards/roles.guard';
import { LoginThrottlerGuard } from './guards/login-throttler.guard';

@Controller('auth')
export class AuthController {

    constructor( private readonly authService: AuthService ) { }

    @Post('register')
    async registerUser(@Body() registerDto: RegisterDto) {
        return this.authService.registerUser(registerDto);
    }

    @UseGuards(LoginThrottlerGuard)
    @Post('login')
    async loginUser(@Body() loginDto: LoginDto) {
        return this.authService.loginUser(loginDto);
    }

    @Post('refresh-token')
    async refreshToken(@Body('refreshToken') refreshToken: string) {
        return this.authService.refreshToken(refreshToken);
    }

    // protected route example
    // current user
    @UseGuards(JwtAuthGuard)
    @Get('profile')
    async getProfile( @CurrentUser() user: any ) {
        return user
    }

    // protected route
    @Post('create-admin')
    @Roles(UserRole.ADMIN)
    @UseGuards(JwtAuthGuard , RolesGuard)
    async createAdminUser( @Body() registerDto: RegisterDto ) {
        return this.authService.createAdminUser( registerDto );
    }

}
