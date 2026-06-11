import asyncio
from datetime import datetime, timedelta
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.database import engine, AsyncSessionLocal, Base
from app import models, security

async def seed_data():
    print("Initializing database tables...")
    async with engine.begin() as conn:
        # Create all tables if they don't exist yet
        await conn.run_sync(Base.metadata.create_all)
        
    print("Seeding demo data...")
    async with AsyncSessionLocal() as session:
        # 1. Seed Users
        users_to_seed = [
            {
                "id": "admin-001",
                "email": "admin@digivault.com",
                "name": "DigiVault Admin",
                "password": "Admin123!",
                "role": "admin"
            },
            {
                "id": "customer-001",
                "email": "demo@customer.com",
                "name": "Alex Rivera",
                "password": "Demo123!",
                "role": "customer"
            }
        ]
        
        seeded_users = {}
        for u_data in users_to_seed:
            result = await session.execute(select(models.User).where(models.User.email == u_data["email"]))
            db_user = result.scalars().first()
            if not db_user:
                db_user = models.User(
                    id=u_data["id"],
                    email=u_data["email"],
                    name=u_data["name"],
                    password_hash=security.hash_password(u_data["password"]),
                    role=u_data["role"]
                )
                session.add(db_user)
                print(f"Created user: {db_user.email}")
            seeded_users[u_data["id"]] = db_user
            
        # 2. Seed Products
        products_to_seed = [
            {
                "id": "prod-001",
                "name": "Ultimate SEO Mastery Guide",
                "description": "A comprehensive 200-page guide covering advanced SEO strategies, keyword research frameworks, and link building tactics used by top agencies. Includes templates and checklists.",
                "price": 47.0,
                "category": "eBooks",
                "image_url": "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80",
                "images": [
                    "https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?auto=format&fit=crop&w=800&q=80",
                    "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80"
                ],
                "download_url": "/downloads/seo-mastery-guide.pdf",
                "is_active": True,
                "source": "internal"
            },
            {
                "id": "prod-002",
                "name": "Social Media Automation Toolkit",
                "description": "Pre-built automation templates for scheduling, analytics tracking, and engagement workflows. Compatible with all major social platforms. Set up in under 10 minutes.",
                "price": 67.0,
                "category": "Templates",
                "image_url": "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&w=800&q=80",
                "images": [
                    "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80",
                    "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80"
                ],
                "download_url": "/downloads/social-toolkit.zip",
                "is_active": True,
                "source": "internal"
            },
            {
                "id": "prod-003",
                "name": "AI Copywriting Accelerator",
                "description": "Master AI-powered copywriting with 50+ proven prompt templates, swipe files, and a step-by-step system for creating high-converting sales copy in minutes.",
                "price": 37.0,
                "category": "Courses",
                "image_url": "https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&w=800&q=80",
                "images": [
                    "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=800&q=80",
                    "https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=800&q=80"
                ],
                "download_url": "/downloads/ai-copywriting.zip",
                "is_active": True,
                "source": "warriorplus",
                "warrior_plus_id": "wp-abc123",
                "affiliate_link": "https://warriorplus.com/o2/a/abc123/0",
                "jv_page_url": "https://warriorplus.com/jv/abc123"
            },
            {
                "id": "prod-004",
                "name": "Email Funnel Blueprint",
                "description": "Complete email marketing funnel system with 30 done-for-you email sequences, landing page templates, and split-testing strategies for maximum conversions.",
                "price": 27.0,
                "category": "Templates",
                "image_url": "https://images.unsplash.com/photo-1557200134-90327ee9fafa?auto=format&fit=crop&w=800&q=80",
                "images": [
                    "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80"
                ],
                "download_url": "/downloads/email-funnel.zip",
                "is_active": True,
                "source": "warriorplus",
                "warrior_plus_id": "wp-def456",
                "affiliate_link": "https://warriorplus.com/o2/a/def456/0"
            },
            {
                "id": "prod-005",
                "name": "Video Marketing Masterclass",
                "description": "Learn to create scroll-stopping video content. Covers scripting, shooting, editing, and distribution strategies across YouTube, TikTok, and Instagram Reels.",
                "price": 97.0,
                "category": "Courses",
                "image_url": "https://images.unsplash.com/photo-1626379616459-b2ce1d9decbc?auto=format&fit=crop&w=800&q=80",
                "images": [
                    "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=800&q=80",
                    "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=800&q=80"
                ],
                "download_url": "/downloads/video-masterclass.zip",
                "is_active": True,
                "source": "internal"
            },
            {
                "id": "prod-006",
                "name": "Passive Income WordPress Themes Pack",
                "description": "Collection of 10 premium, conversion-optimized WordPress themes designed for affiliate marketing, digital product sales, and membership sites.",
                "price": 57.0,
                "category": "Software",
                "image_url": "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80",
                "images": [
                    "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80",
                    "https://images.unsplash.com/photo-1581291518655-9523c932ded7?auto=format&fit=crop&w=800&q=80"
                ],
                "download_url": "/downloads/wp-themes.zip",
                "is_active": True,
                "source": "internal"
            }
        ]
        
        seeded_products = {}
        for p_data in products_to_seed:
            result = await session.execute(select(models.Product).where(models.Product.id == p_data["id"]))
            db_prod = result.scalars().first()
            if not db_prod:
                db_prod = models.Product(**p_data)
                session.add(db_prod)
                print(f"Created product: {db_prod.name}")
            seeded_products[p_data["id"]] = db_prod
            
        # 3. Seed Orders & Download Links
        orders_to_seed = [
            {
                "id": "ord-001",
                "user_id": "customer-001",
                "product_id": "prod-001",
                "amount": 47.0,
                "status": "completed",
                "source": "stripe",
                "created_at": datetime.utcnow() - timedelta(days=10)
            },
            {
                "id": "ord-002",
                "user_id": "customer-001",
                "product_id": "prod-003",
                "amount": 37.0,
                "status": "completed",
                "source": "warriorplus",
                "wp_sale_id": "WP-SALE-001",
                "created_at": datetime.utcnow() - timedelta(days=5)
            },
            {
                "id": "ord-003",
                "user_id": "customer-001",
                "product_id": "prod-005",
                "amount": 97.0,
                "status": "completed",
                "source": "stripe",
                "created_at": datetime.utcnow() - timedelta(days=3)
            }
        ]
        
        for o_data in orders_to_seed:
            result = await session.execute(select(models.Order).where(models.Order.id == o_data["id"]))
            db_order = result.scalars().first()
            if not db_order:
                db_order = models.Order(**o_data)
                session.add(db_order)
                print(f"Created order: {db_order.id}")
                
                # Auto-create corresponding download link
                token = f"dl_token_{o_data['id'][-3:]}"
                dl_link = models.DownloadLink(
                    id=f"dl-{o_data['id'][-3:]}",
                    order_id=db_order.id,
                    user_id=db_order.user_id,
                    product_id=db_order.product_id,
                    token=token,
                    expires_at=datetime.utcnow() + timedelta(days=365),
                    download_count=0,
                    max_downloads=10
                )
                session.add(dl_link)
                print(f"Generated download link: {token}")
                
        await session.commit()
        print("Database seeded successfully!")

if __name__ == "__main__":
    asyncio.run(seed_data())
