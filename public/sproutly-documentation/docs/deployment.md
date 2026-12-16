# Deployment Documentation for Sproutly

## Overview

This document provides guidelines for deploying the Sproutly school management web application to a production environment. It covers server requirements, deployment steps, and environment configurations necessary for a successful deployment.

## Server Requirements

Before deploying the application, ensure that your server meets the following requirements:

- **Operating System**: Linux (Ubuntu preferred) or Windows Server
- **Node.js**: Version 14.x or higher
- **NPM**: Version 6.x or higher
- **Database**: MongoDB or PostgreSQL (version 12 or higher)
- **Web Server**: Nginx or Apache (for serving the application)
- **SSL Certificate**: For secure HTTPS connections (recommended)

## Deployment Steps

1. **Clone the Repository**
   Clone the Sproutly repository from GitHub to your server:
   ```
   git clone https://github.com/yourusername/sproutly.git
   cd sproutly
   ```

2. **Install Dependencies**
   Navigate to the project directory and install the required dependencies:
   ```
   npm install
   ```

3. **Configure Environment Variables**
   Create a `.env` file in the root of the project and configure the necessary environment variables:
   ```
   DATABASE_URL=mongodb://localhost:27017/sproutly
   PORT=3000
   JWT_SECRET=your_jwt_secret
   ```

4. **Build the Application**
   Build the application for production:
   ```
   npm run build
   ```

5. **Start the Application**
   Start the application using a process manager like PM2 or directly with Node.js:
   ```
   npm start
   ```
   Or using PM2:
   ```
   pm2 start dist/main.js --name sproutly
   ```

6. **Configure the Web Server**
   Set up Nginx or Apache to serve the application. Below is a sample Nginx configuration:
   ```
   server {
       listen 80;
       server_name yourdomain.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

7. **Enable HTTPS (Optional but Recommended)**
   Obtain an SSL certificate and configure your web server to use HTTPS.

## Environment Configurations

Ensure that the following configurations are set correctly in your environment:

- **Database Connection**: Verify that the application can connect to the database specified in the `DATABASE_URL`.
- **CORS Settings**: If your application will be accessed from different domains, configure CORS settings appropriately.
- **Logging**: Set up logging to monitor application performance and errors.

## Conclusion

Following these guidelines will help you successfully deploy the Sproutly school management web application to a production environment. For further assistance, refer to the troubleshooting documentation or contact the support team.