import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import ProductCard from '../components/ProductCard';
import FilterSidebar from '../components/FilterSidebar';
import toast from 'react-hot-toast';

const Shop = () => {
    // All products
    const [products, setProducts] = useState([
        {
            id: 1,
            name: 'Floral Print Maxi Dress',
            brand: 'Fashion Hub',
            price: 2999,
            discounted_price: 1999,
            rating: 4.5,
            rating_count: 120,
            gender: 'Women',
            category: 'Dresses',
            images: ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400']
        },
        {
            id: 2,
            name: 'Cotton Casual Shirt',
            brand: 'Urban Wear',
            price: 1499,
            discounted_price: 999,
            rating: 4.2,
            rating_count: 89,
            gender: 'Men',
            category: 'Shirts',
            images: ['https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=400']
        },
        {
            id: 3,
            name: 'Kids Printed T-Shirt',
            brand: 'Little Star',
            price: 799,
            discounted_price: 499,
            rating: 4.8,
            rating_count: 56,
            gender: 'Kids',
            category: 'T-Shirts',
            images: ['https://images.unsplash.com/photo-1519237433531-1c7fba7b7afe?w=400']
        },
        {
            id: 4,
            name: 'Women Denim Jeans',
            brand: 'Denim Co.',
            price: 2499,
            discounted_price: 1799,
            rating: 4.3,
            rating_count: 234,
            gender: 'Women',
            category: 'Jeans',
            images: ['https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=400']
        },
        {
            id: 5,
            name: 'Men Slim Fit Jeans',
            brand: "Levi's",
            price: 3999,
            discounted_price: 2999,
            rating: 4.6,
            rating_count: 567,
            gender: 'Men',
            category: 'Jeans',
            images: ['https://images.unsplash.com/photo-1555689502-c4b22d76c56f?w=400']
        },
        {
            id: 6,
            name: 'Girls Princess Dress',
            brand: 'Little Angel',
            price: 1299,
            discounted_price: 899,
            rating: 4.9,
            rating_count: 178,
            gender: 'Girls',
            category: 'Dresses',
            images: ['https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?w=400']
        },
        {
            id: 7,
            name: 'Boys Sports Shorts',
            brand: 'Nike',
            price: 999,
            discounted_price: 699,
            rating: 4.4,
            rating_count: 345,
            gender: 'Boys',
            category: 'Shorts',
            images: ['https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400']
        }
    ]);
    
    const [filteredProducts, setFilteredProducts] = useState(products);
    const [filters, setFilters] = useState({
        gender: [],
        priceRange: null,
        ratings: []
    });

    // Apply filters whenever filters change
    useEffect(() => {
        let filtered = [...products];
        
        console.log('=== APPLYING FILTERS ===');
        console.log('Current filters:', filters);
        
        // Filter by Gender
        if (filters.gender && filters.gender.length > 0) {
            filtered = filtered.filter(product => filters.gender.includes(product.gender));
            console.log('Gender filter applied. Products left:', filtered.length);
            console.log('Filtered genders:', filtered.map(p => p.gender));
        }
        
        // Filter by Price
        if (filters.priceRange) {
            filtered = filtered.filter(product => {
                const price = product.discounted_price || product.price;
                const inRange = price >= filters.priceRange.min && price <= filters.priceRange.max;
                return inRange;
            });
            console.log('Price filter applied. Products left:', filtered.length);
        }
        
        // Filter by Rating
        if (filters.ratings && filters.ratings.length > 0) {
            const maxRating = Math.max(...filters.ratings);
            filtered = filtered.filter(product => product.rating >= maxRating);
            console.log('Rating filter applied. Products left:', filtered.length);
        }
        
        console.log('Final filtered products:', filtered.map(p => p.name));
        setFilteredProducts(filtered);
        
    }, [filters, products]);

    const handleFilterChange = (type, value) => {
        console.log('handleFilterChange called:', type, value);
        
        if (type === 'clear') {
            setFilters({
                gender: [],
                priceRange: null,
                ratings: []
            });
            return;
        }
        
        if (type === 'gender') {
            setFilters(prev => ({ ...prev, gender: value }));
        }
        
        if (type === 'price') {
            setFilters(prev => ({ ...prev, priceRange: value }));
        }
        
        if (type === 'rating') {
            setFilters(prev => ({ ...prev, ratings: value }));
        }
    };

    const handleAddToCart = (product) => {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const existing = cart.find(item => item.id === product.id);
        
        if (existing) {
            existing.quantity += 1;
        } else {
            cart.push({ ...product, quantity: 1 });
        }
        
        localStorage.setItem('cart', JSON.stringify(cart));
        toast.success(`${product.name} added to cart!`);
    };

    const handleAddToWishlist = (productId) => {
        toast.success('Added to wishlist!');
    };

    const activeFilterCount = () => {
        let count = 0;
        if (filters.gender) count += filters.gender.length;
        if (filters.priceRange) count += 1;
        if (filters.ratings) count += filters.ratings.length;
        return count;
    };

    return (
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '100px 20px 40px' }}>
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ marginBottom: '30px' }}
            >
                <h1 style={{ fontSize: '2rem', marginBottom: '10px' }}>Shop Collection</h1>
                <p style={{ color: '#666' }}>Explore our latest fashion collection</p>
            </motion.div>

            <div style={{ display: 'flex', gap: '30px', flexWrap: 'wrap' }}>
                <FilterSidebar filters={filters} onFilterChange={handleFilterChange} />
                
                <div style={{ flex: 1, minWidth: '300px' }}>
                    {/* Results Header */}
                    <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center',
                        marginBottom: '20px',
                        padding: '15px',
                        background: 'white',
                        borderRadius: '8px',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                        flexWrap: 'wrap',
                        gap: '10px'
                    }}>
                        <div>
                            <span style={{ fontWeight: 'bold' }}>{filteredProducts.length}</span> products found
                            {activeFilterCount() > 0 && (
                                <span style={{ marginLeft: '10px', fontSize: '14px', color: '#666' }}>
                                    ({activeFilterCount()} filters active)
                                </span>
                            )}
                        </div>
                        
                        {activeFilterCount() > 0 && (
                            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                {filters.gender?.map(g => (
                                    <span key={g} style={{
                                        background: '#e0e0e0',
                                        padding: '4px 10px',
                                        borderRadius: '20px',
                                        fontSize: '12px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '5px'
                                    }}>
                                        {g}
                                        <button
                                            onClick={() => {
                                                const newGenders = filters.gender.filter(genre => genre !== g);
                                                handleFilterChange('gender', newGenders);
                                            }}
                                            style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                                        >
                                            ×
                                        </button>
                                    </span>
                                ))}
                                {filters.priceRange && (
                                    <span style={{
                                        background: '#e0e0e0',
                                        padding: '4px 10px',
                                        borderRadius: '20px',
                                        fontSize: '12px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '5px'
                                    }}>
                                        Price: {filters.priceRange.label}
                                        <button
                                            onClick={() => handleFilterChange('price', null)}
                                            style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                                        >
                                            ×
                                        </button>
                                    </span>
                                )}
                                {filters.ratings?.map(r => (
                                    <span key={r} style={{
                                        background: '#e0e0e0',
                                        padding: '4px 10px',
                                        borderRadius: '20px',
                                        fontSize: '12px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '5px'
                                    }}>
                                        {r}+ Stars
                                        <button
                                            onClick={() => {
                                                const newRatings = filters.ratings.filter(rating => rating !== r);
                                                handleFilterChange('rating', newRatings);
                                            }}
                                            style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                                        >
                                            ×
                                        </button>
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Product Grid */}
                    {filteredProducts.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '50px', background: 'white', borderRadius: '12px' }}>
                            <h3>No products found</h3>
                            <p style={{ color: '#666', marginTop: '10px' }}>Try adjusting your filters</p>
                            <button
                                onClick={() => handleFilterChange('clear', null)}
                                style={{
                                    marginTop: '20px',
                                    padding: '10px 20px',
                                    background: '#6C63FF',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    cursor: 'pointer'
                                }}
                            >
                                Clear All Filters
                            </button>
                        </div>
                    ) : (
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                            gap: '25px'
                        }}>
                            {filteredProducts.map((product) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                    onAddToCart={handleAddToCart}
                                    onAddToWishlist={handleAddToWishlist}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Shop;
