-- Обновление image для всех фраз с прямой ссылкой на дефолтную картинку
-- Меняем на ссылку "game:base" чтобы они автоматически брали базовую картинку игры
UPDATE phrases 
SET image = 'game:base'
WHERE image = 'https://hb.ru-msk.vkcloud-storage.ru/potolkuem/tolkovarium/2861c9ac-0075-41f4-9e54-975967d2ff13.jpg';

-- Обновление image для всех фраз с NULL значением
UPDATE phrases 
SET image = 'game:base'
WHERE image IS NULL;

