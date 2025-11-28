## Sales Management Application

## Description
The Sales Management Application is a comprehensive solution designed to streamline sales processes, manage customer relationships, and generate insightful reports. This application consists of a backend API built with Node.js and Express, and a frontend developed using React.

## View Live At:
https://sales-management-fdf9.onrender.com

## Installation Instructions
To set up the project locally, follow these steps:

1. Clone the repository:

2. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```

3. Install frontend dependencies:
   ```bash
   cd ../frontend
   npm install
   ```

4. Start the backend server:
   ```bash
   cd ../backend
   npm start
   ```

5. Start the frontend application:
   ```bash
   cd ../frontend
   npm run dev
   ```

## Usage
Once the application is running, you can access the frontend at `http://localhost:5173` and interact with the backend API.

## API Endpoints
- **GET /api/sales**: Retrieve a list of sales.
- **POST /api/sales**: Create a new sale.
- **GET /api/sales/:id**: Retrieve a specific sale by ID.
- **PUT /api/sales/:id**: Update a specific sale by ID.
- **DELETE /api/sales/:id**: Delete a specific sale by ID.

## File Structure
```
admark-sales-mgnt-app/
├── backend/                  # Backend API
│   ├── controllers/          # Controllers for handling requests
│   ├── middleware/           # Middleware functions
│   ├── models/               # Database models
│   ├── routes/               # API routes
│   ├── server.js             # Entry point for the backend
│   └── package.json          # Backend dependencies
└── frontend/                 # Frontend application
    ├── src/                  # Source files for the React app
    ├── public/               # Public assets
    ├── package.json          # Frontend dependencies
    └── vite.config.js        # Vite configuration
```

## Contributing
Contributions are welcome! Please submit a pull request or open an issue for any suggestions or improvements.

## License
This project is licensed under the MIT License. See the LICENSE file for more details.
