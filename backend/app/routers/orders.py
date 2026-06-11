from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from typing import List, Optional
from datetime import datetime, timedelta
from app.database import get_db
from app import crud, schemas, dependencies, models

router = APIRouter(prefix="/orders", tags=["orders"])

@router.get("", response_model=List[schemas.OrderPopulatedResponse])
async def list_orders(
    current_user: dependencies.User = Depends(dependencies.get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Retrieve orders. Admin accounts see all orders; customer accounts only see their purchases."""
    if current_user.role == "admin":
        result = await db.execute(
            select(models.Order)
            .options(selectinload(models.Order.product), selectinload(models.Order.user))
            .order_by(models.Order.created_at.desc())
        )
    else:
        result = await db.execute(
            select(models.Order)
            .options(selectinload(models.Order.product), selectinload(models.Order.user))
            .where(models.Order.user_id == current_user.id)
            .order_by(models.Order.created_at.desc())
        )
    return list(result.scalars().all())

@router.get("/recent", response_model=List[schemas.OrderPopulatedResponse])
async def list_recent_orders(
    current_user: dependencies.User = Depends(dependencies.get_current_admin),
    limit: int = Query(10, ge=1, le=100),
    db: AsyncSession = Depends(get_db)
):
    """Retrieve recent orders for admin dashboard. (Admin only)"""
    result = await db.execute(
        select(models.Order)
        .options(selectinload(models.Order.product), selectinload(models.Order.user))
        .order_by(models.Order.created_at.desc())
        .limit(limit)
    )
    return list(result.scalars().all())

@router.post("", response_model=schemas.OrderResponse, status_code=status.HTTP_201_CREATED)
async def checkout_order(
    order_in: schemas.OrderCreate,
    current_user: dependencies.User = Depends(dependencies.get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Simulate a checkout order. Creates a completed transaction and provisions download access."""
    # Verify product exists and is active
    product = await crud.get_product_by_id(db, product_id=order_in.product_id)
    if not product or not product.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Product is not available for purchase."
        )
        
    # Create order mapping
    db_order_in = schemas.OrderBase(
        user_id=current_user.id,
        product_id=product.id,
        amount=order_in.amount,
        status="completed",  # Checkout is instantly completed in this simulator
        source=order_in.source,
        buyer_email=current_user.email
    )
    
    order = await crud.create_order(db, order_in=db_order_in)
    
    # Auto-generate download link for this purchase (expires in 1 year, max 10 downloads)
    expires = datetime.utcnow() + timedelta(days=365)
    link_in = schemas.DownloadLinkBase(
        order_id=order.id,
        user_id=current_user.id,
        product_id=product.id,
        expires_at=expires,
        max_downloads=10
    )
    await crud.create_download_link(db, link_in=link_in)
    
    return order

@router.put("/{order_id}", response_model=schemas.OrderResponse)
async def modify_order(
    order_id: str,
    order_update: schemas.OrderUpdate,
    current_user: dependencies.User = Depends(dependencies.get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    """Modify transaction details or status (e.g. refund/cancel). (Admin only)"""
    order = await crud.get_order_by_id(db, order_id=order_id)
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order transaction not found."
        )
    return await crud.update_order(db, db_order=order, order_in=order_update)

@router.get("/revenue/day", response_model=List[schemas.RevenueByDayResponse])
async def revenue_chart_data(
    days: int = Query(7, ge=1, le=30),
    current_user: dependencies.User = Depends(dependencies.get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    """Retrieve daily revenue stats over the last N days. (Admin only)"""
    return await crud.get_revenue_by_day(db, days=days)

@router.get("/metrics", response_model=schemas.DashboardMetricsResponse)
async def dashboard_metrics(
    current_user: dependencies.User = Depends(dependencies.get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    """Retrieve high-level business analytics. (Admin only)"""
    return await crud.get_dashboard_metrics(db)
