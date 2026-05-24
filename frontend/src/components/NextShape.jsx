import React, { useContext } from 'react'
import { useEffect } from 'react';
import { useRef } from 'react'
import { GameContext } from '../../context/GameContext';

const NextShape = () => {

  const {nextShape, fallingShape, setNextShape, setFallingShape} = useContext(GameContext);   

  const nextShapeArrays = {
    O: [
      [75, 75],
      [75, 100],
      [100, 75],
      [100, 100],
    ],
    I: [
      [90, 50],
      [90, 75],
      [90, 100],
      [90, 125],
    ],
    I2: [
      [50, 75],
      [75, 75],
      [100, 75],
      [125, 75],
    ],

    T: [
      [60, 75],
      [85, 75],
      [110, 75],
      [85, 100],
    ],
    T1: [
      [75, 50],
      [75, 75],
      [100, 75],
      [75, 100],
    ],
    T2: [
      [90, 50],
      [90, 75],
      [65, 75],
      [90, 100],
    ],
    T4: [
      [60, 100],
      [85, 100],
      [110, 100],
      [85, 75],
    ],

    S: [
      [110, 75],
      [85, 75],
      [85, 100],
      [60, 100],
    ],
    S2: [
      [70, 60],
      [70, 85],
      [95, 85],
      [95, 110],
    ],

    Z: [
      [60, 75],
      [85, 75],
      [85, 100],
      [110, 100],
    ],
    Z2: [
      [100, 60],
      [100, 85],
      [75, 85],
      [75, 110],
    ],

    L: [
      [75, 50],
      [75, 75],
      [75, 100],
      [100, 100],
    ],
    L1: [
      [65, 95],
      [90, 95],
      [115, 95],
      [115, 70],
    ],
    L2: [
      [65, 95],
      [65, 70],
      [90, 70],
      [115, 70],
    ],
    L4: [
      [75, 50],
      [75, 75],
      [75, 100],
      [100, 50],
    ],

    J: [
      [90, 50],
      [90, 75],
      [90, 100],
      [65, 100],
    ],
    J1: [
      [65, 70],
      [90, 70],
      [115, 70],
      [115, 95],
    ],
    J2: [
      [65, 70],
      [65, 95],
      [90, 95],
      [115, 95],
    ],
    J4: [
      [100, 50],
      [100, 75],
      [100, 100],
      [75, 50],
    ],
  };

  const unit = 25;

  function Draw(ctx, x, y) {
    ctx.strokeStyle = "black";
    ctx.fillStyle = "white";
    ctx.lineWidth = 2;
    ctx.fillRect(x, y, unit, unit);
    ctx.strokeRect(x, y, unit, unit);
  }

  function drawNext(ctx, shape) {
    if (!shape) return;
    const arrays = nextShapeArrays[shape];
    arrays.forEach((array) => {
      const [x, y] = array;
      Draw(ctx, x, y);
    });
  }

  const ref = useRef();

  useEffect(()=>{

    const canvas = ref.current;
    const context = canvas.getContext('2d');

    context.fillStyle = "burlywood";
    context.fillRect(0, 0, 200, 200);

    if (!nextShape) return;
    drawNext(context,  nextShape.name);


  }, [nextShape])

  return (
    <div>
            <canvas
                ref={ref}
                className="border-2"
                width="200"
                height="200"
                style={{ backgroundColor: "burlywood" }}
            ></canvas>
        </div>
  )
}

export default NextShape