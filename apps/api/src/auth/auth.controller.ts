import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req, Res } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import type { Response } from 'express';
import { ACCESS_TOKEN_COOKIE, ACCESS_TOKEN_COOKIE_OPTIONS, SESSION_DURATION_SECONDS } from './auth.constants';
import type { AuthenticatedRequest } from './jwt-payload.type';
import { Public } from './public.decorator';

@Controller('auth')
export class AuthController {
    constructor(private readonly auth: AuthService) {}

    @Public()
    @Post('register')
    register(@Body() dto: RegisterDto) {
        return this.auth.register(dto);
    }

    @Public()
    @Post('login') 
    @HttpCode(HttpStatus.OK)
    async login(
        @Body() dto: LoginDto,
        @Res({ passthrough: true }) res: Response
    ) {
        const { user, accessToken } = await this.auth.login(dto);

        res.cookie(ACCESS_TOKEN_COOKIE, accessToken, {
            ...ACCESS_TOKEN_COOKIE_OPTIONS,
            maxAge: SESSION_DURATION_SECONDS * 1000,
        });
        return user;
    }

    @Public()
    @Post('logout')
    @HttpCode(HttpStatus.NO_CONTENT)
    logout(@Res({ passthrough: true }) res: Response) {
        res.clearCookie(ACCESS_TOKEN_COOKIE, ACCESS_TOKEN_COOKIE_OPTIONS);
    }

    @Get('me')
    me(@Req() req: AuthenticatedRequest) {
        return this.auth.me(req.user.sub);
    }
}
