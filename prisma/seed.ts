import { PrismaClient, PageType, BlogStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // Получаем существующего админа или создаем нового
  const hashedPassword = await bcrypt.hash('admin123', 10);

  let adminUser = await prisma.user.findFirst({
    where: { role: 'ADMIN' }
  });

  if (!adminUser) {
    adminUser = await prisma.user.create({
      data: {
        email: 'admin@potolkuem.ru',
        password: hashedPassword,
        name: 'Администратор',
        role: 'ADMIN',
        isActive: true,
      },
    });
  }

  const adminId = adminUser.id;

  // Очищаем и создаем категории для статей
  console.log('📝 Очистка и создание категорий статей...');

  await prisma.category.deleteMany({});

  await prisma.category.create({
    data: {
      name: 'Русский язык',
      slug: 'russian-language',
      isActive: true,
    },
  });

  await prisma.category.create({
    data: {
      name: 'Лингвистика',
      slug: 'linguistics',
      isActive: true,
    },
  });

  await prisma.category.create({
    data: {
      name: 'Настольные игры',
      slug: 'board-games',
      isActive: true,
    },
  });

  console.log('✅ Категории созданы');

  // Очищаем и создаем системные страницы
  console.log('📄 Очистка системных страниц...');
  await prisma.page.deleteMany({});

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

  // Очищаем и создаем статьи блога
  console.log('📰 Очистка и создание статей блога...');

  await prisma.blogPost.deleteMany({});

  await prisma.blogPost.create({
    data: {
      title: 'Русский язык сегодня',
      slug: 'russian-language-today',
      excerpt: 'О том, как обедняется современная речь и что с этим делать',
      content: `# Русский язык сегодня

Когда вы в последний раз слышали, как человек использует слово «некстати»? А «зазноба»? А «доколе»? Когда в последний раз встречали в речи что-то, что вас удивило — не грубостью, а точностью?

## Проблема современности

Русский язык — не просто средство общения. Это огромный, многослойный, звучащий инструмент. Но сегодня всё чаще он превращается в примитивную оболочку.

### Что делать?

- **Читать** классическую литературу
- **Играть** в развивающие игры
- **Общаться** с умными людьми

Мы говорим словами, которые не чувствуем. Пишем фразы, которых не понимаем.`,
      sections: [
        {
          id: 'section-1',
          title: 'Язык = мышление',
          content: 'Мы думаем словами. Мы чувствуем словами. Мы принимаем решения словами. Когда язык сужается — сужается и мышление.',
          order: 1
        },
        {
          id: 'section-2',
          title: 'Русский язык — это богатство, а не барьер',
          content: 'Проблема в том, что всё чаще язык воспринимается как нечто устаревшее. — Кто этим говорит? — спрашивают. — Это же не модно, не актуально.',
          imageUrl: 'http://public-file-storage.ognev.xyz/section-image-1.jpg',
          imageAlt: 'Иллюстрация богатства русского языка',
          order: 2
        },
        {
          id: 'section-3',
          title: 'Чем опасна бедная речь?',
          content: 'Человек хуже формулирует мысли. Растёт раздражение, потому что нет слов, чтобы выразить чувство. Общение становится поверхностным.',
          order: 3
        }
      ] as any,
      metaTitle: 'Русский язык сегодня - проблемы и решения',
      metaDescription: 'Анализ состояния современного русского языка и способы его сохранения',
      seoKeywords: 'русский язык, современная речь, развитие речи',
      altTags: {
        'hero-image': 'Обложка статьи о русском языке',
        'section-image': 'Иллюстрация секции статьи'
      },
      status: BlogStatus.PUBLISHED,
      isPublished: true,
      publishedAt: new Date('2024-01-15T10:00:00.000Z'),
      coverImage: 'http://public-file-storage.ognev.xyz/blog-cover-1.jpg',
      images: [
        'http://public-file-storage.ognev.xyz/blog-image-1.jpg',
        'http://public-file-storage.ognev.xyz/blog-image-2.jpg'
      ],
      views: 1250,
      likes: 45,
      readTime: 5,
      socialLinks: {
        telegram: 'https://t.me/potolkuem',
        vk: 'https://vk.com/potolkuem',
        youtube: 'https://youtube.com/@potolkuem',
        instagram: 'https://instagram.com/potolkuem'
      } as any,
      authorId: adminId,
    },
  });

  await prisma.blogPost.create({
    data: {
      title: 'Настольные игры для развития речи',
      slug: 'board-games-for-language-development',
      excerpt: 'Как игры помогают развивать языковые навыки и словарный запас',
      content: `# Настольные игры для развития речи

Игры — это не только развлечение, но и мощный инструмент развития когнитивных способностей.

## Почему игры эффективны?

1. **Контекстуальное обучение** — слова запоминаются в связке с эмоциями
2. **Практическое применение** — теория сразу применяется на практике
3. **Мотивация** — соревновательный элемент стимулирует активность

## Лучшие игры для развития речи

- **Потолкуем** — наша основная игра для развития речи
- **Скраббл** — классика жанра
- **Alias** — экспресс-игра для словарного запаса

Играйте, развивайтесь, общайтесь!`,
      sections: [
        {
          id: 'section-1',
          title: 'Почему игры эффективны?',
          content: 'Контекстуальное обучение — слова запоминаются в связке с эмоциями. Практическое применение — теория сразу применяется на практике.',
          order: 1
        },
        {
          id: 'section-2',
          title: 'Лучшие игры для развития речи',
          content: 'Потолкуем — наша основная игра для развития речи. Скраббл — классика жанра. Alias — экспресс-игра для словарного запаса.',
          imageUrl: 'http://public-file-storage.ognev.xyz/section-image-2.jpg',
          imageAlt: 'Настольные игры для развития речи',
          order: 2
        }
      ] as any,
      metaTitle: 'Настольные игры для развития речи - эффективные методики',
      metaDescription: 'Как использовать настольные игры для развития языковых навыков и словарного запаса у детей и взрослых',
      seoKeywords: 'настольные игры, развитие речи, словарный запас, методики обучения',
      altTags: {
        'game-image': 'Настольная игра для развития речи',
        'family-playing': 'Семья за игрой'
      },
      status: BlogStatus.PUBLISHED,
      isPublished: true,
      publishedAt: new Date('2024-02-01T10:00:00.000Z'),
      coverImage: 'http://public-file-storage.ognev.xyz/blog-cover-2.jpg',
      images: [
        'http://public-file-storage.ognev.xyz/blog-image-3.jpg',
        'http://public-file-storage.ognev.xyz/blog-image-4.jpg',
        'http://public-file-storage.ognev.xyz/blog-image-5.jpg'
      ],
      views: 890,
      likes: 32,
      readTime: 8,
      socialLinks: {
        telegram: 'https://t.me/potolkuem',
        vk: 'https://vk.com/potolkuem'
      } as any,
      authorId: adminId,
    },
  });

  console.log('✅ Статьи блога созданы');

  // Создаем тестовые товары каталога с реальными данными из базы
  console.log('🛍️ Создание товаров каталога...');

  // Сначала очищаем старые товары
  await prisma.product.deleteMany({});

  // 1. Архитектура (самый полный продукт)
  await prisma.product.create({
    data: {
      id: 'ac46a857-0a5c-4fcb-87d2-82820627cd80',
      name: 'Архитектура',
      slug: 'arch',
      description: 'Игра архитектура',
      price: 350000, // 3500 рублей в копейках
      stock: 1234,
      difficulty: 'HARD',
      rules: [
        { title: 'Тестовое ', description: 'Правило' }
      ] as any,
      metaTitle: 'Игра архитектура',
      metaDescription: 'Игра архитектура',
      seoKeywords: '',
      isActive: true,
      additional: '100+',
      characters: '32',
      contentImages: [
        { url: 'http://public-file-storage.ognev.xyz/CJ4A7307.png', position: 1 },
        { url: 'http://public-file-storage.ognev.xyz/CJ4A7300.png', position: 2 },
        { url: 'http://public-file-storage.ognev.xyz/CJ4A7270.png', position: 3 },
        { url: 'http://public-file-storage.ognev.xyz/CJ4A7289.png', position: 4 },
        { url: 'http://public-file-storage.ognev.xyz/CJ4A7293.png', position: 5 },
        { url: 'http://public-file-storage.ognev.xyz/CJ4A7277.png', position: 6 }
      ] as any,
      featuresImage: 'http://public-file-storage.ognev.xyz/hand340859.png',
      gameFeatures: [
        {
          title: 'Вытяните карту архитектора',
          description: 'Игра объединила самых ярких представителей архитектуры! Карточки отражают индивидуальный стиль и характер великих творцов'
        },
        {
          title: 'Вытяните 5 карточек из колод «ЦИТАТЫ», «ТЕРМИНЫ», и «МАТЕРИАЛЫ»',
          description: 'Игра объединила самых ярких представителей архитектуры! Карточки отражают индивидуальный стиль и характер великих творцов'
        },
        {
          title: 'Придумайте и защитите уникальный архитектурный проект',
          description: 'Игра объединила самых ярких представителей архитектуры! Карточки отражают индивидуальный стиль и характер великих творцов'
        }
      ] as any,
      materials: '16',
      phrases: '120',
      planetImage: 'http://public-file-storage.ognev.xyz/background23423.jpg',
      storyDescription: 'Игроки перевоплощаются в героев карточек и вместе разыгрывают остроумные сцены из интересных ситуаций. Используя фразеологизмы, поговорки и крылатые выражения, они импровизируют, смешат и удивляют друг друга.',
      storyTitle: 'Погрузитесь в игру, где вы не просто отвечаете — вы становитесь персонажем.',
      storyVideoUrl: '',
      colorEnd: '#A7D284',
      colorMiddle: '#DAFFE2',
      colorStart: '#108D66',
      storyVideoPreview: 'http://public-file-storage.ognev.xyz/videoPreview45896.jpg',
      videoPreview: 'http://public-file-storage.ognev.xyz/EventsPreview.jpg',
      videoTitle: 'Мероприятия в стиле "Архитектура"',
      videoUrl: '',
      packaging3dImage: 'http://public-file-storage.ognev.xyz/Arche.png',
      packagingBackImage: 'http://public-file-storage.ognev.xyz/Arche.png',
      packagingFaceImage: 'http://public-file-storage.ognev.xyz/Arche.png',
    }
  });

  // 2. Дипломатия и Литература
  await prisma.product.create({
    data: {
      id: '9ba21e96-13d8-4230-bcdd-2aa2e53a0cd7',
      name: 'Дипломатия и Литература',
      slug: 'diplomatiya',
      description: 'Игра дипломатия',
      price: 0,
      stock: 0,
      difficulty: 'MEDIUM',
      rules: [] as any,
      metaTitle: 'Дипломатия',
      metaDescription: 'Игра дипломатия',
      seoKeywords: '',
      isActive: true,
      additional: '',
      characters: '',
      contentImages: [] as any,
      featuresImage: '',
      gameFeatures: [] as any,
      materials: '',
      phrases: '',
      planetImage: 'http://public-file-storage.ognev.xyz/background38495.jpg',
      storyDescription: '',
      storyTitle: '',
      storyVideoUrl: '',
      colorEnd: '',
      colorMiddle: '',
      colorStart: '',
      storyVideoPreview: '',
      videoPreview: '',
      videoTitle: '',
      videoUrl: '',
      packaging3dImage: 'http://public-file-storage.ognev.xyz/Arche.png',
      packagingBackImage: 'http://public-file-storage.ognev.xyz/Arche.png',
      packagingFaceImage: 'http://public-file-storage.ognev.xyz/Arche.png',
    }
  });

  // 3. Красноречие
  await prisma.product.create({
    data: {
      id: 'ac3e4b00-5dc7-4744-9afb-4ad9d36a87f8',
      name: 'Красноречие',
      slug: 'crasnorechie',
      description: 'Игра красноречие',
      price: 0,
      stock: 0,
      difficulty: 'MEDIUM',
      rules: [] as any,
      metaTitle: 'Красноречие',
      metaDescription: 'Игра красноречие',
      seoKeywords: '',
      isActive: true,
      additional: '',
      characters: '',
      contentImages: [] as any,
      featuresImage: '',
      gameFeatures: [] as any,
      materials: '',
      phrases: '',
      planetImage: 'http://public-file-storage.ognev.xyz/background475986.jpg',
      storyDescription: '',
      storyTitle: '',
      storyVideoUrl: '',
      colorEnd: '',
      colorMiddle: '',
      colorStart: '',
      storyVideoPreview: null,
      videoPreview: null,
      videoTitle: null,
      videoUrl: null,
      packaging3dImage: null,
      packagingBackImage: null,
      packagingFaceImage: null,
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