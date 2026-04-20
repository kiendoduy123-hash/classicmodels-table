import React from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import StatsTime from './StatsTime';
import StatsCustomer from './StatsCustomer';
import StatsItem from './StatsItem';
import Search from './Search';
import PivotTable from './PivotTable';
import Chatbot from './Chatbot';

function App() {
  return (
    <Router>
      <div className="app-container">
        <aside className="sidebar">
          <div className="logo">ClassicModels BI</div>
          <nav>
            <ul className="nav-links">
              <li>
                <NavLink to="/" end className={({ isActive }) => isActive ? "active" : ""}>
                  Thống kê Thời gian
                </NavLink>
              </li>
              <li>
                <NavLink to="/stats-customer" className={({ isActive }) => isActive ? "active" : ""}>
                  Thống kê Khách hàng
                </NavLink>
              </li>
              <li>
                <NavLink to="/stats-item" className={({ isActive }) => isActive ? "active" : ""}>
                  Thống kê Mặt hàng
                </NavLink>
              </li>
              <li>
                <NavLink to="/search" className={({ isActive }) => isActive ? "active" : ""}>
                  Search
                </NavLink>
              </li>
              <li>
                <NavLink to="/pivot" className={({ isActive }) => isActive ? "active" : ""}>
                  Pivot Table
                </NavLink>
              </li>
            </ul>
          </nav>
        </aside>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<StatsTime />} />
            <Route path="/stats-customer" element={<StatsCustomer />} />
            <Route path="/stats-item" element={<StatsItem />} />
            <Route path="/search" element={<Search />} />
            <Route path="/pivot" element={<PivotTable />} />
          </Routes>
        </main>
        
        <Chatbot />
      </div>
    </Router>
  );
}

export default App;
