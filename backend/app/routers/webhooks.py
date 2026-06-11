from fastapi import APIRouter, Depends, HTTPException, status, Request, Form
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import Dict, Any, Optional, List
from datetime import datetime, timedelta
import logging
from app.database import get_db
from app.config import settings
from app import crud, schemas, models, security, dependencies

router = APIRouter(prefix="/webhooks", tags=["webhooks"])
logger = logging.getLogger(__name__)

async def parse_webhook_payload(request: Request) -> Dict[str, str]:
    """Parse incoming request query params, form data, or JSON payload into a dictionary."""
    content_type = request.headers.get("content-type", "")
    payload = {}
    
    # 1. Parse form URL-encoded data (WarriorPlus IPN default)
    if "application/x-www-form-urlencoded" in content_type:
        form_data = await request.form()
        payload = {k: str(v) for k, v in form_data.items()}
    # 2. Parse JSON body (for test clients and simulators)
    elif "application/json" in content_type:
        try:
            json_data = await request.json()
            payload = {str(k): str(v) for k, v in json_data.items()}
        except Exception:
            pass
            
    # 3. Fallback to query params if payload remains empty
    if not payload:
        payload = {k: str(v) for k, v in request.query_params.items()}
        
    return payload

@router.post("/warriorplus")
async def warriorplus_webhook(request: Request, db: AsyncSession = Depends(get_db)):
    """WarriorPlus IPN Webhook endpoint. Authenticates, logs, and provisions customers and order records."""
    payload = await parse_webhook_payload(request)
    
    action = payload.get("WP_ACTION", "")
    buyer_email = payload.get("WP_BUYER_EMAIL", "")
    sale_amount_str = payload.get("WP_SALE_AMOUNT", "0")
    sale_id = payload.get("WP_SALEID", "")
    wp_product_id = payload.get("WP_ITEM_NUMBER", "")
    security_key = payload.get("WP_SECURITYKEY", "")
    
    # Security validation
    if security_key != settings.WARRIORPLUS_SECURITY_KEY:
        error_msg = "Invalid WarriorPlus security key."
        await crud.log_webhook_event(db, event_in=schemas.WebhookEventBase(
            source="warriorplus",
            action=action or "unknown",
            payload=payload,
            status="error",
            message=error_msg
        ))
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=error_msg
        )
        
    # Check if transaction action is supported (only process 'sale' events)
    if action != "sale":
        info_msg = f"Skipped: Action '{action}' is not supported."
        await crud.log_webhook_event(db, event_in=schemas.WebhookEventBase(
            source="warriorplus",
            action=action,
            payload=payload,
            status="success",  # Logged as successful ignore
            message=info_msg
        ))
        return {"success": True, "message": info_msg}
        
    if not buyer_email:
        error_msg = "Webhook payload is missing buyer email."
        await crud.log_webhook_event(db, event_in=schemas.WebhookEventBase(
            source="warriorplus",
            action=action,
            payload=payload,
            status="error",
            message=error_msg
        ))
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=error_msg
        )

    # 1. Resolve product by WarriorPlus ID
    result = await db.execute(
        select(models.Product).where(
            models.Product.source == "warriorplus",
            models.Product.warrior_plus_id == wp_product_id
        )
    )
    product = result.scalars().first()
    
    if not product:
        error_msg = f"No active product found matching WarriorPlus Item Number: {wp_product_id}"
        await crud.log_webhook_event(db, event_in=schemas.WebhookEventBase(
            source="warriorplus",
            action=action,
            payload=payload,
            status="error",
            message=error_msg
        ))
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=error_msg
        )

    # 2. Check and auto-provision user account
    user = await crud.get_user_by_email(db, email=buyer_email)
    temp_password = None
    if not user:
        # Generate a temporary password for new buyer
        temp_password = f"DV_{security.create_access_token(subject=buyer_email)[:8]}"
        user_in = schemas.UserCreate(
            email=buyer_email,
            name=buyer_email.split("@")[0].capitalize(),
            password=temp_password,
            role="customer"
        )
        user = await crud.create_user(db, user_in=user_in)
        logger.info(f"Auto-provisioned account for user {buyer_email} with password {temp_password}")
        
    # 3. Create the order
    try:
        sale_amount = float(sale_amount_str)
    except ValueError:
        sale_amount = product.price
        
    order_in = schemas.OrderBase(
        user_id=user.id,
        product_id=product.id,
        amount=sale_amount,
        status="completed",
        source="warriorplus",
        wp_sale_id=sale_id,
        buyer_email=buyer_email
    )
    order = await crud.create_order(db, order_in=order_in)
    
    # 4. Generate download link
    expires = datetime.utcnow() + timedelta(days=365)
    link_in = schemas.DownloadLinkBase(
        order_id=order.id,
        user_id=user.id,
        product_id=product.id,
        expires_at=expires,
        max_downloads=10
    )
    download_link = await crud.create_download_link(db, link_in=link_in)
    
    # Log successful hook processing
    success_msg = f"Order {order.id} processed for {buyer_email}. Provisioned download token."
    if temp_password:
        success_msg += f" (Temporary Password: {temp_password})"
        
    await crud.log_webhook_event(db, event_in=schemas.WebhookEventBase(
        source="warriorplus",
        action=action,
        payload=payload,
        status="success",
        message=success_msg
    ))
    
    return {
        "success": True, 
        "message": f"Sale processed successfully. User account and download links are ready.",
        "orderId": order.id,
        "userEmail": buyer_email,
        "temporaryPassword": temp_password
    }

@router.get("/events", response_model=List[schemas.WebhookEventResponse])
async def list_webhook_events(
    current_user: dependencies.User = Depends(dependencies.get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    """Retrieve logged webhook transactions. (Admin only)"""
    return await crud.get_all_webhook_events(db)
