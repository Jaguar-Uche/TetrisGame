import { calculateIndex, checkBelow, checkDown, checkLeft, checkRight } from "./functions";
export class Shape {

    constructor(name, max_width, max_height, arr){
        this.name = name;
        this.arr = arr;
        this.max_width = max_width;
        this.max_height = max_height;
        this.A =[0,0]
    }
    offset = 0;
    moving = false;
    speedable= false;
    leftMoveable= false;
    rightMoveable= false;
    downMoveable= false;
    rotable1= false;
    rotable2= false;
    rotable3= false;
    rotable4= false;
    rotate1 = null;
    rotate2 = null;
    rotate3 = null;
    rotate4 = null;
    indexA = null;
    indexB = null;
    indexC = null;
    indexD = null;
    leftIndices = [];
    rightIndices =[];
    downIndices=[];
    shapeColumns =[]
    shapeRows =[]

    clearProperties(){
        this.A =[0,0]
        this.indexA = null;
        this.indexB = null;
        this.indexC = null;
        this.indexD = null;
        this.leftIndices = []
        this.rightIndices =[];
        this.downIndices=[];
        this.shapeColumns =[]
        this.shapeRows =[]
    }

    findIndices(arr){
        this.indexA = calculateIndex(...arr[0])
        this.indexB = calculateIndex(...arr[1])
        this.indexC = calculateIndex(...arr[2])
        this.indexD = calculateIndex(...arr[3])
        this.fillArrays()
        this.updateMoveability()
        this.updateRotability()
    }

    fillArrays(){

    }
    
    get points(){
        const arr = [
            this.A,
            [
                this.A[0] + this.arr[0][0],
                this.A[1] + this.arr[0][1]
            ],
            [
                this.A[0] + this.arr[1][0],
                this.A[1] + this.arr[1][1]
            ],
            [
                this.A[0] + this.arr[2][0],
                this.A[1] + this.arr[2][1]
            ]
        ]
        // console.log(arr)
        this.findIndices(arr)
        return arr
    }

    updateMoveability(){
        this.leftMoveable = checkLeft(...this.leftIndices)
        this.rightMoveable = checkRight(...this.rightIndices)
        this.downMoveable = checkDown(...this.downIndices)
        const belowIndices = this.downIndices.map(index=> index+ 40)
        this.speedable = checkBelow(this.A[1], this.max_height, belowIndices)

    }

    updateRotability(){

    }

    clone() {
        const copy = new Shape(this.name,this.max_width,this.max_height,[...this.arr]);
        copy.fillArrays = this.fillArrays;
        copy.offset = this.offset;
        copy.rotate1 = this.rotate1;
        copy.rotate2 = this.rotate2;
        copy.rotate3 = this.rotate3;
        copy.rotate4 = this.rotate4;
        return copy;
    }

    static fromDatabase(dbShape) {
        if (!dbShape) return null;

        const template = shapeMap[dbShape.name]; 
        
        if (!template) {
            console.error(`Shape template ${dbShape.name} not found`);
            return null;
        }
        
        // Initialize the new shape using the template's structural data
        const shape = new Shape(template.name, template.max_width, template.max_height, template.arr);
        
        // Copy over the custom functions and static properties
        shape.fillArrays = template.fillArrays;
        shape.offset = template.offset;
        shape.rotate1 = template.rotate1;
        shape.rotate2 = template.rotate2;
        shape.rotate3 = template.rotate3;
        shape.rotate4 = template.rotate4;

        // Restore the single piece of dynamic state from the database
        shape.A = dbShape.A;
        
        // CRITICAL: Trigger the getter. 
        // This calculates indexA, indexB, leftIndices, rightIndices, etc., 
        // using the newly applied 'A' position so the shape is ready for the game engine.
        shape.points; 
        
        return shape;
    }

}

export let I = new Shape("I", 25,100, [[0,25], [0,50], [0,75]])
I.fillArrays = function(){
    this.leftIndices = [this.indexA, this.indexB, this.indexC, this.indexD]
    this.rightIndices = [this.indexA, this.indexB, this.indexC, this.indexD]
    this.downIndices = [this.indexD]
    this.shapeRows = [this.indexA, this.indexB, this.indexC, this.indexD]
    this.shapeColumns = [this.indexA]

}


export let I2 = new Shape("I2", 100, 25, [[25,0], [50,0], [75,0]])
I2.fillArrays = function(){
    this.leftIndices = [this.indexA]
    this.rightIndices = [this.indexD]
    this.downIndices = [this.indexA, this.indexB, this.indexC, this.indexD]
    this.shapeRows = [this.indexA]
    this.shapeColumns = [this.indexA, this.indexB, this.indexC, this.indexD]
}


export let O = new Shape("O", 50,50, [[25,0], [0,25], [25,25]])
O.fillArrays = function(){
    this.leftIndices = [this.indexA, this.indexC]
    this.rightIndices = [this.indexB, this.indexD]
    this.downIndices = [this.indexC, this.indexD]
    this.shapeRows = [this.indexA, this.indexC]
    this.shapeColumns = [this.indexA, this.indexB]
}


