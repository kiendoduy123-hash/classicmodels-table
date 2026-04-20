import React, { useEffect } from 'react';

// WebDataRocks is loaded via CDN in index.html, using window.WebDataRocks

const PivotTable = () => {
  useEffect(() => {
    const pivot = new window.WebDataRocks({
      container: "#pivot-container",
      toolbar: true,
      report: {
        dataSource: {
          dataSourceType: "json",
          filename: "http://localhost:8000/stats/pivot-data"
        },
        slice: {
          rows: [
            { uniqueName: "Category" },
            { uniqueName: "Product" }
          ],
          columns: [
            { uniqueName: "Year" },
            { uniqueName: "Month" }
          ],
          measures: [
            { uniqueName: "Revenue", aggregation: "sum", format: "currency" }
          ]
        },
        formats: [
          {
            name: "currency",
            currencySymbol: "$",
            decimalPlaces: 2
          }
        ]
      },
      width: "100%",
      height: 600
    });

    return () => {
      // Cleanup if needed
    };
  }, []);

  return (
    <div className="fade-in">
      <h2>Advanced Sales Analysis (Pivot)</h2>
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div id="pivot-container"></div>
      </div>
    </div>
  );
};

export default PivotTable;
