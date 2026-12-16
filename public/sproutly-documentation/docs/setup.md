# Setup Instructions for Sproutly

## Prerequisites

Before setting up the Sproutly school management web app, ensure that you have the following installed on your development machine:

- **Node.js** (version 14 or higher)
- **npm** (Node Package Manager, comes with Node.js)
- **Angular CLI** (version 12 or higher)
- **Git** (for version control)

## Installation Steps

1. **Clone the Repository**

   Open your terminal and run the following command to clone the Sproutly repository:

   ```
   git clone https://github.com/yourusername/sproutly.git
   ```

   Replace `yourusername` with your GitHub username.

2. **Navigate to the Project Directory**

   Change your working directory to the cloned repository:

   ```
   cd sproutly
   ```

3. **Install Dependencies**

   Run the following command to install all necessary dependencies:

   ```
   npm install
   ```

4. **Set Up Environment Variables**

   Create a `.env` file in the root of the project and configure the necessary environment variables. You can use the `.env.example` file as a reference.

5. **Run the Development Server**

   Start the development server by executing:

   ```
   ng serve
   ```

   The application will be available at `http://localhost:4200`.

## Configuration Settings

- Ensure that your database is set up and running. Update the database connection settings in the `.env` file as needed.
- Configure any third-party services (e.g., authentication providers) according to your project requirements.

## Additional Notes

- For detailed information on the application's architecture and features, refer to the respective documentation files in the `docs` directory.
- If you encounter any issues during setup, please consult the [Troubleshooting Guide](troubleshooting.md) for assistance.