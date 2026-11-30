# 📝 MERN Note

A full-stack note-taking web application built with the **MERN stack** (MongoDB, Express.js, React, Node.js). MERN Note enables users to securely create, organize, edit, and manage personal notes in real time with a clean, responsive interface.

---

## ✨ Features

- **User Authentication & Authorization:** Secure signup, login, and session persistence using JWT (JSON Web Tokens) and password hashing (`bcryptjs`).
- **Full CRUD Note Management:** Create, read, update, and delete notes seamlessly.
- **Tagging & Categorization:** Organize notes by category or custom tags for quick retrieval.
- **Instant Search & Filtering:** Quickly filter notes by title, content, or tags.
- **Responsive UI:** Built with modern React and styled for desktop, tablet, and mobile screens.
- **Automated CI/CD Deployment:** Continuous deployment pipeline integrated with GitHub and Vercel.

---

## 🛠️ Tech Stack

### Frontend
- **React** (Vite / React Hooks)
- **React Router** for client-side navigation
- **Axios / Fetch API** for RESTful API communication
- **CSS / Tailwind CSS** for responsive styling

### Backend
- **Node.js & Express.js** for REST API architecture
- **MongoDB & Mongoose** for schema modeling and cloud database storage
- **JSON Web Token (JWT) & bcryptjs** for authentication and security
- **CORS & dotenv** for cross-origin configuration and environment management

### Deployment & DevOps
- **GitHub** for version control
- **Vercel** for automated CI/CD builds and hosting

---

## 📁 Project Structure

```text
mernnote/
├── client/                 # Frontend React application
│   ├── public/             # Static assets & favicon
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── context/        # Global state / Auth context
│   │   ├── pages/          # Application views (Login, Register, Dashboard)
│   │   └── App.jsx         # Main React root component
│   └── package.json
├── server/                 # Backend Node.js / Express API
│   ├── config/             # Database connection setup
│   ├── controllers/        # Route business logic
│   ├── middleware/         # JWT auth & error handling middleware
│   ├── models/             # Mongoose schemas (User, Note)
│   ├── routes/             # API endpoints
│   └── server.js           # Express server entry point
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account or local MongoDB instance
- Git

### 1. Clone the Repository
```bash
git clone https://github.com/victoryyadav16/mernnote.git
cd mernnote
```

### 2. Backend Setup
Navigate to the backend folder (or root if single-repo structure) and install dependencies:
```bash
cd server
npm install
```

Create a `.env` file in the `server/` directory and configure the following variables:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_jwt_key
NODE_ENV=development
```

Start the backend server:
```bash
npm run dev
```

### 3. Frontend Setup
Open a new terminal, navigate to the frontend directory, and install dependencies:
```bash
cd client
npm install
```

Create a `.env` file in the `client/` directory:
```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend development server:
```bash
npm run dev
```

---

## 🔌 Core API Endpoints

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `POST` | `/api/auth/register` | Register a new user account | No |
| `POST` | `/api/auth/login` | Authenticate user & return JWT | No |
| `GET` | `/api/notes` | Fetch all notes for logged-in user | Yes |
| `POST` | `/api/notes` | Create a new note | Yes |
| `PUT` | `/api/notes/:id` | Update an existing note | Yes |
| `DELETE` | `/api/notes/:id` | Delete a specific note | Yes |

---

## 🌐 Deployment

This repository is connected to **Vercel** for continuous integration and deployment. Any commit pushed to the `main` branch automatically triggers a build and deploys the updated application to production.

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
