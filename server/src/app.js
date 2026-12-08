import express from 'express';

const app = express();

const PORT = 3000;

app.use(express.json());

app.get('/', (req, res) => {
    res.json({
        message: "Welcome to Volare API"
    });
});

app.get('/health', (req, res) => {
    res.status(200).json({
        status: "OK",
        service: "Velora API",
        version: "1.0.0"
    });
});

app.listen(PORT, () => {
    console.log('Running on port ${PORT}');
});

export default app;