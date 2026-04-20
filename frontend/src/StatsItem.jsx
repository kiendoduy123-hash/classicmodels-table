import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Pie } from 'react-chartjs-2';

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend
);

const StatsItem = () => {
  const [productData, setProductData] = useState(null);

  useEffect(() => {
    // Fetch Product Distribution
    axios.get('http://localhost:8000/stats/product-distribution')
      .then(res => {
        setProductData({
          labels: res.data.map(d => d.line),
          datasets: [{
            data: res.data.map(d => d.count),
            backgroundColor: [
              '#4A3AFF', '#00C2FF', '#ff5a5f', '#f59e0b', '#10b981', '#8b5cf6', '#64748b'
            ],
            borderWidth: 2,
            borderColor: '#FFFFFF',
          }]
        });
      });
  }, []);

  return (
    <div className="fade-in">
      <h2>Thống kê theo Mặt hàng (Products)</h2>
      <div className="card" style={{height: '600px', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <h3 style={{alignSelf: 'flex-start'}}>Product Line Distribution</h3>
        <div style={{ flex: 1, width: '100%', display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
          {productData && (
            <Pie 
              data={productData} 
              options={{ maintainAspectRatio: false }}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default StatsItem;
