import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import ProductCard from '../components/ProductCard';
import toast from 'react-hot-toast';

const CategoryPage = () => {
    const { gender, category } = useParams();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchProducts();
    }, [gender, category]);

    // CORRECT URL - uses port 5000 for backend
    const fetchProducts = async () => {
        setLoading(true);
        setError(null);
        
        try {
            const url = `http://localhost:5002/api/products/category/${gender}/${category}`;
            console.log('Fetching:', url);
            
            const response = await axios.get(url);
            console.log('Response:', response.data);
            
            if (response.data.success) {
                setProducts(response.data.products);
                console.log('Products loaded:', response.data.products.length);
            } else {
                setError('Failed to load products');
            }
        } catch (err) {
            console.error('Error:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleAddToCart = (product) => {
        let cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const existing = cart.find(item => item.id === product.id);
        if (existing) {
            existing.quantity += 1;
        } else {
            cart.push({ ...product, quantity: 1 });
        }
        localStorage.setItem('cart', JSON.stringify(cart));
        toast.success(`${product.name} added to cart!`);
    };

    const getTitle = () => {
        const titles = {
            'dresses-tunics': 'Dresses & Tunics',
            'tops-kurtis': 'Tops & Kurtis',
            'kurtis-suits': 'Kurtis & Suits',
            'shirts-jeans': 'Shirts & Jeans',
            'tshirts-shorts': 'T-Shirts & Shorts',
            'kurtas-pajama': 'Kurtas & Pajama'
        };
        const genderName = gender ? gender.charAt(0).toUpperCase() + gender.slice(1) : '';
        const categoryName = titles[category] || category;
        return `${genderName} ${categoryName}`;
    };

    if (loading) {
        return (
            <div style={{ padding: '100px', textAlign: 'center' }}>
                <div>Loading products...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div style={{ padding: '100px', textAlign: 'center' }}>
                <h2>Error loading products</h2>
                <p>{error}</p>
                <button onClick={() => window.location.href = '/shop'}>
                    Go Back to Shop
                </button>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '100px 20px 40px' }}>
            <Link to="/shop" style={{ color: '#666', textDecoration: 'none' }}>
                ? Back to Shop
            </Link>
            
            <h1 style={{ marginTop: '20px', marginBottom: '10px' }}>{getTitle()}</h1>
            <p style={{ color: '#666', marginBottom: '30px' }}>
                {products.length} {products.length === 1 ? 'product' : 'products'} found
            </p>

            {products.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '80px', background: '#f9f9f9', borderRadius: '12px' }}>
                    <h2>No products found in this category</h2>
                    <p>Products will be added soon. Please check back later!</p>
                    <Link to="/shop">
                        <button style={{ marginTop: '20px', padding: '12px 24px', background: '#6C63FF', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
                            Browse All Products
                        </button>
                    </Link>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '25px' }}>
                    {products.map(product => (
                        <ProductCard 
                            key={product.id} 
                            product={product} 
                            onAddToCart={handleAddToCart} 
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default CategoryPage;
