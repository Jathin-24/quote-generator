const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Helper functions
const readQuotes = () => {
    try {
        const data = fs.readFileSync(path.join(__dirname, 'quotes.json'), 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading quotes:', error);
        return [];
    }
};

const readRatings = () => {
    try {
        const data = fs.readFileSync(path.join(__dirname, 'ratings.json'), 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading ratings:', error);
        return {};
    }
};

const writeRatings = (ratings) => {
    try {
        fs.writeFileSync(path.join(__dirname, 'ratings.json'), JSON.stringify(ratings, null, 2));
        return true;
    } catch (error) {
        console.error('Error writing ratings:', error);
        return false;
    }
};

// API Routes

// Get a random quote
app.get('/api/quote', (req, res) => {
    const quotes = readQuotes();
    if (quotes.length === 0) {
        return res.status(500).json({ error: 'No quotes available' });
    }
    
    const randomIndex = Math.floor(Math.random() * quotes.length);
    const quote = quotes[randomIndex];
    
    res.json(quote);
});

// Submit a rating for a quote
app.post('/api/rate', (req, res) => {
    const { quoteId, rating } = req.body;
    
    // Validate input
    if (!quoteId || !rating || rating < 1 || rating > 5) {
        return res.status(400).json({ error: 'Invalid quote ID or rating' });
    }
    
    const ratings = readRatings();
    
    // Initialize quote rating if it doesn't exist
    if (!ratings[quoteId]) {
        ratings[quoteId] = {
            totalRating: 0,
            count: 0,
            average: 0
        };
    }
    
    // Update rating
    ratings[quoteId].totalRating += parseInt(rating);
    ratings[quoteId].count += 1;
    ratings[quoteId].average = (ratings[quoteId].totalRating / ratings[quoteId].count).toFixed(1);
    
    if (writeRatings(ratings)) {
        res.json({ 
            success: true, 
            message: 'Rating submitted successfully',
            newAverage: ratings[quoteId].average
        });
    } else {
        res.status(500).json({ error: 'Failed to save rating' });
    }
});

// Get statistics and top-rated quotes
app.get('/api/stats', (req, res) => {
    const quotes = readQuotes();
    const ratings = readRatings();
    
    // Calculate statistics
    let totalRatings = 0;
    let totalScore = 0;
    
    const quotesWithRatings = [];
    
    for (const [quoteId, ratingData] of Object.entries(ratings)) {
        const quote = quotes.find(q => q.id.toString() === quoteId);
        if (quote) {
            quotesWithRatings.push({
                ...quote,
                average: parseFloat(ratingData.average),
                count: ratingData.count
            });
            totalRatings += ratingData.count;
            totalScore += ratingData.totalRating;
        }
    }
    
    // Sort by average rating (descending) and then by count (descending)
    quotesWithRatings.sort((a, b) => {
        if (b.average !== a.average) {
            return b.average - a.average;
        }
        return b.count - a.count;
    });
    
    // Get top 3
    const topQuotes = quotesWithRatings.slice(0, 3);
    
    // Calculate overall average
    const overallAverage = totalRatings > 0 ? (totalScore / totalRatings).toFixed(1) : 0;
    
    res.json({
        topQuotes,
        totalRatings,
        overallAverage: parseFloat(overallAverage),
        totalQuotes: quotes.length
    });
});

// Serve frontend
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📚 Quote Generator API ready!`);
});
