import React from 'react'

const FormFooter = ({login}) => {
return (
  <footer className="h-20 bg-[#6a6a6a] border-t-2 border-black flex items-center justify-center text-[25px]">
    <marquee behavior="alternate" direction="right">{login ?"Sign In to your Tetris Account" :"Sign Up for a Tetris Account"}</marquee>
  </footer>
)
}

export default FormFooter