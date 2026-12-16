# Classes Service API Documentation

## Overview
The Classes Service API provides endpoints for managing class-related data within the Sproutly school management web application. This includes functionalities for creating, updating, retrieving, and deleting classes.

## Base URL
All endpoints are relative to the base URL:
```
https://api.sproutly.com/v1/classes
```

## Endpoints

### 1. Create Class
- **POST** `/`
- **Description**: Creates a new class.
- **Request Body**:
  ```json
  {
    "className": "string",
    "section": "string",
    "fees": "number",
    "code": "string",
    "level": "string",
    "room": "string",
    "studentCount": "number",
    "capacity": "number",
    "scheduleSummary": "string",
    "status": "string"
  }
  ```
- **Response**:
  - **201 Created**
  ```json
  {
    "id": "string",
    "className": "string",
    "section": "string",
    "fees": "number",
    "code": "string",
    "level": "string",
    "room": "string",
    "studentCount": "number",
    "capacity": "number",
    "scheduleSummary": "string",
    "status": "string"
  }
  ```

### 2. Update Class
- **PUT** `/{id}`
- **Description**: Updates an existing class by ID.
- **Request Body**:
  ```json
  {
    "className": "string",
    "section": "string",
    "fees": "number",
    "code": "string",
    "level": "string",
    "room": "string",
    "studentCount": "number",
    "capacity": "number",
    "scheduleSummary": "string",
    "status": "string"
  }
  ```
- **Response**:
  - **200 OK**
  ```json
  {
    "id": "string",
    "className": "string",
    "section": "string",
    "fees": "number",
    "code": "string",
    "level": "string",
    "room": "string",
    "studentCount": "number",
    "capacity": "number",
    "scheduleSummary": "string",
    "status": "string"
  }
  ```

### 3. Get Class
- **GET** `/{id}`
- **Description**: Retrieves a class by ID.
- **Response**:
  - **200 OK**
  ```json
  {
    "id": "string",
    "className": "string",
    "section": "string",
    "fees": "number",
    "code": "string",
    "level": "string",
    "room": "string",
    "studentCount": "number",
    "capacity": "number",
    "scheduleSummary": "string",
    "status": "string"
  }
  ```

### 4. Delete Class
- **DELETE** `/{id}`
- **Description**: Deletes a class by ID.
- **Response**:
  - **204 No Content**

### 5. Get All Classes
- **GET** `/`
- **Description**: Retrieves a list of all classes.
- **Response**:
  - **200 OK**
  ```json
  [
    {
      "id": "string",
      "className": "string",
      "section": "string",
      "fees": "number",
      "code": "string",
      "level": "string",
      "room": "string",
      "studentCount": "number",
      "capacity": "number",
      "scheduleSummary": "string",
      "status": "string"
    }
  ]
  ```

## Error Handling
The API returns standard HTTP status codes to indicate the success or failure of an API request. Common error responses include:
- **400 Bad Request**: Invalid input data.
- **404 Not Found**: Class not found.
- **500 Internal Server Error**: An unexpected error occurred on the server.

## Examples
### Create Class Example
```bash
curl -X POST https://api.sproutly.com/v1/classes \
-H "Content-Type: application/json" \
-d '{
  "className": "Mathematics",
  "section": "A",
  "fees": 100,
  "code": "MATH101",
  "level": "Primary (Grades 1–7)",
  "room": "101",
  "studentCount": 30,
  "capacity": 40,
  "scheduleSummary": "Mon–Fri · 08:00–15:00",
  "status": "Active"
}'
```

### Update Class Example
```bash
curl -X PUT https://api.sproutly.com/v1/classes/{id} \
-H "Content-Type: application/json" \
-d '{
  "className": "Advanced Mathematics",
  "section": "A",
  "fees": 150,
  "code": "MATH201",
  "level": "Upper Secondary (Lower/Upper 6)",
  "room": "102",
  "studentCount": 25,
  "capacity": 40,
  "scheduleSummary": "Mon–Fri · 09:00–16:00",
  "status": "Active"
}'
```

This documentation provides a comprehensive overview of the Classes Service API, enabling developers to effectively integrate class management functionalities into their applications.