export let L = new Shape("L", 50,75, [[0,25], [0,50], [25,50]])
L.fillArrays = function(){
    this.leftIndices = [this.indexA, this.indexB, this.indexC]
    this.rightIndices = [this.indexA, this.indexB, this.indexD]
    this.downIndices = [this.indexC, this.indexD]
    this.shapeRows = [this.indexA, this.indexB, this.indexC]
    this.shapeColumns = [this.indexA, this.indexD]
}


export let L1 = new Shape("L1", 75,50, [[0,25], [-25,25], [-50,25]])
L1.offset = 50;
L1.fillArrays = function(){
    this.leftIndices = [this.indexA, this.indexD]
    this.rightIndices = [this.indexA, this.indexB]
    this.downIndices = [this.indexB, this.indexC ,this.indexD]
    this.shapeRows = [this.indexA, this.indexB]
    this.shapeColumns = [this.indexA, this.indexC, this.indexD]

}


export let L2 = new Shape("L2", 75,50, [[25,0], [50,0], [0,25]])
L2.fillArrays = function(){
    this.leftIndices = [this.indexA, this.indexD]
    this.rightIndices = [this.indexC, this.indexD]
    this.downIndices = [this.indexB, this.indexC, this.indexD]
    this.shapeRows = [this.indexA, this.indexD]
    this.shapeColumns = [this.indexA, this.indexB, this.indexC]
}


export let L4 = new Shape("L4", 50,75, [[25,0], [0,25], [0,50]])
L4.fillArrays = function(){
    this.leftIndices = [this.indexA, this.indexC, this.indexD]
    this.rightIndices = [this.indexB, this.indexC, this.indexD]
    this.downIndices = [this.indexB, this.indexD]
    this.shapeRows = [this.indexA, this.indexC, this.indexD]
    this.shapeColumns = [this.indexA, this.indexB]
}


export let J = new Shape("J", 25,100, [[0,25], [0,50], [-25,50]])
J.offset = 25;
J.fillArrays = function(){
    this.leftIndices = [this.indexA, this.indexB, this.indexD]
    this.rightIndices = [this.indexA, this.indexB, this.indexC]
    this.downIndices = [this.indexD, this.indexC]
    this.shapeRows = [this.indexA, this.indexB, this.indexC]
    this.shapeColumns = [this.indexA, this.indexD]
}


export let J1 = new Shape("J1", 75,50, [[25,0], [50,0], [50,25]])
J1.fillArrays = function(){
    this.leftIndices = [this.indexA, this.indexD]
    this.rightIndices = [this.indexC, this.indexD]
    this.downIndices = [this.indexA, this.indexB, this.indexD]
    this.shapeRows = [this.indexA, this.indexD]
    this.shapeColumns = [this.indexA, this.indexB, this.indexC]
}


export let J2 = new Shape("J2", 75,50, [[0,25], [25,25], [50,25]])
J2.fillArrays = function(){

    this.leftIndices = [this.indexA, this.indexB]
    this.rightIndices = [this.indexA, this.indexD]
    this.downIndices = [this.indexB, this.indexC, this.indexD]
    this.shapeRows = [this.indexA, this.indexB]
    this.shapeColumns = [this.indexA, this.indexC, this.indexD]
}


export let J4 = new Shape("J4", 50, 75, [[25,0], [25,25], [25,50]])
J4.fillArrays = function(){

    this.leftIndices = [this.indexA, this.indexC, this.indexD]
    this.rightIndices = [this.indexB, this.indexC, this.indexD]
    this.downIndices = [this.indexA, this.indexD]
    this.shapeRows = [this.indexA, this.indexC, this.indexD]
    this.shapeColumns = [this.indexA, this.indexB]
}


export let T = new Shape("T", 75,50, [[25,0], [50,0], [25,25]])
T.fillArrays = function(){

    this.leftIndices = [this.indexA, this.indexD]
    this.rightIndices = [this.indexC, this.indexD]
    this.downIndices = [this.indexA, this.indexD, this.indexC]
    this.shapeRows = [this.indexA, this.indexD]
    this.shapeColumns = [this.indexA, this.indexB, this.indexC]
}


export let T1 = new Shape("T1", 50,75, [[0,25], [25,25], [0,50]])
T1.fillArrays = function(){

    this.leftIndices = [this.indexA, this.indexB, this.indexD]
    this.rightIndices = [this.indexA, this.indexC, this.indexD]
    this.downIndices = [this.indexC, this.indexD]
    this.shapeRows = [this.indexA, this.indexB, this.indexD]
    this.shapeColumns = [this.indexA, this.indexC]
}


