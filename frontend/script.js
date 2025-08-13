// Quote Generator Frontend JavaScript

class QuoteGenerator {
    constructor() {
        this.currentQuote = null;
        this.currentRating = 0;
        this.baseURL = window.location.origin;
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadRandomQuote();
    }

    bindEvents() {
        // Button events
        document.getElementById('next-quote').addEventListener('click', () => {
            this.loadRandomQuote();
        });

        document.getElementById('show-stats').addEventListener('click', () => {
            this.showStats();
        });

        document.getElementById('back-to-quotes').addEventListener('click', () => {
            this.showQuotes();
        });

        // Star rating events
        const stars = document.querySelectorAll('.star');
        stars.forEach(star => {
            star.addEventListener('click', (e) => {
                this.submitRating(parseInt(e.target.dataset.rating));
            });

            star.addEventListener('mouseenter', (e) => {
                this.highlightStars(parseInt(e.target.dataset.rating));
            });
        });

        document.getElementById('star-rating').addEventListener('mouseleave', () => {
            this.highlightStars(0);
        });
    }

    async loadRandomQuote() {
        this.showLoading();
        this.currentRating = 0;
        
        try {
            const response = await fetch(`${this.baseURL}/api/quote`);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const quote = await response.json();
            this.currentQuote = quote;
            this.displayQuote(quote);
        } catch (error) {
            console.error('Error fetching quote:', error);
            this.showError('Failed to load quote. Please try again.');
        }
    }

    showLoading() {
        document.getElementById('loading').style.display = 'block';
        document.getElementById('quote-content').style.display = 'none';
        document.getElementById('rating-section').style.display = 'none';
        
        // Clear rating feedback
        document.getElementById('rating-feedback').textContent = '';
        this.highlightStars(0);
    }

    displayQuote(quote) {
        // Hide loading
        document.getElementById('loading').style.display = 'none';
        
        // Update quote content
        document.getElementById('quote-text').textContent = quote.text;
        document.getElementById('quote-author').textContent = `— ${quote.author}`;
        document.getElementById('quote-category').textContent = quote.category;
        
        // Show quote content and rating section
        document.getElementById('quote-content').style.display = 'block';
        document.getElementById('rating-section').style.display = 'block';
    }

    showError(message) {
        document.getElementById('loading').style.display = 'none';
        document.getElementById('quote-content').style.display = 'none';
        document.getElementById('rating-section').style.display = 'none';
        
        // You could add an error display element to the HTML if needed
        console.error(message);
        alert(message); // Simple error display for now
    }

    highlightStars(rating) {
        const stars = document.querySelectorAll('.star');
        stars.forEach((star, index) => {
            if (index < rating) {
                star.classList.add('active');
            } else {
                star.classList.remove('active');
            }
        });
    }

    async submitRating(rating) {
        if (!this.currentQuote) {
            console.error('No quote loaded');
            return;
        }

        this.currentRating = rating;
        this.highlightStars(rating);

        try {
            const response = await fetch(`${this.baseURL}/api/rate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    quoteId: this.currentQuote.id,
                    rating: rating
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();
            
            if (result.success) {
                const feedback = document.getElementById('rating-feedback');
                feedback.textContent = `✅ Thanks! Your rating: ${rating}/5 (Average: ${result.newAverage}/5)`;
                feedback.classList.add('success');
                
                // Clear feedback after 3 seconds
                setTimeout(() => {
                    feedback.textContent = '';
                    feedback.classList.remove('success');
                }, 3000);
            }
        } catch (error) {
            console.error('Error submitting rating:', error);
            const feedback = document.getElementById('rating-feedback');
            feedback.textContent = '❌ Failed to submit rating. Please try again.';
            feedback.style.color = '#e74c3c';
        }
    }

    async showStats() {
        document.getElementById('quote-section').style.display = 'none';
        document.getElementById('stats-section').style.display = 'block';
        
        try {
            const response = await fetch(`${this.baseURL}/api/stats`);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const stats = await response.json();
            this.displayStats(stats);
        } catch (error) {
            console.error('Error fetching stats:', error);
            this.showStatsError();
        }
    }

    displayStats(stats) {
        // Update stat cards
        document.getElementById('total-quotes').textContent = stats.totalQuotes;
        document.getElementById('total-ratings').textContent = stats.totalRatings;
        document.getElementById('overall-average').textContent = 
            stats.totalRatings > 0 ? `${stats.overallAverage}/5` : '--';

        // Display top quotes
        const topQuotesList = document.getElementById('top-quotes-list');
        
        if (stats.topQuotes && stats.topQuotes.length > 0) {
            topQuotesList.innerHTML = '';
            
            stats.topQuotes.forEach((quote, index) => {
                const quoteElement = document.createElement('div');
                quoteElement.className = 'top-quote-item';
                quoteElement.innerHTML = `
                    <div class="quote">"${quote.text}"</div>
                    <div class="meta">
                        <span>— ${quote.author}</span>
                        <span class="rating">${'★'.repeat(Math.round(quote.average))} ${quote.average}/5 (${quote.count} ${quote.count === 1 ? 'rating' : 'ratings'})</span>
                    </div>
                `;
                topQuotesList.appendChild(quoteElement);
            });
        } else {
            topQuotesList.innerHTML = `
                <div class="empty-stats">
                    <p>No ratings yet! Start rating some quotes to see the top favorites.</p>
                </div>
            `;
        }
    }

    showStatsError() {
        const topQuotesList = document.getElementById('top-quotes-list');
        topQuotesList.innerHTML = `
            <div class="empty-stats">
                <p>Failed to load statistics. Please try again.</p>
            </div>
        `;
        
        // Reset stat cards
        document.getElementById('total-quotes').textContent = '--';
        document.getElementById('total-ratings').textContent = '--';
        document.getElementById('overall-average').textContent = '--';
    }

    showQuotes() {
        document.getElementById('stats-section').style.display = 'none';
        document.getElementById('quote-section').style.display = 'block';
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new QuoteGenerator();
});
