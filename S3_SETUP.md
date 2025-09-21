# Настройка S3 VK Cloud для загрузки файлов

## Переменные окружения

Добавьте следующие переменные в ваш `.env` файл:

```env
# VK Cloud S3 Settings
S3_ACCESS_KEY_ID=your-access-key-id-from-vk-cloud
S3_SECRET_ACCESS_KEY=your-secret-access-key-from-vk-cloud
S3_ENDPOINT=https://hb.ru-msk.vkcloud-storage.ru
S3_REGION=ru-msk
S3_BUCKET=your-bucket-name
```

## Получение данных от VK Cloud

### 1. Access Key ID и Secret Access Key
1. Войдите в [консоль VK Cloud](https://mcs.mail.ru/)
2. Перейдите в раздел "Объектное хранилище" → "Ключи доступа"
3. Создайте новый ключ доступа или используйте существующий
4. Скопируйте **Access Key ID** и **Secret Access Key**

### 2. Bucket Name
1. В разделе "Объектное хранилище" → "Контейнеры"
2. Создайте новый контейнер или используйте существующий
3. Имя контейнера будет использоваться как `S3_BUCKET`

### 3. Настройки контейнера
- Убедитесь, что контейнер имеет публичный доступ для чтения
- Настройте CORS если необходимо для веб-загрузки

## Использование API

### Загрузка одного файла
```bash
curl -X POST \
  http://localhost:8080/admin/upload/single \
  -H 'Content-Type: multipart/form-data' \
  -F 'file=@/path/to/file.jpg' \
  -F 'folder=products'
```

### Загрузка изображения
```bash
curl -X POST \
  http://localhost:8080/admin/upload/image \
  -H 'Content-Type: multipart/form-data' \
  -F 'image=@/path/to/image.jpg' \
  -F 'folder=products'
```

### Удаление файла
```bash
curl -X DELETE \
  http://localhost:8080/admin/upload/file \
  -H 'Content-Type: application/json' \
  -d '{"key": "products/abc123-456def.jpg"}'
```

## Доступные папки

- `products` - для изображений товаров
- `blog` - для изображений блога
- `pages` - для изображений страниц
- `general` - для общих файлов

## Ограничения

- Максимальный размер файла: 10MB
- Для загрузки изображений поддерживаются: JPEG, PNG, WebP, SVG
- Максимум 10 файлов за раз при множественной загрузке

## Структура ответа

```json
{
  "url": "https://hb.bizmrg.com/bucket-name/products/abc123-456def.jpg",
  "key": "products/abc123-456def.jpg",
  "originalName": "product-photo.jpg",
  "size": 1024567,
  "mimetype": "image/jpeg"
}
```

## Swagger документация

После запуска сервера документация API будет доступна по адресу:
http://localhost:8080/api/docs
