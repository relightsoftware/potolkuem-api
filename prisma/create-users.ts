// Скрипт для создания пользователей через Prisma
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';

dotenv.config();

// Создаем экземпляр Prisma с настройками для обхода проблемы с SSL
const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
});

async function main() {
  console.log('🌱 Начинаем создание пользователей...');
  console.log('📡 Подключаемся к базе данных через Prisma...');

  try {
    // Проверяем подключение
    await prisma.$connect();
    console.log('✅ Подключение установлено');

    // Хэшируем пароли
    console.log('🔐 Генерируем хэши паролей...');
    const adminPassword = await bcrypt.hash('admin123', 10);
    const editorPassword = await bcrypt.hash('editor2025', 10);

    // Создаем или обновляем администратора
    console.log('👤 Создаем администратора...');
    const admin = await prisma.user.upsert({
      where: { email: 'admin@potolkuem.pro' },
      update: {
        password: adminPassword,
        name: 'Главный администратор',
        role: 'ADMIN',
        isActive: true,
      },
      create: {
        email: 'admin@potolkuem.pro',
        password: adminPassword,
        name: 'Главный администратор',
        role: 'ADMIN',
        isActive: true,
      },
    });

    console.log('✅ Создан администратор:', {
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
    });

    // Создаем или обновляем редактора
    console.log('✏️  Создаем редактора...');
    const editor = await prisma.user.upsert({
      where: { email: 'editor@potolkuem.pro' },
      update: {
        password: editorPassword,
        name: 'Редактор контента',
        role: 'EDITOR',
        isActive: true,
      },
      create: {
        email: 'editor@potolkuem.pro',
        password: editorPassword,
        name: 'Редактор контента',
        role: 'EDITOR',
        isActive: true,
      },
    });

    console.log('✅ Создан редактор:', {
      id: editor.id,
      email: editor.email,
      name: editor.name,
      role: editor.role,
    });

    console.log('\n' + '='.repeat(60));
    console.log('📝 Учетные данные для входа в админ-панель:');
    console.log('='.repeat(60));
    
    console.log('\n👤 АДМИНИСТРАТОР (полные права):');
    console.log('   Email:  admin@potolkuem.pro');
    console.log('   Пароль: admin123');
    
    console.log('\n✏️  РЕДАКТОР (может публиковать, но не удалять):');
    console.log('   Email:  editor@potolkuem.pro');
    console.log('   Пароль: editor2025');
    
    console.log('\n' + '='.repeat(60));
    console.log('⚠️  ВАЖНО: Смените пароли после первого входа!');
    console.log('='.repeat(60) + '\n');

  } catch (error) {
    console.error('❌ Ошибка при создании пользователей:', error);
    console.error('\n💡 Возможные причины:');
    console.error('   1. Проверьте DATABASE_URL в .env файле');
    console.error('   2. Убедитесь что база данных доступна');
    console.error('   3. Проверьте настройки SSL/TLS');
    console.error('   4. Попробуйте добавить ?sslmode=disable в DATABASE_URL\n');
    process.exit(1);
  } finally {
    await prisma.$disconnect();
    console.log('✅ Подключение закрыто');
  }
}

main();

