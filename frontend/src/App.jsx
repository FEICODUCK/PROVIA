import { Routes, Route } from 'react-router'
import Test from './pages/Test'
import Navbar from "./components/common/Navbar"

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Test />} />
      </Routes>
    </>
  )
}

export default App