export let T2 = new Shape("T2", 50,75, [[-25,25], [0,25], [0,50]])
T2.offset = 25;
T2.fillArrays = function(){

    this.leftIndices = [this.indexA, this.indexB, this.indexD]
    this.rightIndices = [this.indexA, this.indexC, this.indexD]
    this.downIndices = [this.indexB, this.indexD]
    this.shapeRows = [this.indexA, this.indexC, this.indexD]
    this.shapeColumns = [this.indexA, this.indexB]
}


export let T4 = new Shape("T4", 75,50, [[-25,25], [0,25], [25,25]])
T4.offset = 25
T4.fillArrays = function(){

    this.leftIndices = [this.indexA, this.indexB]
    this.rightIndices = [this.indexA, this.indexD]
    this.downIndices = [this.indexB, this.indexC, this.indexD]
    this.shapeRows = [this.indexA, this.indexB]
    this.shapeColumns = [this.indexA, this.indexB, this.indexD]
}


export let S = new Shape("S", 75,50, [[25,0], [0, 25], [-25,25]])
S.fillArrays = function(){

    this.leftIndices = [this.indexA, this.indexD]
    this.rightIndices = [this.indexB, this.indexC]
    this.downIndices = [this.indexD, this.indexC]
    this.shapeRows = [this.indexA, this.indexC]
    this.shapeColumns = [this.indexA, this.indexB, this.indexD]

}


export let S2 = new Shape("S2", 50,75, [[0,25], [25,25], [25,50]])
S2.fillArrays = function(){

    this.leftIndices = [this.indexA, this.indexB, this.indexD]
    this.rightIndices = [this.indexA, this.indexC, this.indexD]
    this.downIndices = [this.indexB, this.indexD]
    this.shapeRows = [this.indexA, this.indexB, this.indexD]
    this.shapeColumns = [this.indexA, this.indexC]
}


export let Z = new Shape("Z", 75,50, [[25,0], [25,25], [50,25]])
Z.fillArrays = function(){

    this.leftIndices = [this.indexA, this.indexC]
    this.rightIndices = [this.indexB, this.indexD]
    this.downIndices = [this.indexA, this.indexC, this.indexD]
    this.shapeRows = [this.indexA, this.indexC]
    this.shapeColumns = [this.indexA, this.indexB, this.indexD]
}


export let Z2 = new Shape("Z2", 50,75, [[-25,25], [0,25], [-25,50]])
Z2.offset = 25;
Z2.fillArrays = function(){

    this.leftIndices = [this.indexA, this.indexB, this.indexD]
    this.rightIndices = [this.indexA, this.indexC, this.indexD]
    this.downIndices = [this.indexC, this.indexD]
    this.shapeRows = [this.indexA, this.indexB, this.indexD]
    this.shapeColumns = [this.indexA, this.indexB]
}

I.rotate1 = I2;
I.rotate2 = I2;

I2.rotate1 = I;
I2.rotate2 = I;

T.rotate1 = T1;
T.rotate2 = T2;
T.rotate3 = T4;
T.rotate4 = T4;

T1.rotate1 = T4;
T1.rotate2 = T;

T2.rotate1 = T;
T2.rotate2 = T4;

T4.rotate1 = T2;
T4.rotate2 = T1;
T4.rotate3 = T;
T4.rotate4 = T;

S.rotate1 = S2;
S.rotate2 = S2;
S.rotate3 = Z;
S.rotate4 = Z;

S2.rotate1 = S;
S2.rotate2 = S;
S2.rotate3 = Z2;
S2.rotate4 = Z2;

Z.rotate1 = Z2;
Z.rotate2 = Z2;
Z.rotate3 = S;
Z.rotate4 = S;

Z2.rotate1 = Z;
Z2.rotate2 = Z;
Z2.rotate3 = S2;
Z2.rotate4 = S2;

L.rotate1 = L1;
L.rotate2 = L2;
L.rotate3 = L4;
L.rotate4 = L4;

L1.rotate1 = J4;
L1.rotate2 = L;
L1.rotate3 = J1;
L1.rotate4 = J1;

L2.rotate1 = L;
L2.rotate2 = J4;
L2.rotate3 = J2;
L2.rotate4 = J2;

L4.rotate1 = J2;
L4.rotate2 = J1;
L4.rotate3 = L;
L4.rotate4 = L;

J.rotate1 = J1;
J.rotate2 = J2;
J.rotate3 = J4;
J.rotate4 = J4;

J1.rotate1 = L4;
J1.rotate2 = J;
J1.rotate3 = L1;
J1.rotate4 = L1;

J2.rotate1 = J;
J2.rotate2 = L4;
J2.rotate3 = L2;
J2.rotate4 = L2;

J4.rotate1 = L2;
J4.rotate2 = L1;
J4.rotate3 = J;
J4.rotate4 = J;


export const shapes = [I, I2, O, L, L1, L2, L4, J, J1, J2, J4, T, T1, T2, T4, S, S2, Z, Z2];

export const shapeMap = {
    I, I2, O, 
    L, L1, L2, L4, 
    J, J1, J2, J4, 
    T, T1, T2, T4, 
    S, S2, 
    Z, Z2
};