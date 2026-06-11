from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func, and_, desc
from datetime import datetime, timedelta
import uuid
from typing import List, Optional
from app import models, schemas, security

# Helper to generate unique string IDs
def generate_id(prefix: str = "") -> str:
    return f"{prefix}{uuid.uuid4().hex}"

# ── User CRUD ─────────────────────────────────────────
async def get_user_by_id(db: AsyncSession, user_id: str) -> Optional[models.User]:
    result = await db.execute(select(models.User).where(models.User.id == user_id))
    return result.scalars().first()

async def get_user_by_email(db: AsyncSession, email: str) -> Optional[models.User]:
    result = await db.execute(select(models.User).where(func.lower(models.User.email) == email.lower()))
    return result.scalars().first()

async def get_all_users(db: AsyncSession) -> List[models.User]:
    result = await db.execute(select(models.User))
    return list(result.scalars().all())

async def create_user(db: AsyncSession, user_in: schemas.UserCreate, user_id: Optional[str] = None) -> models.User:
    db_user = models.User(
        id=user_id or generate_id("usr_"),
        email=user_in.email.lower(),
        name=user_in.name,
        password_hash=security.hash_password(user_in.password),
        role=user_in.role
    )
    db.add(db_user)
    await db.commit()
    await db.refresh(db_user)
    return db_user

async def update_user(db: AsyncSession, db_user: models.User, user_in: schemas.UserUpdate) -> models.User:
    if user_in.name is not None:
        db_user.name = user_in.name
    if user_in.email is not None:
        db_user.email = user_in.email.lower()
    if user_in.password is not None:
        db_user.password_hash = security.hash_password(user_in.password)
    
    db.add(db_user)
    await db.commit()
    await db.refresh(db_user)
    return db_user

# ── Product CRUD ──────────────────────────────────────
async def get_product_by_id(db: AsyncSession, product_id: str) -> Optional[models.Product]:
    result = await db.execute(select(models.Product).where(models.Product.id == product_id))
    return result.scalars().first()

async def get_all_products(db: AsyncSession, active_only: bool = False) -> List[models.Product]:
    query = select(models.Product)
    if active_only:
        query = query.where(models.Product.is_active == True)
    result = await db.execute(query.order_by(models.Product.created_at.desc()))
    return list(result.scalars().all())

async def create_product(db: AsyncSession, product_in: schemas.ProductCreate, product_id: Optional[str] = None) -> models.Product:
    db_product = models.Product(
        id=product_id or generate_id("prod_"),
        name=product_in.name,
        description=product_in.description,
        price=product_in.price,
        category=product_in.category,
        image_url=product_in.image_url,
        images=product_in.images,
        download_url=product_in.download_url,
        is_active=product_in.is_active,
        source=product_in.source,
        warrior_plus_id=product_in.warrior_plus_id,
        affiliate_link=product_in.affiliate_link,
        jv_page_url=product_in.jv_page_url,
        payment_link=product_in.payment_link
    )
    db.add(db_product)
    await db.commit()
    await db.refresh(db_product)
    return db_product

async def update_product(db: AsyncSession, db_product: models.Product, product_in: schemas.ProductUpdate) -> models.Product:
    update_data = product_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_product, field, value)
    
    db_product.updated_at = datetime.utcnow()
    db.add(db_product)
    await db.commit()
    await db.refresh(db_product)
    return db_product

async def delete_product(db: AsyncSession, db_product: models.Product) -> bool:
    await db.delete(db_product)
    await db.commit()
    return True

# ── Order CRUD ────────────────────────────────────────
async def get_order_by_id(db: AsyncSession, order_id: str) -> Optional[models.Order]:
    result = await db.execute(select(models.Order).where(models.Order.id == order_id))
    return result.scalars().first()

async def get_all_orders(db: AsyncSession) -> List[models.Order]:
    result = await db.execute(
        select(models.Order)
        .order_by(models.Order.created_at.desc())
    )
    return list(result.scalars().all())

async def get_recent_orders(db: AsyncSession, limit: int = 10) -> List[models.Order]:
    result = await db.execute(
        select(models.Order)
        .order_by(models.Order.created_at.desc())
        .limit(limit)
    )
    return list(result.scalars().all())

async def get_orders_by_user(db: AsyncSession, user_id: str) -> List[models.Order]:
    result = await db.execute(
        select(models.Order)
        .where(models.Order.user_id == user_id)
        .order_by(models.Order.created_at.desc())
    )
    return list(result.scalars().all())

async def create_order(db: AsyncSession, order_in: schemas.OrderBase, order_id: Optional[str] = None) -> models.Order:
    db_order = models.Order(
        id=order_id or generate_id("ord_"),
        user_id=order_in.user_id,
        product_id=order_in.product_id,
        amount=order_in.amount,
        status=order_in.status,
        source=order_in.source,
        wp_sale_id=order_in.wp_sale_id,
        buyer_email=order_in.buyer_email
    )
    db.add(db_order)
    await db.commit()
    await db.refresh(db_order)
    return db_order

