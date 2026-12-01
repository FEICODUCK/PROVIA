import { Routes, Route } from 'react-router'
import Test from './pages/Test'

function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Test />} />
      </Routes>
    </>
  )
}

export default App
