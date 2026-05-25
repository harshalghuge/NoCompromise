import { useState } from 'react'
import reactLogo from './assets/react.svg'
import ImageUpload from './components/pages/ImageUpload'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
    <section >
      <div className="iamgeupload ">
         < ImageUpload />
      </div>
     
    </section>
    </>
  )
}

export default App
