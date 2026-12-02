import { Routes, Route } from 'react-router'
import Test from './pages/Test'
import Navbar from "./components/common/Navbar"
import Dashboard from './layouts/Dashboard'

function App() {
  return (
    <>
      <Routes>
        {/* <Route path="/" element={<Test />} /> */}
        <Route path="/" element={<Dashboard />}/>
      </Routes>
    </>
  )
}

export default App
