declare class PerlinNoise {
    #private;
    constructor(seed?: number, scale?: number);
    private generatePrecomputedHashArray;
    private smoothFunction;
    private getConstrainedCoord;
    private getGradientAtCoordinate;
    private lerp;
    noise(x: number, y: number, z: number): number;
}

export { PerlinNoise as default };
