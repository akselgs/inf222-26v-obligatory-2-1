import type { Program } from 'zerow-language';
import * as fs from 'node:fs';
import { extractDestinationAndName } from './util.js';

export function generateOutput(model: Program, source: string, destination: string): string {
    const data = extractDestinationAndName(destination);

    if (!fs.existsSync(data.destination)) {
        fs.mkdirSync(data.destination, { recursive: true });
    }
    // Uncomment when you are ready to start part 3.
    // fs.writeFileSync(destination, compile(model));
    return destination;
}

// The functions below that are related to WebAssembly has been
// commented out so that the project can still build. 
// Uncomment them when you are ready to start part 3.

// export function compile(model: Program) {
//     const program = generateProgram(model);
//     const mod = module([]);

//     return Uint8Array.from(mod.flat(Infinity));
// }

// function generateProgram(model: Program) {
//     let symbols: Map<string, Info> = new Map();
// }
