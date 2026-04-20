import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const StatsTime = () => {
  const [revenueData, setRevenueData] = useState(null);

  useEffect(() => {
    // Fetch Revenue by Month
    axios.get('http://localhost:8000/stats/revenue-by-month')
      .then(res => {
        setRevenueData({
          labels: res.data.map(d => d.month),
          datasets: [{
            label: 'Monthly Revenue ($)',
            data: res.data.map(d => d.revenue),
            borderColor: '#4A3AFF',
            backgroundColor: 'rgba(74, 58, 255, 0.1)',
            borderWidth: 2,
            pointBackgroundColor: '#FFFFFF',
            pointBorderColor: '#4A3AFF',
            pointHoverBackgroundColor: '#4A3AFF',
            pointHoverBorderColor: '#FFFFFF',
            fill: true,
            tension: 0.4,
          }]
        });
      });
  }, []);

  return (
    <div className="fade-in">
      <h2>Thống kê theo Thời gian (Time)</h2>
      <div className="card" style={{height: '600px'}}>
        <h3>Monthly Revenue Trend</h3>
        {revenueData && (
          <Line 
            data={revenueData} 
            options={{ 
              responsive: true, 
              maintainAspectRatio: false,
              plugins: { legend: { display: false } } 
            }} 
          />
        )}
      </div>
    </div>
  );
};

export default StatsTime;
