import { shapes } from "./Shape";
export let boxes =[];
export let columns = [];
export let rows =[];
export let game ={
    running : false,
    session : false
}
export let particles = [];
export class Particle {
    constructor(x, y) {
        this.x = x + 12.5;
        this.y = y + 12.5;
        this.vx = (Math.random() - 0.5) * 3;
        this.vy = (Math.random() - 1.5) * 3;
        this.size = Math.random() * 3 + 2;
        this.alpha = 1;

        const colors = ["#00bcd4", "#e91e63", "#ffc107", "#673ab7", "#4caf50"];
        this.color = colors[Math.floor(Math.random() * colors.length)];
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.alpha -= 0.02;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    isAlive() {
        return this.alpha > 0;
    }
}

export const gameHeight = 500;
export const gameWidth = 500;

const moveSound = new Audio("sounds/move.mp3");
moveSound.preload = "auto";
const scatterSound = new Audio("sounds/wind.mp3");
scatterSound.preload = "auto";
const gameOverSound = new Audio("sounds/tetristheme.mp3");
gameOverSound.preload = "auto";

// This generates all the boxes
export function generateBoxes() {
    let v = 0;
    for (let i = 0; i < 500; i += 25) {
        const rowIndex = i / 25;
        rows[rowIndex] = [];

        for (let t = 0; t < 500; t += 25) {
            const colIndex = t / 25;
            boxes[v] = {
                startCoordinates: [t, i],
                endCoordinates: [t + 25, i + 25],
                occupied: false,
                };

            rows[rowIndex].push(v);

            if (!columns[colIndex]) {
            columns[colIndex] = [];
            //if the columns array has not been created for that column, create one
            }
            columns[colIndex].push(v);
            //add this to the columns array
            v++;
        }
    }
}

// Given a coordinate pair, finding the index of the pair in our boxes
export function calculateIndex(x, y) {
  return (y / 25) * 20 + x / 25;
}

// Given the index, finding the column it belongs to 
function columnIndex(index) {
  const column = index % 20;
  return column;
}

// Given the index, finding the row it belongs to
function rowIndex(index) {
  const row = Math.floor(index / 20);
  return row;
}

// Checks if a square can move left (if it is not at the start of the row and the previous square before it is not occupied)
export function checkMoveLeftable(index) {
    return boxes[index].startCoordinates[0] == 0 || boxes[index - 1].occupied == true ? false : true;
}

// Checks if a square can move right (if it is not at the end of the row and if the square after it is not occupied)
export function checkMoveRightable(index) {
    return boxes[index].endCoordinates[0] == 500 || boxes[index + 1].occupied == true ? false: true;
}

// Checks if a square can move down (if the square is not at the end of a column, and the square below it is not occupied)
export function checkMoveDownable(index) {
    return boxes[index].endCoordinates[1] == 500 || boxes[index + 20].occupied == true ? false : true;
}

// Checks if the squares at the indices passed in can move left
export function checkLeft(...indices) {
    // console.log(indices)
    return indices.every((index) => checkMoveLeftable(index));
}

// Checks if the squares at the indices passed in can move to the right
export function checkRight(...indices) {
    return indices.every((index) => checkMoveRightable(index));
}

// Checks if the squares at the indices passed in can move downwards
export function checkDown(...indices) {
    return indices.every((index) => checkMoveDownable(index));
}

// Checks if the box below the box of the index is occupied and then if the shape is less than 25 units away from the end
export function checkBelow(shapeY, shapeheight, ...indices) {
    if (shapeY >= gameHeight - (shapeheight + 25)) return false;
    return !indices.some((index) => index < boxes.length && boxes[index].occupied);
    
}

// Checks if particular spaces are free, used for rotation
export function checkEmpty(...indices) {
    const isEmpty = indices.every(
        (index) => index >= 0 && index < boxes.length && !boxes[index].occupied
    );
    return isEmpty;
}

// Checks if some indices are on the same row
export function checkSameRow(...indices) {
    return new Set(indices.map(index => rowIndex(index))).size === 1;
}

function checkColumns(col) {
    let columnBoxes = columns[col];
    return boxes[columnBoxes[0]].occupied;
}

function checkRows(row) {
    const rowBoxes = rows[row];
    const allOccupied = rowBoxes.every((index) => boxes[index].occupied);
    return allOccupied ? true : false;
}

export function checkGameOver(...indices) {
    const done = indices.some((index) => checkColumns(columnIndex(index)));
    return done
}

export function playMoveSound() {
    const soundClone = moveSound.cloneNode();
    soundClone.play();
    setTimeout(() => {
        soundClone.pause();
        soundClone.currentTime = 0;
    }, 500);
}

export function rowClearSound() {
    const soundClone = scatterSound.cloneNode();
    soundClone.play();
    setTimeout(() => {
        soundClone.pause();
        soundClone.currentTime = 0;
    }, 1000);
}

export function playGameOverSong() {
    const soundClone = gameOverSound.cloneNode();
    soundClone.play();
    setTimeout(() => {
        soundClone.pause();
        soundClone.currentTime = 0;
    }, 3000);
}

export function capitalize_first_letter(word){
    return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
} 

export function hasSufficientData(user_data) {
    if (!user_data) return false;

    // 1. Check if boxes exists, is an array, and has exactly 400 items
    const hasBoxes = Array.isArray(user_data.boxes) && user_data.boxes.length === 400;

    // 2. Check if fallingShape exists and is not null
    const hasFallingShape = user_data.fallingShape !== null && user_data.fallingShape !== undefined;

    // 3. Check if nextShape exists and is not null
    const hasNextShape = user_data.nextShape !== null && user_data.nextShape !== undefined;

    // 4. Check if score exists and is a number (this safely allows a score of 0)
    const hasScore = typeof user_data.score === 'number';

    // 5. Check if time exists and is a number (this safely allows a time of 0)
    const hasTime = typeof user_data.time === 'number';

    // Return true only if ALL conditions are met
    return hasBoxes && hasFallingShape && hasNextShape && hasScore && hasTime;
}