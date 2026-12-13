import { useState } from 'react';
import { Routes, Route } from 'react-router';
import DashboardLayout from './layouts/Dashboard';
import InternshipListPage from './pages/InternshipListPage';
import CompanyDetailPage from './pages/CompanyDetailPage';
import { Internships } from './data/internships';
import './App.css';

const App = () => {
  const [internships, setInternships] = useState(Internships);

  const onCreateInternship = (newData) => {
    setInternships([
      ...internships,
      {
        id: Math.round(Math.random() * 10000),
        ...newData,
      },
    ]);
  };

  const onEditInternship = (id, updatedData) => {
    setInternships(
      internships.map((item) =>
        item.id === Number(id) ? { ...item, ...updatedData } : item
      )
    );
  };

  const onDeleteInternship = (id) => {
    setInternships(internships.filter((item) => item.id !== Number(id)));
  };

  const [searchQuery, setSearchQuery] = useState("");

  const filteredInternships = internships.filter((item) => {
    const keyword = searchQuery.toLowerCase();
    return (
      item.posisi?.toLowerCase().includes(keyword) ||
      item.perusahaan?.toLowerCase().includes(keyword) ||
      item.lokasi?.toLowerCase().includes(keyword)
    );
  });

  return (
    <DashboardLayout
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <Routes>
        <Route
          path="/"
          element={
            <InternshipListPage
              internships={filteredInternships}
              onCreate={onCreateInternship}
            />
          }
        />
        <Route
          path="/perusahaan/:id"
          element={
            <CompanyDetailPage
              internships={internships}
              onEdit={onEditInternship}
              onDelete={onDeleteInternship}
            />
          }
        />
      </Routes>
    </DashboardLayout>
  );
};

export default App;