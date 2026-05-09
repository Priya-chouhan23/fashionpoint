import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ProductCard from '../components/ProductCard';
import toast from 'react-hot-toast';

const Shop = () => {
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedGender, setSelectedGender] = useState([]);
    const [priceRange, setPriceRange] = useState(null);

    const priceRanges = [
        { label: 'Under ₹500', min: 0, max: 500 },
        { label: '₹500 - ₹1000', min: 500, max: 1000 },
        { label: '₹1000 - ₹2000', min: 1000, max: 2000 },
        { label: '₹2000 - ₹5000', min: 2000, max: 5000 },
        { label: 'Above ₹5000', min: 5000, max: 100000 }
    ];

    useEffect(() => {
        fetchProducts();
    }, []);

    useEffect(() => {
        applyFilters();
    }, [products, selectedGender, priceRange]);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const response = await axios.get('http://localhost:5002/api/products');
            if (response.data.success) {
                setProducts(response.data.products);
                setFilteredProducts(response.data.products);
            }
        } catch (error) {
            console.error('Error:', error);
            toast.error('Failed to load products');
        } finally {
            setLoading(false);
        }
    };

    const applyFilters = () => {
        let filtered = [...products];
        
        // Apply gender filter
        if (selectedGender.length > 0) {
            filtered = filtered.filter(p => selectedGender.includes(p.gender));
            console.log('Gender filter:', selectedGender, 'Found:', filtered.length);
        }
        
        // Apply price filter
        if (priceRange) {
            filtered = filtered.filter(p => {
                const price = p.discounted_price || p.price;
                return price >= priceRange.min && price <= priceRange.max;
            });
        }
        
        setFilteredProducts(filtered);
    };

    const handleGenderChange = (gender) => {
        setSelectedGender(prev => {
            if (prev.includes(gender)) {
                return prev.filter(g => g !== gender);
            } else {
                return [...prev, gender];
            }
        });
    };

    const clearFilters = () => {
        setSelectedGender([]);
        setPriceRange(null);
    };

    if (loading) {
        return <div style={{ padding: '100px', textAlign: 'center' }}>Loading products...</div>;
    }

    return (
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '100px 20px 40px', display: 'flex', gap: '30px' }}>
            {/* Sidebar Filters */}
            <div style={{ width: '280px', background: 'white', padding: '20px', borderRadius: '12px', height: 'fit-content' }}>
                <h3>Filters</h3>
                
                <div style={{ marginBottom: '20px' }}>
                    <h4>Gender</h4>
                    {['Men', 'Women', 'Kids', 'Girls', 'Boys'].map(gender => (
                        <label key={gender} style={{ display: 'block', margin: '10px 0', cursor: 'pointer' }}>
                            <input
                                type="checkbox"
                                checked={selectedGender.includes(gender)}
                                onChange={() => handleGenderChange(gender)}
                                style={{ marginRight: '8px' }}
                            />
                            {gender}
                        </label>
                    ))}
                </div>

                <div style={{ marginBottom: '20px' }}>
                    <h4>Price</h4>
                    {priceRanges.map(range => (
                        <label key={range.label} style={{ display: 'block', margin: '10px 0', cursor: 'pointer' }}>
                            <input
                                type="radio"
                                name="price"
                                checked={priceRange?.label === range.label}
                                onChange={() => setPriceRange(range)}
                                style={{ marginRight: '8px' }}
                            />
                            {range.label}
                        </label>
                    ))}
                </div>

                {(selectedGender.length > 0 || priceRange) && (
                    <button onClick={clearFilters} style={{ width: '100%', padding: '10px', background: '#FF476C', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
                        Clear All
                    </button>
                )}
            </div>

            {/* Products Grid */}
            <div style={{ flex: 1 }}>
                <div style={{ marginBottom: '20px', padding: '10px', background: '#f5f5f5', borderRadius: '8px' }}>
                    <strong>{filteredProducts.length}</strong> products found
                    {selectedGender.length > 0 && <span style={{ marginLeft: '10px' }}>| Gender: {selectedGender.join(', ')}</span>}
                    {priceRange && <span style={{ marginLeft: '10px' }}>| Price: {priceRange.label}</span>}
                </div>

                {filteredProducts.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '50px', background: '#f9f9f9', borderRadius: '12px' }}>
                        <h3>No products found</h3>
                        <button onClick={clearFilters}>Clear Filters</button>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '25px' }}>
                        {filteredProducts.map(product => (
                            <ProductCard key={product.id} product={product} onAddToCart={() => {}} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Shop;
