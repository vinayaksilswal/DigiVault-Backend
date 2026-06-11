from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional
from app.database import get_db
from app import crud, schemas, dependencies

router = APIRouter(prefix="/products", tags=["products"])

@router.get("", response_model=List[schemas.ProductResponse])
async def list_products(
    admin_view: bool = Query(False, description="Set to true to fetch inactive products (Admin only)"),
    db: AsyncSession = Depends(get_db),
    token: Optional[str] = Depends(dependencies.oauth2_scheme)
):
    """Retrieve catalog products. Active-only for consumers, all products for authenticated admins."""
    if admin_view:
        # Require authentication and verify user role is admin
        if not token:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Not authenticated to view administrative catalog."
            )
        current_user = await dependencies.get_current_user(token, db)
        if current_user.role != "admin":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only administrators can request the complete product list."
            )
        return await crud.get_all_products(db, active_only=False)
    
    # Public/Customer view showing only active products
    return await crud.get_all_products(db, active_only=True)

@router.get("/{product_id}", response_model=schemas.ProductResponse)
async def get_product(product_id: str, db: AsyncSession = Depends(get_db)):
    """Retrieve a single product by its ID."""
    product = await crud.get_product_by_id(db, product_id=product_id)
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    return product

@router.post("", response_model=schemas.ProductResponse, status_code=status.HTTP_201_CREATED)
async def create_product(
    product_in: schemas.ProductCreate,
    current_user: dependencies.User = Depends(dependencies.get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    """Create a new product. (Admin only)"""
    return await crud.create_product(db, product_in=product_in)

@router.put("/{product_id}", response_model=schemas.ProductResponse)
async def update_product(
    product_id: str,
    product_in: schemas.ProductUpdate,
    current_user: dependencies.User = Depends(dependencies.get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    """Update a product. (Admin only)"""
    product = await crud.get_product_by_id(db, product_id=product_id)
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    return await crud.update_product(db, db_product=product, product_in=product_in)

@router.delete("/{product_id}", status_code=status.HTTP_200_OK)
async def delete_product(
    product_id: str,
    current_user: dependencies.User = Depends(dependencies.get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    """Delete a product. (Admin only)"""
    product = await crud.get_product_by_id(db, product_id=product_id)
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    success = await crud.delete_product(db, db_product=product)
    return {"success": success, "message": "Product deleted successfully"}
