import Alea from "alea";
import { Vector } from "geometry";

export default class PerlinNoise {
    #prng : () => number;
    #scale : number;
    #coordinateVectors : Vector[]= [
        new Vector(0,0,0), new Vector(1,0,0), 
        new Vector(0,1,0), new Vector(1,1,0),

        new Vector(0,0,1), new Vector(1,0,1), 
        new Vector(0,1,1), new Vector(1,1,1)
    ]
    #gradientVectors : Vector[] = [
        new Vector(1,1,0),new Vector(-1,1,0),new Vector(1,-1,0),new Vector(-1,-1,0),
        new Vector(1,0,1),new Vector(-1,0,1),new Vector(1,0,-1),new Vector(-1,0,-1),
        new Vector(0,1,1),new Vector(0,-1,1),new Vector(0,1,-1), new Vector(0,-1,-1),

        new Vector(1,1,0),new Vector(-1,1,0),new Vector(0,-1,1),new Vector(0,-1,-1)
    ]
    //.map((vector : Vector) => {return Vector.unitVector(vector);})
    #precomputedHashArray : number[] = Array(512);
    constructor(seed? : number, scale?: number){
        const actualSeed = seed ?? Date.now();
        this.#prng = Alea(actualSeed);
        
        this.#scale = scale ?? 1;
        if(this.#scale <=0) this.#scale=1;
        
        this.generatePrecomputedHashArray();
    }
    private generatePrecomputedHashArray(){
        for (let i =0; i < 256;i++) {
            this.#precomputedHashArray[i] = i;
        }
        // fisher-yates shuffle
        // psuedocode from wikipedia https://en.wikipedia.org/wiki/Fisher%E2%80%93Yates_shuffle
        // no credit to me
        for (let i =255; i >= 1 ; i--) {
            const k = Math.floor(this.#prng() * (i+1))
            const temp = this.#precomputedHashArray[i];
            this.#precomputedHashArray[i] = this.#precomputedHashArray[k];
            this.#precomputedHashArray[k] = temp;
        };
        for (let i =0; i < 256;i++) {
            this.#precomputedHashArray[i+256] = this.#precomputedHashArray[i];
        }
    }
    
    private smoothFunction(t : number ) : number {
        return (6 * t * t * t * t * t) - (15 * t * t * t * t) + (10 * t * t * t);
    }
    private getConstrainedCoord(number : number) : number {
        return ((number % 256) + 256) % 256;
    }
    private getGradientAtCoordinate(x : number,y : number,z : number) : Vector {
        const i = this.getConstrainedCoord(x);
        const j = this.getConstrainedCoord(y);
        const k = this.getConstrainedCoord(z);
        if (!Number.isInteger(i) || !Number.isInteger(j) || !Number.isInteger(k)) throw Error("coordinateVector is not constructed from integers");

        return this.#gradientVectors[this.#precomputedHashArray[this.#precomputedHashArray[this.#precomputedHashArray[i]+j]+k] % 16];
    }

    private lerp(x_0 : number,x_1 : number,t : number) {
        return ((1-t) * x_0) + ((t) *x_1);
    }
    noise(x : number, y : number, z :number) : number {
        x /=this.#scale;
        y /= this.#scale;
        z /= this.#scale;
        const in_cell_x = x - Math.floor(x);
        const in_cell_y = y - Math.floor(y);
        const in_cell_z = z - Math.floor(z);

        const lerp_amount_x = this.smoothFunction(in_cell_x);
        const lerp_amount_y = this.smoothFunction(in_cell_y);
        const lerp_amount_z = this.smoothFunction(in_cell_z);

        const cell_x = Math.floor(x);
        const cell_y = Math.floor(y);
        const cell_z = Math.floor(z);
        const dots = this.#coordinateVectors.map((coordinateVector)=> {
            const c_x= cell_x + coordinateVector.x;
            const c_y= cell_y + coordinateVector.y;
            const c_z= cell_z + coordinateVector.z;
            const d_x = in_cell_x-coordinateVector.x;
            const d_y = in_cell_y-coordinateVector.y;
            const d_z = in_cell_z-coordinateVector.z;
            const grad = this.getGradientAtCoordinate(c_x,c_y,c_z);
            return (grad.x * d_x) + (grad.y * d_y) + (grad.z * d_z);
        });
        let first_lerps : number[]= [];
        for (let i =0; i < dots.length-1 ;i+=2) {
            first_lerps.push(this.lerp(dots[i],dots[i+1],lerp_amount_x));
        }
        const s_1 = this.lerp(first_lerps[0],first_lerps[1],lerp_amount_y);
        const s_2 = this.lerp(first_lerps[2],first_lerps[3],lerp_amount_y);
        return this.lerp(s_1,s_2,lerp_amount_z);
    }

        
}