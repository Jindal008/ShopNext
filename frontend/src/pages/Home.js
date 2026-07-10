import React, { useState, useEffect } from 'react'
import ProductCards from '../component/ProductCards';

const Home = () => {
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
        const res = await fetch(`${apiUrl}/api/products`);
        if (!res.ok) {
          throw new Error('Failed to fetch products');
        }

        const text = await res.text();
        const data = text ? JSON.parse(text) : [];
        const productsList = Array.isArray(data) ? data : data.products || [];
        setProducts(productsList);
      } catch (error) {
        console.error('Error fetching products:', error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const handleProductUpdate = (updatedProduct) => {
    setProducts((prev) => prev.map(p => p._id === updatedProduct._id ? updatedProduct : p));
  };

  const handleProductDelete = (deletedProductId) => {
    setProducts((prev) => prev.filter(p => p._id !== deletedProductId));
  };

  return (
    <div className='min-h-[79vh] bg-gray-50 px-4 py-8 sm:px-6 lg:px-8'>
      <div className='mx-auto mb-8 max-w-7xl rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 px-6 py-10 text-white shadow-lg'>
        <h1 className='text-3xl font-bold sm:text-4xl'>Welcome to ShopNext</h1>
        <p className='mt-3 text-sm text-blue-100 sm:text-base'>Discover the latest products at amazing prices.</p>
      </div>

      <div className='mx-auto max-w-7xl'>
        <div className='mb-6 flex items-center justify-between'>
          <h2 className='text-2xl font-semibold text-gray-800'>Featured Products</h2>
          <span className='rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700'>New Arrivals</span>
        </div>

        {loading ? (
          <div className='rounded-lg bg-white p-6 text-center text-gray-600 shadow-sm'>Loading...</div>
        ) : (
          <div className='flex flex-wrap justify-start gap-4 md:gap-5 lg:gap-6'>
            {products.map((product) => (
              <ProductCards 
                key={product._id} 
                Product={product} 
                onUpdate={handleProductUpdate}
                onDelete={handleProductDelete}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Home
