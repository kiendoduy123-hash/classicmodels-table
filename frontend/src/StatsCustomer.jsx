import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const StatsCustomer = () => {
  const [topCustomersData, setTopCustomersData] = useState(null);

  useEffect(() => {
    // Fetch Top Customers
    axios.get('http://localhost:8000/stats/top-customers')
      .then(res => {
        setTopCustomersData({
          labels: res.data.map(d => d.customer),
          datasets: [{
            label: 'Total Revenue ($)',
            data: res.data.map(d => d.revenue),
            backgroundColor: 'rgba(74, 58, 255, 0.8)',
            borderColor: '#4A3AFF',
            borderWidth: 0,
            borderRadius: 8,
            hoverBackgroundColor: '#3b2dd8',
          }]
        });
      });
  }, []);

  return (
    <div className="fade-in">
      <h2>Thống kê theo Khách hàng (Customers)</h2>
      <div className="card" style={{height: '600px'}}>
        <h3>Top 5 Loyal Customers</h3>
        {topCustomersData && (
          <Bar 
            data={topCustomersData} 
            options={{ 
              responsive: true, 
              maintainAspectRatio: false,
              indexAxis: 'y' 
            }} 
          />
        )}
      </div>
    </div>
  );
};

export default StatsCustomer;
