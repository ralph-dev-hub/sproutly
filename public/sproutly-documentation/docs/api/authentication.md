# Authentication API Documentation

## Overview

The Authentication API provides endpoints for user authentication, allowing users to securely log in, log out, and manage their sessions within the Sproutly school management web app. This API ensures that user data is protected and that only authorized users can access certain functionalities of the application.

## Base URL

All endpoints are accessed via the following base URL:

```
https://api.sproutly.com/auth
```

## Endpoints

### 1. Login

- **Endpoint:** `/login`
- **Method:** POST
- **Description:** Authenticates a user and returns a session token.

#### Request

- **Headers:**
  - `Content-Type: application/json`
  
- **Body:**
  ```json
  {
    "username": "user@example.com",
    "password": "yourpassword"
  }
  ```

#### Response

- **Status Code:** 200 OK
- **Body:**
  ```json
  {
    "token": "your_jwt_token",
    "expiresIn": 3600
  }
  ```

### 2. Logout

- **Endpoint:** `/logout`
- **Method:** POST
- **Description:** Logs out the user and invalidates the session token.

#### Request

- **Headers:**
  - `Authorization: Bearer your_jwt_token`
  - `Content-Type: application/json`

#### Response

- **Status Code:** 204 No Content

### 3. Refresh Token

- **Endpoint:** `/refresh`
- **Method:** POST
- **Description:** Refreshes the session token to extend the user's session.

#### Request

- **Headers:**
  - `Authorization: Bearer your_jwt_token`
  - `Content-Type: application/json`

#### Response

- **Status Code:** 200 OK
- **Body:**
  ```json
  {
    "token": "new_jwt_token",
    "expiresIn": 3600
  }
  ```

## Error Handling

The API returns standard HTTP status codes to indicate the success or failure of requests. Common error responses include:

- **400 Bad Request:** Invalid input data.
- **401 Unauthorized:** Invalid credentials or token.
- **403 Forbidden:** User does not have permission to access the resource.
- **404 Not Found:** Endpoint does not exist.
- **500 Internal Server Error:** An unexpected error occurred on the server.

## Security

All requests to the Authentication API must be made over HTTPS to ensure the security of user credentials and session tokens.