import { PrismaClient, PageType } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // Создаем тестового админа
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  await prisma.user.upsert({
    where: { email: 'admin@potolkuem.ru' },
    update: {},
    create: {
      email: 'admin@potolkuem.ru',
      password: hashedPassword,
      name: 'Администратор',
      role: 'ADMIN',
      isActive: true,
    },
  });

  // Создаем системные страницы
  const systemPages = [
    { 
      name: 'Главная страница', 
      path: '/', 
      pageType: PageType.MAIN, 
      title: 'Потолкуем - Настольные игры для развития речи',
      description: 'Основная страница сайта с играми',
      metaTitle: 'Потолкуем - Настольные игры для развития речи | Официальный сайт',
      metaDescription: 'Уникальные настольные игры для развития речи, мышления и креативности. Откройте мир красивой русской речи с играми Потолкуем.',
    },
    { 
      name: 'О нас', 
      path: '/about', 
      pageType: PageType.ABOUT, 
      title: 'О проекте Потолкуем',
      description: 'История создания игры и команды',
      metaTitle: 'О проекте Потолкуем - История создания уникальных игр',
      metaDescription: 'Узнайте историю создания настольных игр Потолкуем, познакомьтесь с командой и философией проекта.',
    },
    { 
      name: 'Блог', 
      path: '/blog', 
      pageType: PageType.BLOG, 
      title: 'Блог Потолкуем',
      description: 'Статьи о русском языке и играх',
      metaTitle: 'Блог Потолкуем - Статьи о развитии речи и русском языке',
      metaDescription: 'Читайте статьи о красоте русского языка, развитии речи и пользе настольных игр в блоге Потолкуем.',
    },
    { 
      name: 'Журнал', 
      path: '/journal', 
      pageType: PageType.JOURNAL, 
      title: 'Журнал Толк',
      description: 'Журналистские материалы',
      metaTitle: 'Журнал Толк - Интересные материалы о языке и общении',
      metaDescription: 'Журнал Толк - место для глубоких размышлений о языке, общении и культуре речи.',
    },
    { 
      name: 'Для бизнеса', 
      path: '/business', 
      pageType: PageType.BUSINESS, 
      title: 'Потолкуем для бизнеса',
      description: 'Корпоративные решения и тимбилдинг',
      metaTitle: 'Потолкуем для бизнеса - Корпоративные игры и тимбилдинг',
      metaDescription: 'Корпоративные решения от Потолкуем: тимбилдинг, развитие команды и навыков общения через игры.',
    },
    { 
      name: 'Контакты', 
      path: '/contacts', 
      pageType: PageType.CONTACTS, 
      title: 'Контакты Потолкуем',
      description: 'Контактная информация',
      metaTitle: 'Контакты - Потолкуем | Связаться с нами',
      metaDescription: 'Свяжитесь с командой Потолкуем: контакты для заказа игр, партнерства и сотрудничества.',
    },
    { 
      name: 'Толковариум', 
      path: '/tolkovarium', 
      pageType: PageType.TOLKOVARIUM, 
      title: 'Толковариум - поиск фраз',
      description: 'Интерактивный поиск фраз',
      metaTitle: 'Толковариум - Интерактивный поиск фразеологизмов и поговорок',
      metaDescription: 'Исследуйте богатство русского языка в Толковариуме - интерактивном словаре фраз, поговорок и крылатых выражений.',
    },
    { 
      name: 'Вселенная игр', 
      path: '/universe', 
      pageType: PageType.UNIVERSE, 
      title: 'Вселенная игр Потолкуем',
      description: 'Все игры серии Потолкуем',
      metaTitle: 'Вселенная игр Потолкуем - Полная коллекция настольных игр',
      metaDescription: 'Откройте для себя полную вселенную игр Потолкуем: от классической версии до специализированных изданий.',
    },
  ];

  for (const pageData of systemPages) {
    await prisma.page.upsert({
      where: { path: pageData.path },
      update: {},
      create: {
        ...pageData,
        urlSlug: pageData.path,
        altTags: {},
        isIndexable: true,
        isActive: true,
      },
    });
  }

  // Создаем тестовые товары каталога
  console.log('🛍️ Создание товаров каталога...');
  
  // Сначала очищаем старые товары
  await prisma.product.deleteMany({});

  // Создаем товары по одному
  await prisma.product.create({
    data: {
      name: 'Московская промышленность',
      slug: 'moskovskaya-promyshlennost',
      description: 'Настольная игра «Потолкуем»',
      price: 349900, // 3499 рублей в копейках
      image: '/products/moscow-industry.jpg',
      stock: 10,
      difficulty: 'MEDIUM',
      rules: [
        { title: 'Подготовка к игре', description: 'Разложите карты и жетоны согласно инструкции' },
        { title: 'Ход игры', description: 'Игроки по очереди выбирают карты и выполняют действия' },
        { title: 'Победа', description: 'Побеждает игрок, набравший наибольшее количество очков' }
      ] as any,
      metaTitle: 'Московская промышленность - настольная игра Потолкуем',
      metaDescription: 'Увлекательная настольная игра о развитии промышленности Москвы',
      isActive: true,
    }
  });

  await prisma.product.create({
    data: {
      name: 'Классика',
      slug: 'klassika',
      description: 'Настольная игра «Потолкуем»',
      price: 349900,
      image: '/products/classic.jpg',
      stock: 15,
      difficulty: 'EASY',
      rules: [
        { title: 'Простые правила', description: 'Игра подходит для всей семьи' },
        { title: 'Быстрая партия', description: 'Играйте от 15 до 30 минут' },
        { title: 'Развитие речи', description: 'Улучшайте словарный запас в игровой форме' }
      ] as any,
      metaTitle: 'Классика - настольная игра Потолкуем для всей семьи',
      metaDescription: 'Классическая версия игры Потолкуем для развития речи и словарного запаса',
      isActive: true,
    }
  });

  await prisma.product.create({
    data: {
      name: 'По-сибирски',
      slug: 'po-sibirski',
      description: 'Диалекты',
      price: 149900, // 1499 рублей
      image: '/products/siberian.jpg',
      stock: 8,
      difficulty: 'HARD',
      rules: [
        { title: 'Диалектные особенности', description: 'Изучайте сибирские говоры и диалекты' },
        { title: 'Культурное наследие', description: 'Погружайтесь в богатство сибирской речи' },
        { title: 'Для знатоков', description: 'Игра для тех, кто хочет углубить знания русского языка' }
      ] as any,
      metaTitle: 'По-сибирски - диалектная версия игры Потолкуем',
      metaDescription: 'Изучайте сибирские диалекты и говоры с настольной игрой Потолкуем',
      isActive: true,
    }
  });

  console.log('✅ Товары созданы');
  console.log('Seed данные созданы успешно!');
  console.log('Тестовый админ: admin@potolkuem.ru / admin123');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
