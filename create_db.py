import sqlite3

conn = sqlite3.connect('leech_exchange.db')
cursor = conn.cursor()

cursor.execute('DROP TABLE IF EXISTS products')
cursor.execute('''
    CREATE TABLE products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        price REAL NOT NULL,
        stock_quantity INTEGER DEFAULT 0,
        icon TEXT
    )
''')

products = [
    ('Пиявка медицинская', 'Сертифицированная, голодная 2 недели', 150, 500, '🩸'),
    ('Пиявка "Лекарь"', 'Усиленная, для терапии', 200, 300, '🩺'),
    ('Пиявка "VIP-Клиника"', 'Элитная, отборная', 350, 100, '👑'),
    ('Пиявка "Стандарт"', 'Для домашнего использования', 90, 1000, '🏠'),
    ('Набор 10 шт', 'Экономичная упаковка', 1200, 50, '📦')
]

cursor.executemany('INSERT INTO products (name, description, price, stock_quantity, icon) VALUES (?,?,?,?,?)', products)

conn.commit()
conn.close()

print('✅ База данных создана и заполнена!')