YouthQit – Complete Platform (Admin • Backend • Mobile)

YouthQit is a full-stack B2B wholesale commerce platform consisting of:

Admin Dashboard – manage products, orders, customers, analytics

Backend API – scalable Node.js backend with authentication, orders, payments

Mobile App – React Native app for end users (buyers)

This repository contains all three parts in a single monorepo-style structure.

📁 Project Structure
youthqit-complete/
├── admin/        # Admin dashboard (React + Vite)
├── backend/      # Backend API (Node.js + Express + MongoDB)
├── mobile/       # Mobile app (React Native)
├── docs/         # Technical documentation
├── README.md
└── .gitignore

🧩 Tech Stack
Admin Dashboard

React + TypeScript

Vite

Redux Toolkit

Modular page-based architecture

Backend

Node.js + Express

MongoDB (Mongoose)

JWT Authentication

Razorpay integration

FCM notifications

Modular controllers & services

Mobile App

React Native (CLI)

TypeScript

Redux Toolkit

React Navigation

iOS & Android support

🚀 Getting Started
Prerequisites

Make sure you have installed:

Node.js (v18+ recommended)

npm or yarn

Git

MongoDB (local or cloud)

Xcode (for iOS)

Android Studio (for Android)

⚙️ Backend Setup
cd backend
npm install


Create .env inside backend/:

PORT=5000
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_secret
RAZORPAY_KEY_ID=your_key
RAZORPAY_KEY_SECRET=your_secret


Run backend:

npm run dev


Backend runs on:

http://localhost:5000

🖥️ Admin Dashboard Setup
cd admin
npm install
npm run dev


Admin app runs on:

http://localhost:5173

📱 Mobile App Setup (React Native)
Install dependencies
cd mobile
npm install

Start Metro bundler
npm start

Run on iOS (macOS only)
cd ios
pod install
cd ..
npx react-native run-ios

Run on Android
npx react-native run-android

🧠 Mobile App Architecture
mobile/src/
├── components/     # Reusable UI components
├── constants/      # Theme, API constants
├── navigation/     # Root, Auth, Main navigators
├── screens/        # App screens (Home, Catalog, Cart, etc.)
├── services/       # API service layer
├── store/          # Redux store & slices
├── types/          # TypeScript types

🔐 Authentication Flow

OTP-based login

JWT tokens

Auth state managed via Redux

Protected routes in backend & mobile app

🛒 Core Features
Admin

Product management

Order management

Customer analytics

Reports & invoices

Mobile

Browse products & categories

Cart & checkout

Orders & invoices

Address management

Profile & authentication

Backend

REST APIs

Admin & user separation

Secure payments

Notifications

📚 Documentation

Additional documentation is available in:

docs/


Includes:

Backend implementation reports

Setup guides

Feature summaries

🧪 Development Notes

This repo intentionally avoids committing:

node_modules

build folders

environment secrets

See .gitignore for full list

🤝 Contribution Guidelines

Fork the repository

Create a feature branch

Commit changes clearly

Open a pull request

See CONTRIBUTING.md for details.

📌 Status

🚧 Active Development

This project is under continuous development.
Mobile navigation and UI refinements are ongoing.

👤 Author

Vansh Jain
Full-stack Developer
YouthQit Platform
