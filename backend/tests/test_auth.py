import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_signup_success(client: AsyncClient):
    """Test registering a new customer account successfully."""
    payload = {
        "email": "test@example.com",
        "name": "Test User",
        "password": "Password123!",
        "role": "customer"
    }
    response = await client.post("/api/v1/auth/signup", json=payload)
    assert response.status_code == 200
    
    data = response.json()
    assert "accessToken" in data
    assert data["tokenType"] == "bearer"
    assert data["user"]["email"] == "test@example.com"
    assert data["user"]["name"] == "Test User"
    assert data["user"]["role"] == "customer"

@pytest.mark.asyncio
async def test_signup_duplicate_email(client: AsyncClient):
    """Test registering an email that is already registered fails."""
    payload = {
        "email": "test@example.com",
        "name": "Test User",
        "password": "Password123!",
        "role": "customer"
    }
    response1 = await client.post("/api/v1/auth/signup", json=payload)
    assert response1.status_code == 200
    
    response2 = await client.post("/api/v1/auth/signup", json=payload)
    assert response2.status_code == 400
    assert "already exists" in response2.json()["detail"]

@pytest.mark.asyncio
async def test_login_success(client: AsyncClient):
    """Test user login with valid credentials."""
    # First register user
    signup_payload = {
        "email": "login@example.com",
        "name": "Login User",
        "password": "Password123!",
        "role": "customer"
    }
    await client.post("/api/v1/auth/signup", json=signup_payload)
    
    # Login
    login_payload = {
        "email": "login@example.com",
        "password": "Password123!"
    }
    response = await client.post("/api/v1/auth/login", json=login_payload)
    assert response.status_code == 200
    
    data = response.json()
    assert "accessToken" in data
    assert data["user"]["email"] == "login@example.com"

@pytest.mark.asyncio
async def test_login_invalid_credentials(client: AsyncClient):
    """Test user login with invalid password fails."""
    signup_payload = {
        "email": "login@example.com",
        "name": "Login User",
        "password": "Password123!",
        "role": "customer"
    }
    await client.post("/api/v1/auth/signup", json=signup_payload)
    
    # Wrong password
    login_payload = {
        "email": "login@example.com",
        "password": "WrongPassword!"
    }
    response = await client.post("/api/v1/auth/login", json=login_payload)
    assert response.status_code == 401
    assert "Invalid email or password" in response.json()["detail"]

@pytest.mark.asyncio
async def test_get_current_user_profile(client: AsyncClient):
    """Test retrieving user details via authenticated profile endpoint."""
    signup_payload = {
        "email": "profile@example.com",
        "name": "Profile User",
        "password": "Password123!",
        "role": "customer"
    }
    signup_res = await client.post("/api/v1/auth/signup", json=signup_payload)
    token = signup_res.json()["accessToken"]
    
    # Get profile
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.get("/api/v1/auth/me", headers=headers)
    assert response.status_code == 200
    
    data = response.json()
    assert data["email"] == "profile@example.com"
    assert data["name"] == "Profile User"

@pytest.mark.asyncio
async def test_get_profile_unauthorized(client: AsyncClient):
    """Test loading profile without a token fails with HTTP 401."""
    response = await client.get("/api/v1/auth/me")
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_update_profile(client: AsyncClient):
    """Test modifying account information of authenticated user."""
    signup_payload = {
        "email": "update@example.com",
        "name": "Old Name",
        "password": "Password123!",
        "role": "customer"
    }
    signup_res = await client.post("/api/v1/auth/signup", json=signup_payload)
    token = signup_res.json()["accessToken"]
    
    headers = {"Authorization": f"Bearer {token}"}
    update_payload = {
        "name": "New Name",
        "email": "newemail@example.com"
    }
    response = await client.put("/api/v1/auth/me", json=update_payload, headers=headers)
    assert response.status_code == 200
    
    data = response.json()
    assert data["name"] == "New Name"
    assert data["email"] == "newemail@example.com"
