import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles.css';
import { GridProvider } from './context/GridContext.jsx';
import DataGrid from './components/DataGrid.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <GridProvider>
      <DataGrid />
    </GridProvider>
  </React.StrictMode>
);
