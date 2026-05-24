import React, { useEffect, useState } from 'react'
import NextShape from './NextShape'
import GameStats from './GameStats'
import GameArea from './GameArea'
import { shapes } from '../utils/Shape'
import { game } from '../utils/functions'


const MainContent = () => {
  
  return (
    <main className="relative w-full h-full flex justify-around items-center bg-white">
      <NextShape/>
      <div>
        <GameArea />
      </div>
      
      <GameStats/>
    </main>
  )
}

export default MainContent