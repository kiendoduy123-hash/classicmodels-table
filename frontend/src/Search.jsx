import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Search = () => {
  const [query, setQuery] = useState('');
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    if (query.length > 1) {
      // Search Customers
      axios.get(`http://localhost:8000/customers/search?q=${query}`)
        .then(res => setCustomers(res.data));
      
      // Search Orders
      axios.get(`http://localhost:8000/orders/search?q=${query}`)
        .then(res => setOrders(res.data));
        
      // Search Products
      axios.get(`http://localhost:8000/products/search?q=${query}`)
        .then(res => setProducts(res.data));
    } else {
      setCustomers([]);
      setOrders([]);
      setProducts([]);
    }
  }, [query]);

  return (
    <div className="fade-in">
      <h2>Global Search (Customers, Orders, Products)</h2>
      <input 
        type="text" 
        className="search-input" 
        placeholder="Type customer name, order status, product name or line..." 
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {customers.length > 0 && (
        <div className="card">
          <h3>Customers</h3>
          <table className="results-table">
            <thead>
              <tr>
                <th>Number</th>
                <th>Name</th>
                <th>Contact</th>
                <th>City</th>
                <th>Country</th>
              </tr>
            </thead>
            <tbody>
              {customers.map(c => (
                <tr key={c.customerNumber}>
                  <td>{c.customerNumber}</td>
                  <td>{c.customerName}</td>
                  <td>{c.contactFirstName} {c.contactLastName}</td>
                  <td>{c.city}</td>
                  <td>{c.country}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {orders.length > 0 && (
        <div className="card">
          <h3>Orders</h3>
          <table className="results-table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Date</th>
                <th>Status</th>
                <th>Customer</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.orderNumber}>
                  <td>{o.orderNumber}</td>
                  <td>{o.orderDate}</td>
                  <td>
                    <span style={{ 
                      padding: '4px 8px', 
                      borderRadius: '6px', 
                      fontSize: '0.8rem',
                      background: o.status === 'Shipped' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                      color: o.status === 'Shipped' ? '#10b981' : '#f59e0b'
                    }}>
                      {o.status}
                    </span>
                  </td>
                  <td>{o.customerName}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {products.length > 0 && (
        <div className="card">
          <h3>Products (Mặt hàng)</h3>
          <table className="results-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Product Name</th>
                <th>Category</th>
                <th>Stock</th>
                <th>Price</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.productCode}>
                  <td>{p.productCode}</td>
                  <td>{p.productName}</td>
                  <td>{p.productLine}</td>
                  <td>{p.quantityInStock}</td>
                  <td>${p.buyPrice}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Search;
