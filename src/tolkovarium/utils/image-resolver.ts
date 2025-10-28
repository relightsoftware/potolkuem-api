/**
 * Утилита для резолвинга ссылок на изображения
 * Поддерживает специальные ссылки типа:
 * - "game:base" - базовая картинка игры
 * - "game:accent" - акцентная картинка игры
 * - "game:additional:0" - дополнительная картинка игры по индексу
 * - или прямая URL ссылка
 */

import { Game } from '../tolkovarium.types';

export function resolveImageUrl(imageRef: string | null | undefined, game?: Game): string | null {
  if (!imageRef) {
    return null;
  }

  // Если это прямая ссылка (начинается с http:// или https://)
  if (imageRef.startsWith('http://') || imageRef.startsWith('https://')) {
    return imageRef;
  }

  // Если нет информации об игре, не можем резолвить
  if (!game) {
    return null;
  }

  // Резолвим ссылки на картинки игры
  if (imageRef === 'game:base') {
    return game.baseImage || null;
  }

  if (imageRef === 'game:accent') {
    return game.accentImage || null;
  }

  // Ссылка на дополнительную картинку игры
  if (imageRef.startsWith('game:additional:')) {
    const indexStr = imageRef.split(':')[2];
    const index = parseInt(indexStr, 10);
    if (!isNaN(index) && game.additionalImages && game.additionalImages[index]) {
      return game.additionalImages[index];
    }
    return null;
  }

  // Если формат неизвестен, возвращаем как есть
  return imageRef;
}

/**
 * Проверяет, является ли ссылка ссылкой на картинку игры
 */
export function isGameImageReference(imageRef: string | null | undefined): boolean {
  if (!imageRef) {
    return false;
  }
  return imageRef.startsWith('game:');
}

/**
 * Получает тип ссылки на картинку
 */
export function getImageReferenceType(imageRef: string | null | undefined): 'base' | 'accent' | 'additional' | 'url' | null {
  if (!imageRef) {
    return null;
  }

  if (imageRef === 'game:base') {
    return 'base';
  }

  if (imageRef === 'game:accent') {
    return 'accent';
  }

  if (imageRef.startsWith('game:additional:')) {
    return 'additional';
  }

  if (imageRef.startsWith('http://') || imageRef.startsWith('https://')) {
    return 'url';
  }

  return null;
}

