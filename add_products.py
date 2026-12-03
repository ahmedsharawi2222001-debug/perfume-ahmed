"""يضيف عطور المتجر مرة واحدة ويخفي المنتجات التجريبية. لا يغير صنفًا موجودًا بنفس رقم المنتج."""
import db as database
from seed import PRODUCTS as DEMO

# رقم المنتج، الاسم، النوع، الحجم، السعر بالجنيه (راجعها من لوحة الإدارة)
ITEMS = [
    ("LTF-ASAD-ZNZ", "أسد زنجبار - لطافة", "منعش", "100 مل", 1000),
    ("LTF-ANA-RGE", "أنا الأبيض روج - لطافة", "زهري", "100 مل", 1000),
    ("LTF-KHAMRAH", "خمرة - لطافة", "شرقي", "100 مل", 1000),
    ("OUD-THAMEEN", "عود ثمين", "عود", "100 مل", 1000),
    ("LTF-SUQRAAT", "سقراط - لطافة", "خشبي", "100 مل", 1000),
    ("LTF-RAED-LUXE", "رائد لوكس - لطافة", "شرقي", "100 مل", 1000),
    ("LTF-OUD-MOOD", "عود مود - عطر شعر", "عطر شعر", "50 مل", 1000),
    ("LTF-VELVET-OUD", "فلفت عود - عطر شعر", "عطر شعر", "50 مل", 1000),
]


def add():
    database.init()
    con = database.connect()
    added = 0
    for sku, name, kind, size, price in ITEMS:
        # المخزون 100 قيمة مؤقتة للتجربة
        added += con.execute(
            "INSERT OR IGNORE INTO products(sku,name,type,size,image,price,stock,min_qty) "
            "VALUES(?,?,?,?,?,?,100,1)",
            (sku, name, kind, size, f"img/{sku}.webp", price * 100)).rowcount
    # تحديث النسخ السابقة التي أُضيفت بدون حجم
    con.executemany("UPDATE products SET size='100 مل' WHERE sku=? AND size='الحجم غير محدد'",
                    [(i[0],) for i in ITEMS[:4]])
    if added:
        con.executemany("UPDATE products SET active=0 WHERE sku=?", [(d[0],) for d in DEMO])
    con.close()
    print(f"أضيف {added} منتج.")


if __name__ == "__main__":
    add()
