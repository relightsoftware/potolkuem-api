import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';

// Загружаем переменные окружения
dotenv.config();

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
});

async function main() {
  console.log('🌱 Начинаем seed базы данных...');

  // Хэшируем пароли
  const adminPassword = await bcrypt.hash('admin123', 10);
  const editorPassword = await bcrypt.hash('editor2024!Secure', 10);

  // Создаем администратора
  const admin = await prisma.user.upsert({
    where: { email: 'admin@potolkuem.ru' },
    update: {},
    create: {
      email: 'admin@potolkuem.ru',
      password: adminPassword,
      name: 'Главный администратор',
      role: 'ADMIN',
      isActive: true,
    },
  });

  console.log('✅ Создан администратор:', {
    email: admin.email,
    name: admin.name,
    role: admin.role,
  });

  // Создаем редактора
  const editor = await prisma.user.upsert({
    where: { email: 'editor@potolkuem.ru' },
    update: {},
    create: {
      email: 'editor@potolkuem.ru',
      password: editorPassword,
      name: 'Редактор контента',
      role: 'EDITOR',
      isActive: true,
    },
  });

  console.log('✅ Создан редактор:', {
    email: editor.email,
    name: editor.name,
    role: editor.role,
  });

  console.log('\n📝 Учетные данные для входа:');
  console.log('\n👤 АДМИНИСТРАТОР:');
  console.log('   Email: admin@potolkuem.ru');
  console.log('   Пароль: admin123');
  console.log('\n✏️  РЕДАКТОР:');
  console.log('   Email: editor@potolkuem.ru');
  console.log('   Пароль: editor2024!Secure');
  console.log('\n⚠️  ВАЖНО: Смените пароли после первого входа!');
}

main()
  .catch((e) => {
    console.error('❌ Ошибка при seed базы данных:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