async def update_order(db: AsyncSession, db_order: models.Order, order_in: schemas.OrderUpdate) -> models.Order:
    if order_in.status is not None:
        db_order.status = order_in.status
    db.add(db_order)
    await db.commit()
    await db.refresh(db_order)
    return db_order

# ── Download Link CRUD ────────────────────────────────
async def get_download_link_by_token(db: AsyncSession, token: str) -> Optional[models.DownloadLink]:
    result = await db.execute(select(models.DownloadLink).where(models.DownloadLink.token == token))
    return result.scalars().first()

async def get_download_links_by_user(db: AsyncSession, user_id: str) -> List[models.DownloadLink]:
    result = await db.execute(
        select(models.DownloadLink)
        .where(models.DownloadLink.user_id == user_id)
    )
    return list(result.scalars().all())

async def create_download_link(db: AsyncSession, link_in: schemas.DownloadLinkBase) -> models.DownloadLink:
    db_link = models.DownloadLink(
        id=generate_id("dl_"),
        order_id=link_in.order_id,
        user_id=link_in.user_id,
        product_id=link_in.product_id,
        token=uuid.uuid4().hex,
        expires_at=link_in.expires_at,
        max_downloads=link_in.max_downloads,
        download_count=0
    )
    db.add(db_link)
    await db.commit()
    await db.refresh(db_link)
    return db_link

async def increment_download_count(db: AsyncSession, db_link: models.DownloadLink) -> models.DownloadLink:
    db_link.download_count += 1
    db.add(db_link)
    await db.commit()
    await db.refresh(db_link)
    return db_link

# ── Webhook Event CRUD ────────────────────────────────
async def log_webhook_event(db: AsyncSession, event_in: schemas.WebhookEventBase) -> models.WebhookEvent:
    db_event = models.WebhookEvent(
        id=generate_id("wh_"),
        source=event_in.source,
        action=event_in.action,
        payload=event_in.payload,
        status=event_in.status,
        message=event_in.message
    )
    db.add(db_event)
    await db.commit()
    await db.refresh(db_event)
    return db_event

async def get_all_webhook_events(db: AsyncSession) -> List[models.WebhookEvent]:
    result = await db.execute(
        select(models.WebhookEvent)
        .order_by(models.WebhookEvent.processed_at.desc())
    )
    return list(result.scalars().all())

# ── Metrics Helper ────────────────────────────────────
async def get_dashboard_metrics(db: AsyncSession) -> schemas.DashboardMetricsResponse:
    # 1. Total Revenue (sum of completed orders amount)
    rev_result = await db.execute(
        select(func.coalesce(func.sum(models.Order.amount), 0.0))
        .where(models.Order.status == "completed")
    )
    total_revenue = rev_result.scalar_one()

    # 2. Total Sales count
    sales_result = await db.execute(
        select(func.count(models.Order.id))
        .where(models.Order.status == "completed")
    )
    total_sales = sales_result.scalar_one()

    # 3. Active Products count
    prod_result = await db.execute(
        select(func.count(models.Product.id))
        .where(models.Product.is_active == True)
    )
    active_products = prod_result.scalar_one()

    # 4. Conversion Rate (Seeded to match frontend default layout, can be dynamically calculated if we track visitor views)
    conversion_rate = 4.8

    return schemas.DashboardMetricsResponse(
        total_revenue=total_revenue,
        total_sales=total_sales,
        active_products=active_products,
        conversion_rate=conversion_rate
    )

async def get_revenue_by_day(db: AsyncSession, days: int = 7) -> List[schemas.RevenueByDayResponse]:
    # Standard query to group completed orders by date for the last N days
    results = []
    # Calculate daily sums in python to avoid timezone database quirks across PostgreSQL drivers
    # and support precise date coverage matching frontend UTC representation
    for i in range(days - 1, -1, -1):
        target_date = datetime.utcnow() - timedelta(days=i)
        date_str = target_date.strftime("%Y-%m-%d")
        
        start_dt = datetime.combine(target_date.date(), datetime.min.time())
        end_dt = datetime.combine(target_date.date(), datetime.max.time())
        
        daily_rev_result = await db.execute(
            select(func.coalesce(func.sum(models.Order.amount), 0.0))
            .where(
                and_(
                    models.Order.status == "completed",
                    models.Order.created_at >= start_dt,
                    models.Order.created_at <= end_dt
                )
            )
        )
        revenue = daily_rev_result.scalar_one()
        results.append(schemas.RevenueByDayResponse(date=date_str, revenue=revenue))
        
    return results
