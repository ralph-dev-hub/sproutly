# Stats Service API Documentation

## Overview

The Stats Service API provides endpoints for retrieving statistical data and performance metrics related to classes and student performance within the Sproutly school management web app. This service is essential for generating insights and analytics that help educators and administrators make informed decisions.

## Base URL

The base URL for all endpoints in the Stats Service API is:

```
https://api.sproutly.com/v1/stats
```

## Endpoints

### 1. Get Class Statistics

- **Endpoint:** `/class-statistics`
- **Method:** `GET`
- **Description:** Retrieves statistical data for all classes, including student counts, average fees, and occupancy rates.

#### Request Parameters

| Parameter      | Type   | Required | Description                          |
|----------------|--------|----------|--------------------------------------|
| `classId`      | string | No       | Filter statistics by specific class. |

#### Response Format

```json
{
  "data": {
    "totalClasses": number,
    "totalStudents": number,
    "averageFees": number,
    "occupancyRate": number,
    "classDetails": [
      {
        "classId": string,
        "className": string,
        "studentCount": number,
        "capacity": number,
        "occupancyPercent": number
      }
    ]
  },
  "message": string
}
```

#### Example Response

```json
{
  "data": {
    "totalClasses": 10,
    "totalStudents": 250,
    "averageFees": 1500,
    "occupancyRate": 80,
    "classDetails": [
      {
        "classId": "1",
        "className": "Grade 1",
        "studentCount": 25,
        "capacity": 30,
        "occupancyPercent": 83
      }
    ]
  },
  "message": "Statistics retrieved successfully."
}
```

### 2. Get Student Performance Metrics

- **Endpoint:** `/student-performance`
- **Method:** `GET`
- **Description:** Retrieves performance metrics for students, including grades and attendance rates.

#### Request Parameters

| Parameter      | Type   | Required | Description                          |
|----------------|--------|----------|--------------------------------------|
| `studentId`    | string | Yes      | The ID of the student to retrieve metrics for. |

#### Response Format

```json
{
  "data": {
    "studentId": string,
    "grades": [
      {
        "subject": string,
        "grade": number
      }
    ],
    "attendanceRate": number
  },
  "message": string
}
```

#### Example Response

```json
{
  "data": {
    "studentId": "12345",
    "grades": [
      {
        "subject": "Math",
        "grade": 85
      },
      {
        "subject": "Science",
        "grade": 90
      }
    ],
    "attendanceRate": 95
  },
  "message": "Performance metrics retrieved successfully."
}
```

## Error Handling

The API returns standard HTTP status codes to indicate the success or failure of an API request. Common error responses include:

- **400 Bad Request:** The request was invalid or cannot be served.
- **404 Not Found:** The requested resource could not be found.
- **500 Internal Server Error:** An error occurred on the server.

## Conclusion

The Stats Service API is a powerful tool for accessing and analyzing educational data within the Sproutly application. By utilizing these endpoints, users can gain valuable insights into class performance and student achievements, facilitating better educational outcomes.