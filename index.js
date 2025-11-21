// index.js
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

import postRoutes from './src/routes/post.routes.js';
import commentRoutes from './src/routes/comment.routes.js';
import photoRoutes from './src/routes/photo.routes.js';
import authRoutes from './src/routes/auth.routes.js';
import { testConnection } from './src/config/db.js'; // Import the test function
import { errorHandler } from './src/middlewares/errorHandler.middleware.js';
import userRoutes from './src/routes/user.routes.js';
import dotenv from 'dotenv';
dotenv.config();

const app = express();
const port = 3000;
const apiVersion = '/api/v1';
const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:3000';

app.use(helmet());
app.use(
    cors({
        origin: clientOrigin,
        credentials: true,
        optionsSuccessStatus: 200,
    })
);
app.use(express.json());
app.use('/uploads', express.static('uploads'));

const globalLimiter = rateLimit({
    windowMs: (process.env.NODE_ENV === 'production') ? 15 * 60 * 1000 : 1 * 60 * 1000, // 15 minutes in production, 1 minute in development
    max: process.nextTick.RATE_LIMIT || 100,
    standardHeaders: true,
    legacyHeaders: false,
});

app.use(globalLimiter);

const authLimiter = rateLimit({
    windowMs: (process.env.AUTH_RATE_LIMIT_WINDOW || 15) * 60 * 1000,
    max: process.env.RATE_LIMIT_MAX || 100,
    standardHeaders: true,
    legacyHeaders: false,
});

const swaggerDefinition = {
    openapi: '3.0.0',
    info: {
        title: 'Blog API',
        version: '1.0.0',
        description: 'Secured, versioned blog API'
    },
    servers: [
        {
            url: `http://localhost:${port}${apiVersion}`,
            description: 'Local dev'
        }
    ],
    components: {
        securitySchemes: {
            bearerAuth: {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT'
            }
        }
    }
};
const swaggerSpec = swaggerJsdoc({
    swaggerDefinition,
    apis: ['./src/routes/*.routes.js'],
});
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Mount the routes
app.use(`${apiVersion}/auth`, authLimiter, authRoutes);
app.use(`${apiVersion}/posts`, postRoutes);
app.use(`${apiVersion}/users`, userRoutes);
app.use(`${apiVersion}/comments`, commentRoutes);
app.use(`${apiVersion}/photos`, photoRoutes);


// CENTRAL ERROR HANDLER MIDDLEWARE
// This must be the LAST middleware in the chain
app.use(errorHandler);

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
    testConnection(); // Test the database connection on startup
});