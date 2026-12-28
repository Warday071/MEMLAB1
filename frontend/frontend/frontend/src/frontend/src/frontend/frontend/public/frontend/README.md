
# MemLab Frontend

MemLab is an interactive web-based memory management visualiser for Operating Systems.

## Technologies
- React.js
- Vite
- JavaScript
- CSS

## Features
- Memory Allocation: First Fit, Best Fit, Worst Fit and Next Fit
- Paging and Logical Address Translation
- Page Replacement: FIFO, LRU, Optimal and Clock
- Dashboard and simulation visualisation
- Backend API health check

## Requirements
- Node.js 20 or later
- npm

## Installation

Open a terminal inside the frontend folder and run:

```bash
npm install
```

## Configure API

Create a `.env` file using `.env.example` as a template.

Set the backend URL:

```env
VITE_API_URL=http://localhost:5000/api
```

## Run the application

```bash
npm run dev
```

Open the local URL shown in the terminal.

## Production Build

```bash
npm run build
```

## Backend

The frontend expects the MemLab backend to run at:

`http://localhost:5000`

## Project

MemLab – Operating Systems Lab Project  
Course: CC323L
