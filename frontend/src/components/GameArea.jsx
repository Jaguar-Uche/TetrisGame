import React, { useEffect, useRef, useContext } from 'react';
import { boxes, rows, columns, checkGameOver, playMoveSound, playGameOverSong } from '../utils/functions';
import { shapes } from '../utils/Shape';
import { game, Particle, particles, gameHeight, gameWidth, rowClearSound } from '../utils/functions';
import { GameContext } from '../../context/GameContext';
import axiosInstance from '../utils/axiosInstance';
import { AuthContext } from '../../context/AuthContext';
import { formatTime } from './GameStats';

const GameArea = () => {
  const ref = useRef();
  const unit = 25;

  const {authUser} = useContext(AuthContext)
  const { nextShape, setNextShape, setFallingShape, nextShapeRef, fallingShapeRef, setScore, volumeRef, gameKey,time, score, highestScore, highestScoreTime, setHighestScore, setHighestScoreTime, setPaused, bgMusicRef } = useContext(GameContext);

  const scoreRef = useRef(score);
  const timeRef = useRef(time);
  const highestScoreRef = useRef(highestScore);
  const highestScoreTimeRef = useRef(highestScoreTime);

  function drawBlock(context, x, y) {
    context.strokeStyle = "black";
    context.fillStyle = "white";
    context.lineWidth = 2;
    context.fillRect(x, y, unit, unit);
    context.strokeRect(x, y, unit, unit);
  }

  function refreshBoard(context) {
    context.fillStyle = "burlywood";
    context.fillRect(0, 0, 500, 500);
    boxes.forEach((box) => {
      if (box.occupied) {
        const [x, y] = box.startCoordinates;
        drawBlock(context, x, y);
      }
    });
  }

  function generatestart(shape) {
    const multiples = Math.floor((500 - shape.max_width) / 25);
    const randomMultiple = Math.floor(Math.random() * (multiples));
    shape.A[0] = shape.offset + (randomMultiple * 25);
  }

  function animate(context) {
    if (!game.running || !game.session) return null; // Return null
    
    // If there is no shape in the Ref, create a new one.
    // If we just LOADED a game, the Ref WILL have a shape, so it skips this and keeps the saved coordinates!
    if (!fallingShapeRef.current) {
      const currentShape = nextShapeRef.current?.clone() || shapes[Math.floor(Math.random() * shapes.length)].clone();
      
      fallingShapeRef.current = currentShape;
      setFallingShape(currentShape);
      generatestart(currentShape);

      // ADD THIS: Pre-calculate flags for the initial spawn position
      const _ = currentShape.points;

      nextShapeRef.current = null;
    }
    // console.log(fallingShapeRef.current)
    
    if (!nextShapeRef.current) {
      const upcomingShape = shapes[Math.floor(Math.random() * shapes.length)].clone();
      nextShapeRef.current = upcomingShape;
      setNextShape(upcomingShape);
    }

    let intervalId = setInterval(() => {
      if (!game.running) return; 
      // Always grab the latest shape from the ref!
      const currentFallingShape = fallingShapeRef.current;
      if (!currentFallingShape) return; 

      refreshBoard(context); 
      for (const square of currentFallingShape.points) {
      drawBlock(context, ...square);
      } 
      if (!currentFallingShape.downMoveable) {
        boxes[currentFallingShape.indexA].occupied = true;
        boxes[currentFallingShape.indexB].occupied = true;
        boxes[currentFallingShape.indexC].occupied = true;
        boxes[currentFallingShape.indexD].occupied = true;
        clearInterval(intervalId);

          dropAndClear(context, () => {
          gameOver(context, () => {
            currentFallingShape.clearProperties();
            // Clear the ref so the next loop generates a new shape
            fallingShapeRef.current = null; 
            if (game.running) { animate(context); }
          });
        });
        return;
      } 
      // Mutate the ref's shape directly
      currentFallingShape.A[1] += 25;

      // ADD THIS: Trigger the getter immediately after the downward move.
      // This recalculates all moveability flags for the new Y position!
      const _ = currentFallingShape.points;
    }, 300);

    return intervalId; // <-- CRITICAL: Return the ID so useEffect can clear it
  }

  function dropAndClear(context, onDone) {
    const clearedRows = [];

    // Step 1: Detect full rows
    for (let row = 0; row < 20; row++) {
      const isFull = rows[row].every((boxIdx) => boxes[boxIdx].occupied);
      if (isFull) clearedRows.push(row);
    }

    if (clearedRows.length === 0) {
      onDone?.();
      return;
    }

    const size = clearedRows.length;

    clearedRows.forEach((row) => {
      rows[row].forEach((boxIdx) => {
        const [x, y] = boxes[boxIdx].startCoordinates;
        for (let i = 0; i < 5; i++) {
          particles.push(new Particle(x, y));
        }
      });
    });

    if(volumeRef.current){rowClearSound()};
    animateParticles(context);
    
    if (size > 0) {
      const points = size * 100 * size; 
      setScore(prev => prev + points);
    }

    // Step 3: Clear rows after delay
    setTimeout(() => {
      clearedRows.forEach((row) => {
        rows[row].forEach((boxIdx) => {
          boxes[boxIdx].occupied = false;
        });
      });

      // Step 4: Drop blocks above cleared rows
      animateFall(context, onDone);
    }, 500);
  }

  function animateFall(context, onDone) {
    let moved = false;

    const fallInterval = setInterval(() => {
      if (!game.running) return;
      moved = false;

      for (let i = boxes.length - 1; i >= 0; i--) {
        const belowIdx = i + 20;
        if (boxes[i].occupied && belowIdx < boxes.length && !boxes[belowIdx].occupied) {
          boxes[belowIdx].occupied = true;
          boxes[i].occupied = false;
          moved = true;
        }
      }

      refreshBoard(context);

      if (!moved) {
        clearInterval(fallInterval);
        dropAndClear(context, onDone);
      }
    }, 50);
  }

  function animateParticles(context) {
    if (!game.running) {
      requestAnimationFrame(() => animateParticles(context));
      return;
    }
    updateParticles();

    refreshBoard(context);

    particles.forEach((p) => p.draw(context));

    if (particles.length > 0) {
      requestAnimationFrame(() => animateParticles(context));
    }
  }

  function updateParticles() {
    particles.forEach((p) => p.update());
    const storageArray = particles.filter((p) => p.isAlive());
    particles.length = 0;
    particles.push(...storageArray);
  }

  async function gameOver(context, onDone) {
    // Read directly from the ref to avoid stale state closures
    const currentShape = fallingShapeRef.current;
    
    if (!currentShape) {
      onDone?.(false);
      return;
    }

    if (checkGameOver(...currentShape.shapeColumns)) {
      game.running = false;
      game.session = false;

      if (bgMusicRef.current) {
          bgMusicRef.current.pause();
      }

      // 3. Extract the LATEST values from our synced refs
      const currentScore = scoreRef.current;
      const currentTime = timeRef.current;
      const peakScore = highestScoreRef.current;
      const peakTime = highestScoreTimeRef.current;

      let isNewHighScore = false;

      // ONLY check and update high score if it is a registered user
      if (authUser && authUser.role !== 'guest') {
        if (currentScore > peakScore || (currentScore === peakScore && currentTime > peakTime)) {
          isNewHighScore = true;
          try {
            await axiosInstance.put(`/userdata/peakdetails/${authUser._id}`, {
              highestScore: currentScore, 
              highestScore_time: currentTime
            });
            setHighestScore(currentScore);
            setHighestScoreTime(currentTime);
          } catch (error) {
            console.log("Error updating high score:", error);
          }
        }
      }

      nextShapeRef.current = null;
      setNextShape(null);

      const triggerGameOverScreen = () => {
        gameOverAnimation(context, () => {
          showGameOverText(context);
          onDone?.(true);
        });
      };

      // Play High Score animation first if they earned it, otherwise go straight to Game Over
      if (isNewHighScore) {
        playHighScoreAnimation(context, currentScore, currentTime, triggerGameOverScreen);
      } else {
        triggerGameOverScreen();
      }
      return;
    }
    onDone?.(false);
  }

  function gameOverAnimation(context, callback) {
    let alpha = 1;

    const fadeInterval = setInterval(() => {
      drawBoardWithAlpha(context, alpha);
      alpha -= 0.05;
      if (alpha <= 0) {
        clearInterval(fadeInterval);
        callback();
      }
    }, 100);
  }

  function drawBoardWithAlpha(context, alpha) {
    context.fillStyle = "burlywood";
    context.fillRect(0, 0, gameWidth, gameHeight);
    context.globalAlpha = alpha;

    for (let index = 0; index < boxes.length; index++) {
      if (boxes[index].occupied) {
        drawBlock(context, ...boxes[index].startCoordinates);
      }
    }

    context.globalAlpha = 1;
  }

  function showGameOverText(context) {
    context.fillStyle = "burlywood";
    context.fillRect(0, 0, gameWidth, gameHeight);

    context.fillStyle = "rgba(0,0,0,0.7)";
    context.fillRect(0, gameHeight / 2 - 40, gameWidth, 80);

    context.fillStyle = "red";
    context.font = "bold 48px Arial";
    context.textAlign = "center";
    context.fillText("GAME OVER", gameWidth / 2, gameHeight / 2 + 15);
  }

  function playHighScoreAnimation(context, score, time, callback) {
  let alpha = 0;
  let holdTimer = 0;

  const hsInterval = setInterval(() => {
    // Match Game Over background
    context.fillStyle = "burlywood";
    context.fillRect(0, 0, gameWidth, gameHeight);

    // Same dark strip as Game Over
    context.fillStyle = `rgba(0, 0, 0, ${0.7 * alpha})`;
    context.fillRect(
      0,
      gameHeight / 2 - 70,
      gameWidth,
      140
    );

    context.save();

    // Neon cyan glow
    context.shadowColor = "cyan";
    context.shadowBlur = 18;

    // High score text
    context.fillStyle = `rgba(0, 255, 220, ${alpha})`;
    context.textAlign = "center";
    context.textBaseline = "middle";

    context.font = "900 42px Arial";
    context.fillText(
      "NEW HIGH SCORE!",
      gameWidth / 2,
      gameHeight / 2 - 25
    );

    // Score + Time
    context.font = "bold 24px Arial";

    context.fillText(
      `SCORE: ${score}`,
      gameWidth / 2,
      gameHeight / 2 + 15
    );

    context.fillText(
      `TIME: ${formatTime(time)}`,
      gameWidth / 2,
      gameHeight / 2 + 45
    );

    context.restore();

    // Fade in
    if (alpha < 1 && holdTimer === 0) {
      alpha += 0.05;
    } else {
      holdTimer++;
    }

    // Hold for ~2.5 seconds
    if (holdTimer > 50) {
      clearInterval(hsInterval);
      callback();
    }
  }, 50);
}

  useEffect(() => {
    scoreRef.current = score;
    timeRef.current = time;
    highestScoreRef.current = highestScore;
    highestScoreTimeRef.current = highestScoreTime;
  }, [score, time, highestScore, highestScoreTime]);

  useEffect(() => {
    nextShapeRef.current = nextShape;
  }, [nextShape, nextShapeRef]);

  useEffect(() => {
    if (!game.session) return;
    const canvas = ref.current;
    const context = canvas.getContext('2d');

    const currentInterval = animate(context);

    const handleKeyDown = (e) => {
      const key = e.key.toLowerCase();

      // 1. Intercept Pause/Resume (Spacebar) BEFORE the guard clause
      if (key === ' ') {
        e.preventDefault(); // Prevents the page from scrolling down
        if (game.session) {
          game.running = !game.running;
          setPaused(prev => !prev)
        }
        return; 
      }

      // Pull the latest shape from the ref
      const currentFallingShape = fallingShapeRef.current;
      
      // 2. Guard clause: Ignore movement keys if game is paused or no shape exists
      if (!game.running || !currentFallingShape || !game.session) return;

      let moved = false;

      const executeRotation = (rotableFlag, targetShapeProp, incrementProp) => {
        if (currentFallingShape[rotableFlag]) {
          const newShape = currentFallingShape[targetShapeProp].clone();
          newShape.A = [
            currentFallingShape.A[0] + currentFallingShape[incrementProp][0],
            currentFallingShape.A[1] + currentFallingShape[incrementProp][1]
          ];
          const _ = newShape.points;
          fallingShapeRef.current = newShape;
          setFallingShape(newShape);
          return true;
        }
        return false;
      };

      switch (key) {
        case 'arrowleft':
          if (currentFallingShape.leftMoveable) {
            if(volumeRef.current){playMoveSound();}
            currentFallingShape.A[0] -= 25; 
            moved = true;
          }
          break;
        case 'arrowright':
          if (currentFallingShape.rightMoveable) {
            if(volumeRef.current){playMoveSound();}
            currentFallingShape.A[0] += 25; 
            moved = true;
          }
          break;
        case 'arrowdown':
          if (currentFallingShape.downMoveable && currentFallingShape.speedable) {
            currentFallingShape.A[1] += 25; 
            moved = true;
          }
          break;
        case 'arrowup':
          moved = true;
          break;
        case 'w':
          moved = executeRotation('rotable1', 'rotate1', 'increment_rotable1');
          break;
        case 's':
          moved = executeRotation('rotable2', 'rotate2', 'increment_rotable2');
          break;
        case 'd':
          moved = executeRotation('rotable3', 'rotate3', 'increment_rotable3');
          break;
        case 'a':
          moved = executeRotation('rotable4', 'rotate4', 'increment_rotable4');
          break;
        default:
          break;
      }

      if (moved) {
        refreshBoard(context);
        const activeShape = fallingShapeRef.current;
        const arr = activeShape.points;
        for (const square of arr) {
          drawBlock(context, ...square);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (currentInterval) {
          clearInterval(currentInterval);
      }
    };

  }, [game.session, gameKey]);

  return (
    <div className="relative z-70">
      <canvas
        ref={ref}
        className="border-2 border-black"
        style={{ width: "500px", height: "500px", backgroundColor: "burlywood" }}
        width="500"
        height="500"
      ></canvas>
    </div>
  );
}

export default GameArea;