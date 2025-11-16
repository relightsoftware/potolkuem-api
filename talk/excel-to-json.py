#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Скрипт для преобразования данных из Толковариум-2.xlsx в JSON
для последующего импорта в базу данных
"""

import pandas as pd
import json

def parse_glossary_sheet(df):
    """
    Парсинг листа Глоссарий (5 фраз в строке)
    Каждая строка содержит 5 фраз: колонки 0-3, 4-7, 8-11, 12-15, 16-19
    Паттерн: [№, Фраза, Описание, URL, ...]
    """
    phrases = []
    
    for idx, row in df.iterrows():
        # Каждая строка содержит 5 фраз
        for i in range(5):
            base_col = i * 4
            
            # Проверяем, что есть данные в колонках
            if base_col + 1 >= len(row):
                continue
            
            external_id = row.iloc[base_col] if pd.notna(row.iloc[base_col]) else None
            phrase = row.iloc[base_col + 1] if pd.notna(row.iloc[base_col + 1]) else None
            definition = row.iloc[base_col + 2] if pd.notna(row.iloc[base_col + 2]) else None
            image_url = row.iloc[base_col + 3] if base_col + 3 < len(row) and pd.notna(row.iloc[base_col + 3]) else None
            
            # Добавляем только если есть фраза
            if phrase and str(phrase).strip():
                phrases.append({
                    'gameId': 1,  # Классика
                    'phrase': str(phrase).strip(),
                    'definition': str(definition).strip() if definition else '',
                    'image': 'game:base',  # Ссылка на базовую картинку игры
                    'externalId': int(external_id) if external_id and pd.notna(external_id) else None,
                    'order': len(phrases)
                })
    
    return phrases

def parse_regional_sheet(df, game_id):
    """
    Парсинг региональных листов
    Структура: № | Текст (слово) | Расшифровка | Unnamed: 3
    """
    phrases = []
    
    # Определяем имена колонок (они могут различаться)
    columns = df.columns.tolist()
    
    # Пропускаем заголовок, если он есть в первой строке данных
    for idx, row in df.iterrows():
        # Пробуем разные варианты имен колонок
        phrase = None
        definition = None
        external_id = None
        
        # Вариант 1: стандартные имена
        if 'Текст (слово)' in df.columns:
            phrase = row['Текст (слово)']
            definition = row['Расшифровка']
            external_id = row.get('№', None)
        # Вариант 2: данные начинаются с колонки 0
        elif len(columns) >= 3:
            # Для листа "ДОПЫ. ПРИЗВАНИЯ" структура другая
            if game_id == 7:
                external_id = row.iloc[0]
                phrase = row.iloc[1]
                definition = row.iloc[2] if len(row) > 2 else ''
            else:
                external_id = row.iloc[0]
                phrase = row.iloc[1]
                definition = row.iloc[2]
        
        # Добавляем только если есть фраза
        if phrase and pd.notna(phrase) and str(phrase).strip():
            phrases.append({
                'gameId': game_id,
                'phrase': str(phrase).strip(),
                'definition': str(definition).strip() if pd.notna(definition) else '',
                'image': 'game:base',  # Ссылка на базовую картинку игры
                'externalId': int(external_id) if pd.notna(external_id) and str(external_id).replace('.', '').isdigit() else None,
                'order': len(phrases)
            })
    
    return phrases

def main():
    excel_file = 'Толковариум-2.xlsx'
    
    print("Начинается парсинг файла Толковариум-2.xlsx...")
    print("="*80)
    
    all_phrases = []
    
    # 1. Парсинг листа Глоссарий (Классика)
    print("\n1. Парсинг листа 'Глоссарий' (Классика)...")
    df_glossary = pd.read_excel(excel_file, sheet_name='Глоссарий')
    glossary_phrases = parse_glossary_sheet(df_glossary)
    all_phrases.extend(glossary_phrases)
    print(f"   Найдено фраз: {len(glossary_phrases)}")
    
    # 2. Парсинг региональных листов
    regional_sheets = {
        'ДОПЫ. ПРИЗВАНИЯ': 7,
        'Дальний восток': 2,
        'Поморье': 3,
        'Сибирь': 4,
        'Урал': 5,
        'Юг': 6
    }
    
    for sheet_name, game_id in regional_sheets.items():
        print(f"\n{game_id}. Парсинг листа '{sheet_name}'...")
        try:
            df = pd.read_excel(excel_file, sheet_name=sheet_name)
            phrases = parse_regional_sheet(df, game_id)
            all_phrases.extend(phrases)
            print(f"   Найдено слов: {len(phrases)}")
        except Exception as e:
            print(f"   ОШИБКА: {e}")
    
    # 3. Сохранение в JSON
    output_file = 'phrases.json'
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(all_phrases, f, ensure_ascii=False, indent=2)
    
    print("\n" + "="*80)
    print(f"Парсинг завершен!")
    print(f"Всего фраз и слов: {len(all_phrases)}")
    print(f"Результат сохранен в: {output_file}")
    
    # 4. Статистика по играм
    print("\nСтатистика по играм:")
    print("-"*80)
    games_stats = {}
    for phrase in all_phrases:
        game_id = phrase['gameId']
        games_stats[game_id] = games_stats.get(game_id, 0) + 1
    
    game_names = {
        1: "Классика",
        2: "Дальний восток",
        3: "Поморье",
        4: "Сибирь",
        5: "Урал",
        6: "Юг",
        7: "Дополнения. Призвания"
    }
    
    for game_id, count in sorted(games_stats.items()):
        print(f"  {game_names[game_id]}: {count} фраз")
    
    # 5. Примеры данных
    print("\n\nПримеры фраз (первые 3):")
    print("-"*80)
    for i, phrase in enumerate(all_phrases[:3]):
        print(f"\nФраза {i+1}:")
        print(f"  Игра: {game_names[phrase['gameId']]}")
        print(f"  Фраза: {phrase['phrase']}")
        print(f"  Описание: {phrase['definition'][:100]}...")
        print(f"  Картинка: {phrase.get('image', 'Не установлена')}")

if __name__ == "__main__":
    main()

