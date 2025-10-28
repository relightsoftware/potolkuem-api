-- Обновление baseImage для всех игр, у которых он NULL
UPDATE games 
SET base_image = 'https://hb.ru-msk.vkcloud-storage.ru/potolkuem/tolkovarium/2861c9ac-0075-41f4-9e54-975967d2ff13.jpg'
WHERE base_image IS NULL;

-- Обновление image для всех фраз, у которых он NULL
UPDATE phrases 
SET image = 'https://hb.ru-msk.vkcloud-storage.ru/potolkuem/tolkovarium/2861c9ac-0075-41f4-9e54-975967d2ff13.jpg'
WHERE image IS NULL;

