import { Injectable, NotFoundException } from '@nestjs/common';
import { PhrasesRepository } from './repositories/phrases.repository';
import {
  CreatePhraseDto,
  UpdatePhraseDto,
  GetPhrasesDto,
  PaginatedResponse,
  Phrase,
} from './tolkovarium.types';
import { resolveImageUrl } from './utils/image-resolver';

@Injectable()
export class PhrasesService {
  constructor(private phrasesRepo: PhrasesRepository) {}

  /**
   * Резолвит ссылки на картинки для фразы
   */
  private resolvePhraseImages(phrase: Phrase): Phrase {
    if (phrase.image && phrase.game) {
      const resolvedUrl = resolveImageUrl(phrase.image, phrase.game);
      return {
        ...phrase,
        imageUrl: resolvedUrl, // Добавляем поле с резолвенной ссылкой
      } as any;
    }
    return phrase;
  }

  /**
   * Резолвит ссылки на картинки для массива фраз
   */
  private resolvePhrasesImages(phrases: Phrase[]): Phrase[] {
    return phrases.map(phrase => this.resolvePhraseImages(phrase));
  }

  async findAll(params: GetPhrasesDto): Promise<PaginatedResponse<Phrase>> {
    const result = await this.phrasesRepo.findAll(params);
    return {
      ...result,
      data: this.resolvePhrasesImages(result.data),
    };
  }

  async findById(id: number): Promise<Phrase> {
    const phrase = await this.phrasesRepo.findById(id);
    if (!phrase) {
      throw new NotFoundException(`Фраза с ID ${id} не найдена`);
    }
    return this.resolvePhraseImages(phrase);
  }

  async create(data: CreatePhraseDto): Promise<Phrase> {
    const phrase = await this.phrasesRepo.create(data);
    return this.resolvePhraseImages(phrase);
  }

  async update(id: number, data: UpdatePhraseDto): Promise<Phrase> {
    await this.findById(id); // Проверка существования
    const phrase = await this.phrasesRepo.update(id, data);
    return this.resolvePhraseImages(phrase);
  }

  async delete(id: number): Promise<Phrase> {
    await this.findById(id); // Проверка существования
    return this.phrasesRepo.delete(id);
  }
}

