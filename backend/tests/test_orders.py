import pytest
import pytest_asyncio
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import datetime
from app import models, security

@pytest_asyncio.fixture
async def seeded_setup(client: AsyncClient, db: AsyncSession):
    """Seed a product and customer account in the database for order tests."""
    # Create standard internal product
    prod1 = models.Product(
        id="prod-001", name="SEO Guide", description="SEO Guide details", price=47.0,
        category="eBooks", image_url="seo.jpg", download_url="/downloads/seo.pdf",
        is_active=True, source="internal"
    )
    # Create WarriorPlus product
    prod2 = models.Product(
        id="prod-003", name="AI Copywriter", description="AI details", price=37.0,
        category="Courses", image_url="ai.jpg", download_url="/downloads/ai.zip",
        is_active=True, source="warriorplus", warrior_plus_id="wp-abc123"
    )
    # Create customer user
    customer = models.User(
        id="customer-001", email="customer@test.com", name="Alex Rivera",
        password_hash=security.hash_password("Demo123!"), role="customer"
    )
    # Create admin user
    admin = models.User(
        id="admin-001", email="admin@test.com", name="Admin User",
        password_hash=security.hash_password("Admin123!"), role="admin"
    )
    db.add_all([prod1, prod2, customer, admin])
    await db.commit()
        
    # Get tokens
    customer_login = await client.post("/api/v1/auth/login", json={"email": "customer@test.com", "password": "Demo123!"})
    admin_login = await client.post("/api/v1/auth/login", json={"email": "admin@test.com", "password": "Admin123!"})
    
    return {
        "customer_token": customer_login.json()["accessToken"],
        "admin_token": admin_login.json()["accessToken"]
    }

@pytest.mark.asyncio
async def test_checkout_flow(client: AsyncClient, seeded_setup: dict):
    """Test standard Stripe checkout simulation. Verifies order and download link generation."""
    headers = {"Authorization": f"Bearer {seeded_setup['customer_token']}"}
    checkout_payload = {
        "productId": "prod-001",
        "amount": 47.0,
        "source": "stripe"
    }
    response = await client.post("/api/v1/orders", json=checkout_payload, headers=headers)
    assert response.status_code == 201
    
    data = response.json()
    assert data["productId"] == "prod-001"
    assert data["amount"] == 47.0
    assert data["status"] == "completed"
    
    # Verify order is fetched
    orders_res = await client.get("/api/v1/orders", headers=headers)
    assert orders_res.status_code == 200
    assert len(orders_res.json()) == 1
    assert orders_res.json()[0]["productId"] == "prod-001"

@pytest.mark.asyncio
async def test_warriorplus_webhook_success(client: AsyncClient, seeded_setup: dict):
    """Test successful WarriorPlus IPN webhook trigger. Verifies account auto-provisioning and link setup."""
    webhook_payload = {
        "WP_ACTION": "sale",
        "WP_BUYER_EMAIL": "newbuyer@test.com",
        "WP_SALE_AMOUNT": "37.00",
        "WP_SALEID": "WP-SALE-WEBHOOK-TEST",
        "WP_ITEM_NUMBER": "wp-abc123",
        "WP_SECURITYKEY": "sk_test_digivault_demo"
    }
    
    # WarriorPlus webhook endpoint can be POSTed to without authorization header (relying on security key)
    response = await client.post("/api/webhooks/warriorplus", json=webhook_payload)
    assert response.status_code == 200
    
    data = response.json()
    assert data["success"] is True
    assert data["userEmail"] == "newbuyer@test.com"
    assert data["temporaryPassword"] is not None
    
    # Login with provisioned credentials to check if user exists
    login_payload = {
        "email": "newbuyer@test.com",
        "password": data["temporaryPassword"]
    }
    login_res = await client.post("/api/v1/auth/login", json=login_payload)
    assert login_res.status_code == 200
    
    # Verify download access
    user_token = login_res.json()["accessToken"]
    headers = {"Authorization": f"Bearer {user_token}"}
    downloads_res = await client.get("/api/v1/downloads/user", headers=headers)
    assert downloads_res.status_code == 200
    assert len(downloads_res.json()) == 1
    assert downloads_res.json()[0]["productId"] == "prod-003"

@pytest.mark.asyncio
async def test_warriorplus_webhook_invalid_key(client: AsyncClient, seeded_setup: dict):
    """Test that webhooks with an invalid security key are rejected with HTTP 401."""
    webhook_payload = {
        "WP_ACTION": "sale",
        "WP_BUYER_EMAIL": "newbuyer@test.com",
        "WP_SALE_AMOUNT": "37.00",
        "WP_SALEID": "WP-SALE-WEBHOOK-TEST",
        "WP_ITEM_NUMBER": "wp-abc123",
        "WP_SECURITYKEY": "invalid_security_key"
    }
    response = await client.post("/api/webhooks/warriorplus", json=webhook_payload)
    assert response.status_code == 401
