import { type Program, type Expr, type IntLiteral, type VarRef, NegExpr, Declare, Assign, BinaryExpr } from 'zerow-language';
import * as fs from 'node:fs';
import { extractDestinationAndName, Info, module, instr, i32, localidx, typeidx, exportsec, locals, valtype, typesec, functype, funcsec, exportdesc, export_, codesec, code, func } from './util.js';

export function generateOutput(model: Program, source: string, destination: string): string {
    const data = extractDestinationAndName(destination);

    if (!fs.existsSync(data.destination)) {
        fs.mkdirSync(data.destination, { recursive: true });
    }
    fs.writeFileSync(destination, compile(model));
    return destination;
}

export function compile(model: Program) {
    const program = generateProgram(model);
    const resultTypes = Array(program.numReturns).fill(valtype.i32);
    const mod = module([
        typesec([functype([], resultTypes)]),
        funcsec([typeidx(0)]),
        exportsec([export_('main',exportdesc.func(0))]),
        codesec([code(func([locals(program.symbols.size, valtype.i32)], [...program.instructions, instr.end]))])
    ]);


    return Uint8Array.from(mod.flat(Infinity));
}

function generateProgram(model: Program) {
    let symbols: Map<string, Info> = new Map();
    let idx = 0
    
    for (const statement of model.statements) {
        if (statement.$type === 'Declare') {
            symbols.set(statement.name, {name: statement.name, idx: idx})
            idx += 1
        }
    }

    let instructions: any[] = []

    for (const statement of model.statements) {
        if (statement.$type === 'Declare') {
            const declare = statement as Declare
            const info = symbols.get(declare.name)!
            const exprInstr = generateExpr(declare.expr, symbols);
            instructions.push([exprInstr, instr.local.set, localidx(info.idx)])
        }
        if (statement.$type === 'Assign') {
            const assign = statement as Assign
            const info = symbols.get(assign.target.ref!.name)!
            const exprInstr = generateExpr(assign.expr, symbols)
            instructions.push([exprInstr, instr.local.set, localidx(info.idx)])
        }
    }

    for (const returns of model.returns) {
        const exprInstr = generateExpr(returns.expr, symbols)
        instructions.push(exprInstr)
    }

    return {
        symbols,
        instructions,
        numReturns: model.returns.length
    }
}

function generateExpr(expr: Expr, symbols: Map<string, Info>): any[] {
    switch(expr.$type) {
        case 'IntLiteral' : {
            const literal = expr as IntLiteral
            return [instr.i32.const, i32(literal.value)]
        }
        case 'VarRef' : {
            const varRef = expr as VarRef
            const declare = varRef.ref.ref!

            const info = symbols.get(declare.name)!;
            return [instr.local.get, localidx(info.idx)]
        }
        case 'NegExpr' : {
            const negExpe = expr as NegExpr
            const literal = negExpe.expr as IntLiteral
            return [instr.i32.const, i32(-literal.value)]
        }
        default : {
            const binExpr = expr as BinaryExpr
            if (!binExpr.op) {
                return generateExpr(binExpr.left, symbols)
            }
            const left = generateExpr(binExpr.left, symbols)
            const right = generateExpr(binExpr.right!, symbols) 
            
            switch(binExpr.op) {
                case 'add' : {
                   return [...left, ...right, instr.i32.add];
                }
                case 'sub' : {
                    return [...left, ...right, instr.i32.sub];
                }
                case 'mul' : {
                    return [...left, ...right, instr.i32.mul];
                }
                case 'div' : {
                    return [...left, ...right, instr.i32.div_s];
                }
            }
        }
    }
}