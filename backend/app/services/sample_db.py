"""Sample database with test data for demo purposes."""

import sqlite3
import os
from datetime import datetime, timedelta
import random

SAMPLE_DB_PATH = "sample_data.db"


def create_sample_database():
    """Create a sample e-commerce database with test data."""

    if os.path.exists(SAMPLE_DB_PATH):
        return SAMPLE_DB_PATH

    conn = sqlite3.connect(SAMPLE_DB_PATH)
    cursor = conn.cursor()

    # Create tables
    cursor.executescript("""
        -- Categories
        CREATE TABLE IF NOT EXISTS categories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name VARCHAR(100) NOT NULL,
            description TEXT,
            parent_id INTEGER,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        -- Customers
        CREATE TABLE IF NOT EXISTS customers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name VARCHAR(100) NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            phone VARCHAR(20),
            address TEXT,
            city VARCHAR(50),
            region VARCHAR(50),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        -- Products
        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name VARCHAR(200) NOT NULL,
            description TEXT,
            price DECIMAL(10, 2) NOT NULL,
            cost DECIMAL(10, 2),
            stock_quantity INTEGER DEFAULT 0,
            category_id INTEGER,
            is_active BOOLEAN DEFAULT 1,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (category_id) REFERENCES categories(id)
        );

        -- Orders
        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_id INTEGER NOT NULL,
            order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            total_amount DECIMAL(10, 2),
            discount_amount DECIMAL(10, 2) DEFAULT 0,
            status VARCHAR(20) DEFAULT 'pending',
            shipping_address TEXT,
            notes TEXT,
            FOREIGN KEY (customer_id) REFERENCES customers(id)
        );

        -- Order Items
        CREATE TABLE IF NOT EXISTS order_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id INTEGER NOT NULL,
            product_id INTEGER NOT NULL,
            quantity INTEGER NOT NULL,
            unit_price DECIMAL(10, 2) NOT NULL,
            discount DECIMAL(10, 2) DEFAULT 0,
            FOREIGN KEY (order_id) REFERENCES orders(id),
            FOREIGN KEY (product_id) REFERENCES products(id)
        );
    """)

    # Insert sample data

    # Categories
    categories = [
        ("전자제품", "스마트폰, 노트북, 태블릿 등", None),
        ("의류", "남성복, 여성복, 아동복", None),
        ("식품", "신선식품, 가공식품, 음료", None),
        ("스마트폰", "각종 스마트폰", 1),
        ("노트북", "노트북 컴퓨터", 1),
        ("남성복", "남성 의류", 2),
        ("여성복", "여성 의류", 2),
    ]
    cursor.executemany(
        "INSERT INTO categories (name, description, parent_id) VALUES (?, ?, ?)",
        categories
    )

    # Customers
    customers = [
        ("김철수", "kim@example.com", "010-1234-5678", "서울시 강남구 테헤란로 123", "서울", "서울특별시"),
        ("이영희", "lee@example.com", "010-2345-6789", "서울시 서초구 반포대로 456", "서울", "서울특별시"),
        ("박민수", "park@example.com", "010-3456-7890", "부산시 해운대구 해운대로 789", "부산", "부산광역시"),
        ("최지영", "choi@example.com", "010-4567-8901", "대전시 유성구 대학로 321", "대전", "대전광역시"),
        ("정수진", "jung@example.com", "010-5678-9012", "인천시 남동구 구월로 654", "인천", "인천광역시"),
        ("강동원", "kang@example.com", "010-6789-0123", "대구시 수성구 동대구로 987", "대구", "대구광역시"),
        ("윤미래", "yoon@example.com", "010-7890-1234", "광주시 서구 상무대로 147", "광주", "광주광역시"),
        ("한소희", "han@example.com", "010-8901-2345", "서울시 마포구 홍대입구로 258", "서울", "서울특별시"),
        ("오세훈", "oh@example.com", "010-9012-3456", "서울시 송파구 올림픽로 369", "서울", "서울특별시"),
        ("신민아", "shin@example.com", "010-0123-4567", "경기도 성남시 분당구 판교로 741", "성남", "경기도"),
    ]
    cursor.executemany(
        "INSERT INTO customers (name, email, phone, address, city, region) VALUES (?, ?, ?, ?, ?, ?)",
        customers
    )

    # Products
    products = [
        ("아이폰 15 Pro", "최신 아이폰", 1500000, 1200000, 50, 4),
        ("갤럭시 S24", "삼성 플래그십", 1300000, 1000000, 80, 4),
        ("맥북 프로 14", "M3 칩셋 탑재", 2800000, 2200000, 30, 5),
        ("LG 그램", "초경량 노트북", 1800000, 1400000, 45, 5),
        ("남성 캐주얼 셔츠", "면 100%", 59000, 25000, 200, 6),
        ("남성 청바지", "슬림핏", 89000, 35000, 150, 6),
        ("여성 블라우스", "실크 소재", 79000, 30000, 180, 7),
        ("여성 원피스", "여름용", 129000, 50000, 120, 7),
        ("유기농 사과", "경북 청송", 25000, 15000, 500, 3),
        ("프리미엄 한우", "1++ 등급", 150000, 100000, 100, 3),
    ]
    cursor.executemany(
        "INSERT INTO products (name, description, price, cost, stock_quantity, category_id) VALUES (?, ?, ?, ?, ?, ?)",
        products
    )

    # Orders and Order Items
    statuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']

    for i in range(50):  # 50 orders
        customer_id = random.randint(1, 10)
        days_ago = random.randint(0, 60)
        order_date = datetime.now() - timedelta(days=days_ago)
        status = random.choice(statuses)

        cursor.execute(
            """INSERT INTO orders (customer_id, order_date, total_amount, status, shipping_address)
               VALUES (?, ?, 0, ?, ?)""",
            (customer_id, order_date.strftime("%Y-%m-%d %H:%M:%S"), status, f"배송지 {i+1}")
        )
        order_id = cursor.lastrowid

        # Add 1-4 items per order
        num_items = random.randint(1, 4)
        total = 0
        used_products = set()

        for _ in range(num_items):
            product_id = random.randint(1, 10)
            while product_id in used_products:
                product_id = random.randint(1, 10)
            used_products.add(product_id)

            cursor.execute("SELECT price FROM products WHERE id = ?", (product_id,))
            price = cursor.fetchone()[0]
            quantity = random.randint(1, 3)

            cursor.execute(
                "INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)",
                (order_id, product_id, quantity, price)
            )
            total += price * quantity

        cursor.execute("UPDATE orders SET total_amount = ? WHERE id = ?", (total, order_id))

    conn.commit()
    conn.close()

    return SAMPLE_DB_PATH


def execute_query(sql: str) -> dict:
    """Execute a SQL query on the sample database."""
    db_path = create_sample_database()

    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    try:
        cursor.execute(sql)
        rows = cursor.fetchall()

        if rows:
            columns = [description[0] for description in cursor.description]
            data = [dict(zip(columns, row)) for row in rows]
            return {"success": True, "data": data, "rowCount": len(data)}
        else:
            return {"success": True, "data": [], "rowCount": 0}
    except Exception as e:
        return {"success": False, "error": str(e), "data": None}
    finally:
        conn.close()
