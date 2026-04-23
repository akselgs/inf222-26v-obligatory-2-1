import type { ValidationAcceptor, ValidationChecks } from 'langium';
//import { Program, ZerowAstType } from './generated/ast.js';
import { Program, ZerowAstType, isDeclare, isAssign, isVarRef, Expr, isIntLiteral, isNegExpr, isBinaryExpr} from './generated/ast.js';
import type { ZerowServices } from './zerow-module.js';

/**
 * Register custom validation checks.
 */
export function registerValidationChecks(services: ZerowServices) {
    const registry = services.validation.ValidationRegistry;
    const validator = services.validation.ZerowValidator;
    const checks: ValidationChecks<ZerowAstType> = {
        // TODO: Declare validators for your properties
        Program: [
            validator.checkProgram, 
            validator.checkNoDuplicateDeclarations,
            validator.checkNoAssignBeforeDeclaration,
            validator.checkUnitConsistency,
        ]

    };
    registry.register(checks, validator);
}

/**
 * Implementation of custom validations.
 */
export class ZerowValidator {

    // TODO: Add logic here for validation checks of properties
    checkProgram(model: Program, accept: ValidationAcceptor): void {
        // this.validateProgram(model, accept);
    }


    checkNoDuplicateDeclarations(model: Program, accept: ValidationAcceptor): void {
        const usedNames = new Set<string>();
        for (const statement of model.statements) {
            if (isDeclare(statement)) {
                if (usedNames.has(statement.name)) {
                accept('error', `Variable-name '${statement.name}' is already in use.`, {node: statement})
                } else {
                    usedNames.add(statement.name)
                }
            }
        }
    }


    checkNoAssignBeforeDeclaration(model: Program, accept: ValidationAcceptor): void {
        const declaredVars = new Set<string>();
        for (const statement of model.statements) {
            if (isDeclare(statement)) {
                this.checkExprRefs(statement.expr, declaredVars, accept)
                declaredVars.add(statement.name)
            } else if (isAssign(statement)) {
                this.checkExprRefs(statement.expr, declaredVars, accept)
                if (statement.target?.ref && !declaredVars.has(statement.target.ref.name)) {
                    accept('error', `Variable '${statement.target.ref.name}' has not been declared yet.`, { node: statement });
                }
            }
        }
    }

    checkUnitConsistency(model: Program, accept: ValidationAcceptor): void {
        const currentUnit = new Map<string, string>();
        for (const statement of model.statements) {
            if (isDeclare(statement)) {
                this.checkMatchingBinaryUnits(statement.expr, currentUnit, accept);
                const unit = this.exprToUnitString(statement.expr, currentUnit);
                if (unit) currentUnit.set(statement.name, unit);
            } else if (isAssign(statement)) {
                this.checkMatchingBinaryUnits(statement.expr, currentUnit, accept);
                const unit = this.exprToUnitString(statement.expr, currentUnit);
                if (unit && statement.target.ref) {
                    currentUnit.set(statement.target.ref.name, unit);
                }
            }
        }
        for (const ret of model.returns) {
            this.checkMatchingBinaryUnits(ret.expr, currentUnit, accept);
        }
    }



    private checkMatchingBinaryUnits(expr: Expr, currentUnit: Map<string, string>, accept: ValidationAcceptor): void {
        if (isIntLiteral(expr) || isVarRef(expr)) {
            return;
        } else if (isNegExpr(expr)) {
            this.checkMatchingBinaryUnits(expr.expr, currentUnit, accept)
        } else if (isBinaryExpr(expr)) {
            const leftUnit = this.exprToUnitString(expr.left, currentUnit);
            if (expr.right && leftUnit) {
                const rightUnit = this.exprToUnitString(expr.right, currentUnit)
                
                if (leftUnit !== rightUnit) {
                    accept('error', `Unit mismatch: '${leftUnit}' and '${rightUnit}'.`, { node: expr });
                }
                this.checkMatchingBinaryUnits(expr.left, currentUnit, accept);
                this.checkMatchingBinaryUnits(expr.right, currentUnit, accept);
            }
        } else {
            this.checkMatchingBinaryUnits(expr.left, currentUnit, accept);
        }
    }
    

    private checkExprRefs(expr: Expr, declared: Set<string>, accept: ValidationAcceptor): void {
        if (isVarRef(expr)) {
            if (expr.ref?.ref && !declared.has(expr.ref.ref.name)) {
                accept('error', `Variable '${expr.ref.ref.name}' has not been declared yet.`, { node: expr });
            }
        } else if (isIntLiteral(expr)) {

        } else if (isNegExpr(expr)) {
            this.checkExprRefs(expr.expr, declared, accept);
        } else if (isBinaryExpr(expr)) {
            this.checkExprRefs(expr.left, declared, accept);
            if (expr.right) {
                this.checkExprRefs(expr.right, declared, accept);
            }
        }
    }


    private exprToUnitString(expr: Expr, currentUnit: Map<string, string>): string | undefined {
        if (isIntLiteral(expr)) {
            return expr.unit?.ref?.name;
        } else if (isVarRef(expr)) {
            const name = expr.ref?.ref?.name;
            return name ? currentUnit.get(name) : undefined
        } else if (isNegExpr(expr)) {
            return this.exprToUnitString(expr.expr, currentUnit);
        } else if (isBinaryExpr(expr)){
            return this.exprToUnitString(expr.left, currentUnit);
        } else {
            return this.exprToUnitString(expr.left, currentUnit);
        }
    }

    // validateProgram(model: Program, accept: ValidationAcceptor) {
    //     function buildMeasureSet(/* TODO: add type */) {
    //         /* TODO: Add validation code */
    //     }

    //     function validateStatement(/* TODO: add type */) {
    //         /* TODO: Add validation code */
    //     }

    //     function validateDeclarationStmt(/* TODO: add type */) {
    //         /* TODO: Add validation code */
    //     }

    //     function validateAssignmentStmt(/* TODO: add type */) {
    //         /* TODO: Add validation code */
    //     }

    //     function validateExpression(/* TODO: add type */) {
    //         /* TODO: Add validation code */
    //     }

    //     function validateLiteral(/* TODO: add type */) {
    //         /* TODO: Add validation code */
    //     }

    //     function validateReference(/* TODO: add type */) {
    //         /* TODO: Add validation code */
    //     }

    //     function resolveReference(/* TODO: add type */) {
    //         /* TODO: Add validation code */
    //     }
}

