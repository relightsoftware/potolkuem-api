import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@ApiTags('Auth (Авторизация)')
@Controller('admin/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Вход в админку',
    description: 'Аутентификация администратора с получением JWT токена для доступа к админ-панели'
  })
  @ApiBody({
    type: LoginDto,
    examples: {
      admin: {
        summary: 'Вход как администратор',
        value: {
          email: 'admin@potolkuem.ru',
          password: 'admin123'
        }
      },
      editor: {
        summary: 'Вход как редактор',
        value: {
          email: 'editor@potolkuem.ru',
          password: 'editor123'
        }
      }
    }
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Успешная авторизация',
    example: {
      admin: {
        id: '550e8400-e29b-41d4-a716-446655440000',
        email: 'admin@potolkuem.ru',
        name: 'Администратор',
        role: 'ADMIN',
        isActive: true,
        createdAt: '2024-01-15T10:30:00.000Z'
      },
      token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
    }
  })
  @ApiResponse({ status: 401, description: 'Неверные учетные данные' })
  @ApiResponse({ status: 403, description: 'Аккаунт заблокирован' })
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }
}
