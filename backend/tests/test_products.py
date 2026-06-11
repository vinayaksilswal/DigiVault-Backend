import pytest
import pytest_asyncio
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession
from app import models, security

@pytest_asyncio.fixture
async def admin_token(client: AsyncClient, db: AsyncSession) -> str:
    """Fixture to register an admin user and return their access token."""
    admin_user = models.User(
        id="admin-test-01",
        email="admin@test.com",
        name="Admin Test",
        password_hash=security.hash_password("AdminPass123!"),
        role="admin"
    )
    db.add(admin_user)
    await db.commit()
        
    login_payload = {
        "email": "admin@test.com",
        "password": "AdminPass123!"
    }
    response = await client.post("/api/v1/auth/login", json=login_payload)
    return response.json()["accessToken"]

@pytest_asyncio.fixture
async def customer_token(client: AsyncClient, db: AsyncSession) -> str:
    """Fixture to register a customer user and return their access token."""
    signup_payload = {
        "email": "customer@test.com",
        "name": "Customer Test",
        "password": "CustomerPass123!",
        "role": "customer"
    }
    response = await client.post("/api/v1/auth/signup", json=signup_payload)
    return response.json()["accessToken"]

@pytest.mark.asyncio
async def test_create_product_as_admin(client: AsyncClient, admin_token: str):
    """Test creating a new digital product succeeds when requested by an admin."""
    product_payload = {
        "name": "Admin Product",
        "description": "Created for testing",
        "price": 19.99,
        "category": "eBooks",
        "imageUrl": "http://image.com/img.jpg",
        "downloadUrl": "/downloads/guide.pdf",
        "isActive": True,
        "source": "internal"
    }
    headers = {"Authorization": f"Bearer {admin_token}"}
    response = await client.post("/api/v1/products", json=product_payload, headers=headers)
    assert response.status_code == 201
    
    data = response.json()
    assert data["name"] == "Admin Product"
    assert data["price"] == 19.99
    assert data["source"] == "internal"
    assert "id" in data

@pytest.mark.asyncio
async def test_create_product_as_customer_denied(client: AsyncClient, customer_token: str):
    """Test creating a new digital product fails with HTTP 403 when requested by a customer."""
    product_payload = {
        "name": "Customer Product",
        "description": "Testing permissions",
        "price": 10.00,
        "category": "Software",
        "imageUrl": "http://image.com/img.jpg",
        "downloadUrl": "/downloads/app.zip"
    }
    headers = {"Authorization": f"Bearer {customer_token}"}
    response = await client.post("/api/v1/products", json=product_payload, headers=headers)
    assert response.status_code == 403

@pytest.mark.asyncio
async def test_list_products_visibility(client: AsyncClient, admin_token: str, db: AsyncSession):
    """Test standard public/customer retrieval and admin filtering controls."""
    # Seed active and inactive products using db fixture session
    active_prod = models.Product(
        id="p-active", name="Active Product", description="visible", price=5.0,
        category="Templates", image_url="img.jpg", download_url="doc.zip", is_active=True
    )
    inactive_prod = models.Product(
        id="p-inactive", name="Inactive Product", description="hidden", price=15.0,
        category="Software", image_url="img.jpg", download_url="doc.zip", is_active=False
    )
    db.add_all([active_prod, inactive_prod])
    await db.commit()
        
    # Public view
    pub_res = await client.get("/api/v1/products")
    assert pub_res.status_code == 200
    pub_data = pub_res.json()
    assert len(pub_data) == 1
    assert pub_data[0]["id"] == "p-active"
    
    # Admin view
    headers = {"Authorization": f"Bearer {admin_token}"}
    admin_res = await client.get("/api/v1/products?admin_view=true", headers=headers)
    assert admin_res.status_code == 200
    admin_data = admin_res.json()
    assert len(admin_data) == 2
