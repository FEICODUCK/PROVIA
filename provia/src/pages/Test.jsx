import { FaRocket } from 'react-icons/fa'
import PrimaryButton from "../components/ui/PrimaryButton"

function Test() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950">
      <div className="text-center">
        <FaRocket className="mx-auto mb-4 text-5xl text-blue-500" />
        <h1 className="text-5xl font-bold text-white">
          PROVIA
        </h1>
        <p className="mt-3 text-slate-400">
          Web Penyaluran Magang Mahasiswa
        </p>
        <PrimaryButton className="mx-auto text-center my-2 !bg-blue-500">
          SUBMIT
        </PrimaryButton>
      </div>
    </div>
  )
}

export default Test