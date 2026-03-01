let w = 1600;
let h = 800;
let noise_scale = 100;
let cell_px = 5;
let prng = new perlinnoise(2,noise_scale);
function setup() {
    createCanvas(w,h);
}
let data = [];

let avg = 0;
let count = 0;
function continent (number) {
    if (number >170) return "#898989"
    if (number > 145) return "#80461B";
    if (number > 110) return "#2E6F40"
    if (number >100) return "#CBBD93"
    return "#2D68C4"
}
for (let i =0 ; i < h/cell_px;i++) {
    let row = [];
    for (let j =0; j < w/cell_px; j++) {

        let perlin = prng.noise(j*cell_px,i*cell_px,0.1)
        avg += perlin;
        count++
        perlin +=1;
        perlin /=2
        perlin*=255;
        perlin = continent(perlin)
        row.push(perlin);
    }
    data.push(row);
}
console.log("AVERAGE: "+ avg/count)
function draw() {
    function rectangle(x,y) {
        rect(x*cell_px,y*cell_px,cell_px,cell_px);
    }
    clear();
    background(255);
    for (let i =0; i < data.length;i++) {
        for (let j =0 ; j < data[0].length;j++) {
            noStroke()
            fill(data[i][j]);
            rectangle(j,i);
        }
    }
    noLoop();
}