require('./config/env');

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const bodyParser = require('body-parser');
const { connectDB } = require('./config/db.config');
const { notFound, errorMiddleware } = require('./middleware');

const app = express();
const port = process.env.PORT || 4000;
// CORS configuration - Apply BEFORE routes to handle preflight requests
const normalizeOrigin = (value) => value.trim().replace(/\/+$/, '');

const envOrigins = [process.env.FRONTEND_URL, process.env.CORS_ORIGINS]
    .filter(Boolean)
    .flatMap((value) => value.split(','))
    .map(normalizeOrigin)
    .filter(Boolean);

const allowedOrigins = new Set([
    'http://localhost:3000',
    'http://localhost:3001',
    'http://localhost:5173',
    'https://tanapark.vercel.app',
    'https://markospark.vercel.app',
    'https://markosparking.vercel.app',
    'https://enkupark.vercel.app',
    'https://enkuparking.vercel.app',
    ...envOrigins,
]);

const isOriginAllowed = (origin) => {
    if (!origin || process.env.NODE_ENV !== 'production') {
        return true;
    }
    return allowedOrigins.has(normalizeOrigin(origin));
};

const corsOptions = {
    origin: function (origin, callback) {
        if (isOriginAllowed(origin)) {
            return callback(null, true);
        }
        console.warn(`CORS blocked origin: ${origin}`);
        return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    exposedHeaders: ['Content-Range', 'X-Content-Range'],
    optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

// Set body-parser
app.use(bodyParser.urlencoded({ extended: true }))
app.use(bodyParser.json())

// Serve static files (uploaded images)
app.use('/uploads', express.static('uploads'));

// Connect Database (non-blocking - server will start even if DB connection fails)
connectDB().catch(err => {
    console.error('Database connection failed:', err.message);
    console.log('Server will continue to run, but database operations may fail');
});

// Create HTTP server and Socket.IO instance
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: (origin, callback) => {
            if (isOriginAllowed(origin)) {
                return callback(null, true);
            }
            console.warn(`Socket.IO CORS blocked origin: ${origin}`);
            return callback(new Error('Not allowed by CORS'));
        },
        methods: ['GET', 'POST'],
        credentials: true
    }
});

// Make io available in routes
app.set('io', io);

io.on('connection', (socket) => {
    console.log('Socket.IO client connected:', socket.id);

    socket.on('disconnect', () => {
        console.log('Socket.IO client disconnected:', socket.id);
    });
});

app.use(require('./routes'));

app.use(notFound);
app.use(errorMiddleware);
server.listen(port, () => {
    console.log(`Running on http://localhost:${port}`)
})