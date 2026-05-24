import React from 'react'
import NavBar from '../components/NavBar'
import MainContent from '../components/MainContent'
import Footer from '../components/Footer'

const HomePage = () => {
  return (
    <div className='flex flex-col h-screen w-full overflow-hidden relative'>
    <NavBar/>
    <MainContent/>
    <Footer/>
    </div>
    
  )
}

export default HomePage