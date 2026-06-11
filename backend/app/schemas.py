from pydantic import BaseModel, ConfigDict, EmailStr, Field
from pydantic.alias_generators import to_camel
from datetime import datetime
from typing import List, Optional, Any

# Base model with automated camelCase conversion for frontend compatibility
class CamelModel(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        from_attributes=True
    )

# ── Auth & User Schemas ────────────────────────────────
class UserBase(CamelModel):
    email: EmailStr
    name: str
    role: str = "customer"

class UserCreate(UserBase):
    password: str

class UserUpdate(CamelModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    password: Optional[str] = None

class UserResponse(UserBase):
    id: str
    created_at: datetime

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(CamelModel):
    access_token: str
    token_type: str
    user: UserResponse

class TokenData(CamelModel):
    user_id: Optional[str] = None
    role: Optional[str] = None

class ResetPasswordRequest(CamelModel):
    email: EmailStr

# ── Product Schemas ────────────────────────────────────
class ProductBase(CamelModel):
    name: str
    description: str
    price: float
    category: str
    image_url: str
    images: Optional[List[str]] = None
    download_url: str
    is_active: bool = True
    source: str = "internal"
    warrior_plus_id: Optional[str] = None
    affiliate_link: Optional[str] = None
    jv_page_url: Optional[str] = None
    payment_link: Optional[str] = None

class ProductCreate(ProductBase):
    pass

class ProductUpdate(CamelModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    category: Optional[str] = None
    image_url: Optional[str] = None
    images: Optional[List[str]] = None
    download_url: Optional[str] = None
    is_active: Optional[bool] = None
    source: Optional[str] = None
    warrior_plus_id: Optional[str] = None
    affiliate_link: Optional[str] = None
    jv_page_url: Optional[str] = None
    payment_link: Optional[str] = None

class ProductResponse(ProductBase):
    id: str
    created_at: datetime
    updated_at: datetime

# ── Order Schemas ──────────────────────────────────────
class OrderBase(CamelModel):
    user_id: str
    product_id: str
    amount: float
    status: str = "pending"
    source: str = "stripe"
    wp_sale_id: Optional[str] = None
    buyer_email: Optional[str] = None

class OrderCreate(CamelModel):
    # Used when checking out from frontend
    product_id: str
    amount: float
    source: str = "stripe"

class OrderUpdate(CamelModel):
    status: Optional[str] = None

class OrderResponse(OrderBase):
    id: str
    created_at: datetime

# Populated structures to avoid frontend double-fetching
class OrderPopulatedResponse(OrderResponse):
    product: Optional[ProductResponse] = None
    user: Optional[UserResponse] = None

# ── Download Link Schemas ─────────────────────────────
class DownloadLinkBase(CamelModel):
    order_id: str
    user_id: str
    product_id: str
    expires_at: datetime
    max_downloads: int = 10

class DownloadLinkResponse(DownloadLinkBase):
    id: str
    token: str
    download_count: int

class DownloadLinkPopulatedResponse(DownloadLinkResponse):
    product: Optional[ProductResponse] = None

# ── Webhook Event Schemas ─────────────────────────────
class WebhookEventBase(CamelModel):
    source: str
    action: str
    payload: dict
    status: str
    message: Optional[str] = None

class WebhookEventResponse(WebhookEventBase):
    id: str
    processed_at: datetime

# ── Metrics Schemas ────────────────────────────────────
class DashboardMetricsResponse(CamelModel):
    total_revenue: float
    total_sales: int
    active_products: int
    conversion_rate: float

class RevenueByDayResponse(CamelModel):
    date: str
    revenue: float
