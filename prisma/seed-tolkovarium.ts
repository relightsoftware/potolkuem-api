import { PrismaClient, GameCategory } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

async function main() {
  console.log('Начинается загрузка данных Толковариума...');
  console.log('='.repeat(80));

  // 1. Создание игр
  const games = [
    {
      id: 1,
      name: 'Классика',
      slug: 'klassika',
      description: 'Классические русские фразеологизмы и устойчивые выражения',
      category: GameCategory.CLASSIC,
      order: 1,
      isActive: true,
    },
    {
      id: 2,
      name: 'Дальний восток',
      slug: 'dalniy-vostok',
      description: 'Диалектные слова и выражения Дальнего Востока',
      category: GameCategory.REGIONAL,
      order: 2,
      isActive: true,
    },
    {
      id: 3,
      name: 'Поморье',
      slug: 'pomorye',
      description: 'Диалектные слова и выражения Поморья',
      category: GameCategory.REGIONAL,
      order: 3,
      isActive: true,
    },
    {
      id: 4,
      name: 'Сибирь',
      slug: 'sibir',
      description: 'Диалектные слова и выражения Сибири',
      category: GameCategory.REGIONAL,
      order: 4,
      isActive: true,
    },
    {
      id: 5,
      name: 'Урал',
      slug: 'ural',
      description: 'Диалектные слова и выражения Урала',
      category: GameCategory.REGIONAL,
      order: 5,
      isActive: true,
    },
    {
      id: 6,
      name: 'Юг',
      slug: 'yug',
      description: 'Диалектные слова и выражения Юга России',
      category: GameCategory.REGIONAL,
      order: 6,
      isActive: true,
    },
    {
      id: 7,
      name: 'Дополнения. Призвания',
      slug: 'dopy-prizvaniya',
      description: 'Дополнительные фразы и призвания',
      category: GameCategory.EXTRA,
      order: 7,
      isActive: true,
    },
  ];

  console.log('\n1. Создание игр...');
  for (const game of games) {
    const { id, ...gameData } = game;
    await prisma.game.upsert({
      where: { id },
      update: gameData,
      create: game,
    });
    console.log(`   ✓ ${game.name} (${game.slug})`);
  }

  console.log('\nИгры созданы: ' + games.length);

  // 2. Импорт фраз из JSON
  console.log('\n2. Импорт фраз из JSON...');
  const phrasesPath = path.join(__dirname, '../talk/phrases.json');

  if (!fs.existsSync(phrasesPath)) {
    throw new Error(
      `Файл phrases.json не найден по пути: ${phrasesPath}\n` +
        'Сначала запустите: cd talk && python3 excel-to-json.py',
    );
  }

  const phrasesData = JSON.parse(fs.readFileSync(phrasesPath, 'utf-8'));

  console.log(`\nЗагружено фраз из JSON: ${phrasesData.length}`);
  console.log('Начинается импорт в БД...\n');

  let imported = 0;
  const batchSize = 100;

  for (let i = 0; i < phrasesData.length; i += batchSize) {
    const batch = phrasesData.slice(i, i + batchSize);

    await prisma.phrase.createMany({
      data: batch.map((phrase: any) => ({
        gameId: phrase.gameId,
        phrase: phrase.phrase,
        definition: phrase.definition,
        borderColor: phrase.borderColor || '#f9bf00',
        bgColor: phrase.bgColor || '#ffffff',
        externalId: phrase.externalId,
        order: phrase.order,
        isActive: true,
      })),
      skipDuplicates: true,
    });

    imported += batch.length;
    const progress = ((imported / phrasesData.length) * 100).toFixed(1);
    console.log(`   Импортировано: ${imported}/${phrasesData.length} (${progress}%)`);
  }

  console.log(`\n✓ Фразы импортированы: ${imported}`);

  // 3. Статистика
  console.log('\n3. Статистика по играм:');
  console.log('-'.repeat(80));

  for (const game of games) {
    const count = await prisma.phrase.count({
      where: { gameId: game.id },
    });
    console.log(`   ${game.name}: ${count} фраз`);
  }

  console.log('\n' + '='.repeat(80));
  console.log('✓ Загрузка данных Толковариума завершена!');
}

main()
  .catch((e) => {
    console.error('Ошибка при загрузке данных:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

