import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
    FaUser, FaSignOutAlt, FaHome, FaImages, FaCog, 
    FaShoppingCart, FaHeart, FaBars, FaTimes, 
    FaChevronDown, FaShoppingBag, FaTag, FaTshirt 
} from 'react-icons/fa';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const Navbar = () => {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [openDropdown, setOpenDropdown] = useState(null);
    const location = useLocation();
    const navigate = useNavigate();
    const [cartCount, setCartCount] = useState(0);

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        loadCartCount();
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const loadCartCount = () => {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        setCartCount(totalItems);
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        toast.success('Logged out successfully');
        navigate('/login');
    };

    // Navigation items
    const navItems = [
        { to: '/shop', label: 'Shop', icon: FaShoppingBag },
        { to: '/cart', label: 'Cart', icon: FaShoppingCart, badge: cartCount },
        { to: '/wishlist', label: 'Wishlist', icon: FaHeart },
    ];

    // Category dropdowns
    const categories = {
        Women: [
            { name: 'Dresses & Tunics', path: '/category/women-dresses' },
            { name: 'Tops & Kurtis', path: '/category/women-tops' },
            { name: 'Kurtis & Suits', path: '/category/women-kurtis' },
        ],
        Men: [
            { name: 'Shirts & Jeans', path: '/category/men-shirts' },
            { name: 'T-Shirts & Shorts', path: '/category/men-tshirts' },
            { name: 'Kurtas & Pajamas', path: '/category/men-kurtas' },
        ],
        Kids: [
            { name: 'Girls Dresses', path: '/category/girls-dresses' },
            { name: 'Boys T-Shirts', path: '/category/boys-tshirts' },
            { name: 'Shorts & Sets', path: '/category/kids-shorts' },
        ],
    };

    const toggleDropdown = (dropdown) => {
        setOpenDropdown(openDropdown === dropdown ? null : dropdown);
    };

    return (
        <>
            <motion.nav
                initial={{ y: -100 }}
                animate={{ y: 0 }}
                transition={{ duration: 0.5 }}
                style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    zIndex: 1000,
                    background: isScrolled ? 'rgba(255,255,255,0.98)' : 'white',
                    backdropFilter: 'blur(20px)',
                    borderBottom: '1px solid rgba(0,0,0,0.08)',
                    padding: '15px 30px',
                    boxShadow: isScrolled ? '0 2px 10px rgba(0,0,0,0.05)' : 'none',
                }}
            >
                <div style={{
                    maxWidth: '1400px',
                    margin: '0 auto',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                }}>
                    {/* Logo */}
                    <motion.div
                        whileHover={{ scale: 1.02 }}
                        onClick={() => navigate('/shop')}
                        style={{
                            fontSize: '28px',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                        }}
                    >
                        FashionHub
                    </motion.div>

                    {/* Desktop Menu */}
                    <div style={{ 
                        display: 'flex', 
                        gap: '30px', 
                        alignItems: 'center',
                        display: { xs: 'none', md: 'flex' }
                    }}>
                        {/* Category Dropdowns */}
                        <div style={{ position: 'relative' }}>
                            <button
                                onClick={() => toggleDropdown('women')}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '5px',
                                    fontSize: '16px',
                                    fontWeight: openDropdown === 'women' ? 'bold' : 'normal',
                                    color: '#333'
                                }}
                            >
                                Women <FaChevronDown size={12} />
                            </button>
                            {openDropdown === 'women' && (
                                <div style={{
                                    position: 'absolute',
                                    top: '40px',
                                    left: '-20px',
                                    background: 'white',
                                    borderRadius: '12px',
                                    boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                                    padding: '15px 0',
                                    minWidth: '220px',
                                    zIndex: 1001,
                                    border: '1px solid #eee'
                                }}>
                                    {categories.Women.map((item, index) => (
                                        <Link
                                            key={index}
                                            to={item.path}
                                            style={{
                                                display: 'block',
                                                padding: '10px 20px',
                                                textDecoration: 'none',
                                                color: '#333',
                                                transition: 'all 0.2s'
                                            }}
                                            onMouseEnter={(e) => e.target.style.background = '#f5f5f5'}
                                            onMouseLeave={(e) => e.target.style.background = 'white'}
                                            onClick={() => setOpenDropdown(null)}
                                        >
                                            {item.name}
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div style={{ position: 'relative' }}>
                            <button
                                onClick={() => toggleDropdown('men')}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '5px',
                                    fontSize: '16px',
                                    fontWeight: openDropdown === 'men' ? 'bold' : 'normal',
                                    color: '#333'
                                }}
                            >
                                Men <FaChevronDown size={12} />
                            </button>
                            {openDropdown === 'men' && (
                                <div style={{
                                    position: 'absolute',
                                    top: '40px',
                                    left: '-20px',
                                    background: 'white',
                                    borderRadius: '12px',
                                    boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                                    padding: '15px 0',
                                    minWidth: '220px',
                                    zIndex: 1001
                                }}>
                                    {categories.Men.map((item, index) => (
                                        <Link
                                            key={index}
                                            to={item.path}
                                            style={{
                                                display: 'block',
                                                padding: '10px 20px',
                                                textDecoration: 'none',
                                                color: '#333'
                                            }}
                                            onClick={() => setOpenDropdown(null)}
                                        >
                                            {item.name}
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div style={{ position: 'relative' }}>
                            <button
                                onClick={() => toggleDropdown('kids')}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '5px',
                                    fontSize: '16px',
                                    fontWeight: openDropdown === 'kids' ? 'bold' : 'normal',
                                    color: '#333'
                                }}
                            >
                                Kids <FaChevronDown size={12} />
                            </button>
                            {openDropdown === 'kids' && (
                                <div style={{
                                    position: 'absolute',
                                    top: '40px',
                                    left: '-20px',
                                    background: 'white',
                                    borderRadius: '12px',
                                    boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                                    padding: '15px 0',
                                    minWidth: '220px',
                                    zIndex: 1001
                                }}>
                                    {categories.Kids.map((item, index) => (
                                        <Link
                                            key={index}
                                            to={item.path}
                                            style={{
                                                display: 'block',
                                                padding: '10px 20px',
                                                textDecoration: 'none',
                                                color: '#333'
                                            }}
                                            onClick={() => setOpenDropdown(null)}
                                        >
                                            {item.name}
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Navigation Items */}
                        {navItems.map((item) => (
                            <Link key={item.to} to={item.to} style={{ textDecoration: 'none' }}>
                                <motion.div
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        color: location.pathname === item.to ? '#6C63FF' : '#333',
                                        padding: '8px 12px',
                                        borderRadius: '10px',
                                        cursor: 'pointer',
                                        position: 'relative'
                                    }}
                                >
                                    {item.icon && <item.icon size={20} />}
                                    <span>{item.label}</span>
                                    {item.badge > 0 && (
                                        <span style={{
                                            position: 'absolute',
                                            top: '-5px',
                                            right: '-10px',
                                            background: '#FF476C',
                                            color: 'white',
                                            borderRadius: '50%',
                                            width: '18px',
                                            height: '18px',
                                            fontSize: '12px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}>
                                            {item.badge}
                                        </span>
                                    )}
                                </motion.div>
                            </Link>
                        ))}

                        {/* Auth Buttons */}
                        <button
                            onClick={handleLogout}
                            style={{
                                padding: '8px 20px',
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                border: 'none',
                                borderRadius: '10px',
                                color: 'white',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                fontWeight: 'bold'
                            }}
                        >
                            <FaSignOutAlt /> Logout
                        </button>
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        style={{
                            display: { xs: 'block', md: 'none' },
                            background: 'none',
                            border: 'none',
                            fontSize: '24px',
                            cursor: 'pointer'
                        }}
                    >
                        {isMobileMenuOpen ? <FaTimes /> : <FaBars />}
                    </button>
                </div>

                {/* Mobile Menu */}
                {isMobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        style={{
                            marginTop: '20px',
                            paddingTop: '20px',
                            borderTop: '1px solid #eee',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '15px'
                        }}
                    >
                        <Link to="/shop" style={{ textDecoration: 'none', color: '#333' }}>
                            <div style={{ padding: '10px' }}>Shop</div>
                        </Link>
                        <div style={{ padding: '10px' }}>
                            <div style={{ fontWeight: 'bold', marginBottom: '10px' }}>Women</div>
                            {categories.Women.map((item, index) => (
                                <Link key={index} to={item.path} style={{ textDecoration: 'none', color: '#666', display: 'block', padding: '5px 0 5px 15px' }}>
                                    {item.name}
                                </Link>
                            ))}
                        </div>
                        <div style={{ padding: '10px' }}>
                            <div style={{ fontWeight: 'bold', marginBottom: '10px' }}>Men</div>
                            {categories.Men.map((item, index) => (
                                <Link key={index} to={item.path} style={{ textDecoration: 'none', color: '#666', display: 'block', padding: '5px 0 5px 15px' }}>
                                    {item.name}
                                </Link>
                            ))}
                        </div>
                        <div style={{ padding: '10px' }}>
                            <div style={{ fontWeight: 'bold', marginBottom: '10px' }}>Kids</div>
                            {categories.Kids.map((item, index) => (
                                <Link key={index} to={item.path} style={{ textDecoration: 'none', color: '#666', display: 'block', padding: '5px 0 5px 15px' }}>
                                    {item.name}
                                </Link>
                            ))}
                        </div>
                        <Link to="/cart" style={{ textDecoration: 'none', color: '#333' }}>
                            <div style={{ padding: '10px' }}>Cart ({cartCount})</div>
                        </Link>
                        <Link to="/wishlist" style={{ textDecoration: 'none', color: '#333' }}>
                            <div style={{ padding: '10px' }}>Wishlist</div>
                        </Link>
                        <button
                            onClick={handleLogout}
                            style={{
                                padding: '10px',
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                border: 'none',
                                borderRadius: '8px',
                                color: 'white',
                                cursor: 'pointer'
                            }}
                        >
                            Logout
                        </button>
                    </motion.div>
                )}
            </motion.nav>

            {/* Add margin to push content below navbar */}
            <div style={{ marginTop: '80px' }} />
        </>
    );
};

export default Navbar;